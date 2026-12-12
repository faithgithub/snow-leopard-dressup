import { CharacterForm } from '../types/game';
import { audioEngine } from './audio';

// Dual-form Neural Voice Player (Princess <-> Mochi Snow Leopard Cub) + Browser Mic STT

class TielVoiceController {
  private currentAudio: HTMLAudioElement | null = null;
  private currentObjectUrl: string | null = null;
  private speakingListener: ((speaking: boolean) => void) | null = null;
  private activeSpeechToken = 0;

  public setSpeakingListener(fn: ((speaking: boolean) => void) | null) {
    this.speakingListener = fn;
  }

  private notify(speaking: boolean) {
    this.speakingListener?.(speaking);
  }

  public stop() {
    this.activeSpeechToken += 1;
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.src = '';
      this.currentAudio = null;
    }
    if (this.currentObjectUrl) {
      URL.revokeObjectURL(this.currentObjectUrl);
      this.currentObjectUrl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // noop
      }
    }
    this.notify(false);
  }

  private cleanForBrowserSpeech(text: string): string {
    return text
      .replace(/📘[\s\S]*$/g, '')
      .replace(/（[^）]{1,40}）/g, ' ')
      .replace(/\([^)]{1,40}\)/g, ' ')
      .replace(/[*_`#~>]/g, '')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\u{1F900}-\u{1F9FF}]/gu, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  public async speak(text: string, form: CharacterForm, enabled: boolean) {
    if (!enabled) return;
    const cleaned = this.cleanForBrowserSpeech(text);
    if (!cleaned) return;

    this.stop();
    const token = this.activeSpeechToken;
    this.notify(true);

    // Cute soft cub chirp when snow leopard cub begins speaking!
    if (form === 'cub') {
      audioEngine.playCubMew();
    }

    // Tier 1: High-definition Microsoft Neural TTS via local Vite server (/api/tts)
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleaned, form }),
      });

      if (token !== this.activeSpeechToken) return;

      if (res.ok) {
        const blob = await res.blob();
        if (token !== this.activeSpeechToken) return;
        if (blob.size > 400) {
          const url = URL.createObjectURL(blob);
          const audio = new Audio(url);
          this.currentObjectUrl = url;
          this.currentAudio = audio;

          audio.onended = () => {
            if (token === this.activeSpeechToken) {
              this.stop();
            }
          };
          audio.onerror = () => {
            if (token === this.activeSpeechToken) {
              this.fallbackWebSpeech(cleaned, form, token);
            }
          };
          await audio.play();
          return;
        }
      }
    } catch {
      // Fall through cleanly to Tier 2 Web Speech API
    }

    if (token === this.activeSpeechToken) {
      this.fallbackWebSpeech(cleaned, form, token);
    }
  }

  private fallbackWebSpeech(cleaned: string, form: CharacterForm, token: number) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.notify(false);
      return;
    }
    try {
      const utter = new SpeechSynthesisUtterance(cleaned);
      utter.lang = 'zh-CN';
      // Princess: bright sweet girl voice; Cub: higher soft-cute cub voice
      utter.pitch = form === 'cub' ? 1.56 : 1.28;
      utter.rate = form === 'cub' ? 1.12 : 1.04;

      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => /Xiaoyi|Xiaoshuang|Xiaoxiao/i.test(v.name) && v.lang.includes('zh')) ||
        voices.find((v) => /Tingting|Ting-Ting|Meijia/i.test(v.name)) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('zh'));
      if (preferred) utter.voice = preferred;

      utter.onend = () => {
        if (token === this.activeSpeechToken) this.notify(false);
      };
      utter.onerror = () => {
        if (token === this.activeSpeechToken) this.notify(false);
      };
      window.speechSynthesis.speak(utter);
    } catch {
      this.notify(false);
    }
  }
}

export const voiceEngine = new TielVoiceController();

// Browser Speech Recognition (Chinese Mic Input for 9-year-old girl!)
interface SpeechRecLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal?: boolean }> }) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function createMicListener(callbacks: {
  onInterim: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (msg: string) => void;
  onEnd: () => void;
}): { start: () => void; stop: () => void } | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecLike;
    webkitSpeechRecognition?: new () => SpeechRecLike;
  };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) return null;

  const rec = new Ctor();
  rec.lang = 'zh-CN';
  rec.interimResults = true;
  rec.maxAlternatives = 1;

  let finalText = '';

  rec.onresult = (event) => {
    let interim = '';
    for (let i = 0; i < event.results.length; i++) {
      const res = event.results[i];
      const transcript = res[0]?.transcript || '';
      if (res.isFinal) {
        finalText += transcript;
      } else {
        interim += transcript;
      }
    }
    if (interim) callbacks.onInterim(finalText + interim);
    if (finalText) callbacks.onInterim(finalText);
  };

  rec.onerror = (ev) => {
    const code = ev.error || 'unknown';
    if (code === 'not-allowed') {
      callbacks.onError('请允许浏览器使用麦克风，才能和蒂尔语音说话哦🎤');
    } else if (code !== 'no-speech' && code !== 'aborted') {
      callbacks.onError('语音识别暂时没听清，可以再说一次或者打字哦～');
    }
  };

  rec.onend = () => {
    const out = finalText.trim();
    if (out) callbacks.onFinal(out);
    callbacks.onEnd();
  };

  return {
    start: () => {
      finalText = '';
      rec.start();
    },
    stop: () => {
      try {
        rec.stop();
      } catch {
        // noop
      }
    },
  };
}
