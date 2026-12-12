// Zero-dependency Fairytale Music-Box BGM & SFX Web Audio Engine

class FairytaleAudioEngine {
  private ctx: AudioContext | null = null;
  private bgmTimer: number | null = null;
  private bgmEnabled = true;
  private sfxEnabled = true;
  private noteIndex = 0;

  // Dreamy music-box waltz in F major / C major pentatonic feel (Hz)
  private readonly melody = [
    523.25, 659.25, 783.99, 1046.5, 783.99, 659.25,
    587.33, 698.46, 880.0, 1046.5, 880.0, 698.46,
    493.88, 659.25, 783.99, 987.77, 783.99, 659.25,
    523.25, 659.25, 783.99, 659.25, 523.25, 0,
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public configure(bgm: boolean, sfx: boolean) {
    this.bgmEnabled = bgm;
    this.sfxEnabled = sfx;
    if (!bgm) {
      this.stopBgm();
    } else if (this.ctx && this.ctx.state === 'running' && !this.bgmTimer) {
      this.startBgm();
    }
  }

  public unlockOnGesture() {
    const ctx = this.ensureContext();
    if (ctx && this.bgmEnabled && !this.bgmTimer) {
      this.startBgm();
    }
  }

  private playTone(
    freq: number,
    duration: number,
    volume: number,
    type: OscillatorType = 'sine',
    delay = 0,
  ) {
    const ctx = this.ensureContext();
    if (!ctx || freq <= 0) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  public startBgm() {
    if (!this.bgmEnabled || this.bgmTimer !== null) return;
    this.bgmTimer = window.setInterval(() => {
      if (!this.bgmEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const freq = this.melody[this.noteIndex % this.melody.length];
      this.noteIndex += 1;
      if (freq > 0) {
        // Music-box bell harmonic pair
        this.playTone(freq, 0.72, 0.028, 'sine');
        this.playTone(freq * 2, 0.35, 0.008, 'triangle');
      }
    }, 520);
  }

  public stopBgm() {
    if (this.bgmTimer !== null) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  public playEquip() {
    if (!this.sfxEnabled) return;
    this.unlockOnGesture();
    this.playTone(587.33, 0.22, 0.08, 'sine', 0);
    this.playTone(783.99, 0.24, 0.08, 'sine', 0.06);
    this.playTone(1046.5, 0.35, 0.09, 'triangle', 0.12);
  }

  public playTransform() {
    if (!this.sfxEnabled) return;
    this.unlockOnGesture();
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.45, 0.075, 'sine', idx * 0.055);
      this.playTone(n * 1.5, 0.28, 0.025, 'triangle', idx * 0.055 + 0.02);
    });
  }

  public playReward() {
    if (!this.sfxEnabled) return;
    this.unlockOnGesture();
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    fanfare.forEach((n, idx) => {
      this.playTone(n, 0.42, 0.09, 'triangle', idx * 0.075);
    });
  }

  public playLevelUp() {
    if (!this.sfxEnabled) return;
    this.unlockOnGesture();
    const chord = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5, 1567.98];
    chord.forEach((n, idx) => {
      this.playTone(n, 0.65, 0.085, 'sine', idx * 0.08);
      this.playTone(n * 0.5, 0.55, 0.035, 'triangle', idx * 0.08);
    });
  }

  public playCutePop() {
    if (!this.sfxEnabled) return;
    this.unlockOnGesture();
    this.playTone(740, 0.14, 0.07, 'sine', 0);
    this.playTone(987.77, 0.22, 0.075, 'sine', 0.05);
  }

  public playCamera() {
    if (!this.sfxEnabled) return;
    this.unlockOnGesture();
    this.playTone(1200, 0.06, 0.07, 'triangle', 0);
    this.playTone(880, 0.18, 0.06, 'sine', 0.06);
    this.playTone(1318.5, 0.3, 0.07, 'sine', 0.12);
  }

  // Cute soft mochi snow leopard cub "Mew~" chirp before cub voice speaks!
  public playCubMew() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(1020, now + 0.11);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.24);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.065, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  }
}

export const audioEngine = new FairytaleAudioEngine();
