import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

function cleanTextForSpeech(text: string): string {
  return text
    .replace(/📘[\s\S]*$/g, '')
    .replace(/💖\s*（蒂尔悄悄记住啦[\s\S]*$/g, '')
    .replace(/（[^）]{1,40}）/g, ' ')
    .replace(/\([^)]{1,40}\)/g, ' ')
    .replace(/[*_`#~>]/g, '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\u{1F900}-\u{1F9FF}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 260);
}

async function synthesizeVoice(text: string, form: 'princess' | 'cub'): Promise<Buffer> {
  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) {
    throw new Error('Empty speech text');
  }

  const candidates =
    form === 'cub'
      ? [
          { voice: 'zh-CN-XiaoshuangNeural', pitch: '+10%', rate: '+6%' },
          { voice: 'zh-CN-XiaoyiNeural', pitch: '+26%', rate: '+8%' },
        ]
      : [
          { voice: 'zh-CN-XiaoyiNeural', pitch: '+12%', rate: '+3%' },
          { voice: 'zh-CN-XiaoxiaoNeural', pitch: '+14%', rate: '+2%' },
        ];

  let lastErr: unknown = null;
  for (const profile of candidates) {
    const tts = new MsEdgeTTS({ connectionTimeoutMs: 8000, synthesisTimeoutMs: 12000 });
    try {
      await tts.setMetadata(profile.voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(cleaned, {
        pitch: profile.pitch,
        rate: profile.rate,
      });
      const chunks: Buffer[] = [];
      await new Promise<void>((resolve, reject) => {
        audioStream.on('data', (chunk: Buffer) => chunks.push(Buffer.from(chunk)));
        audioStream.on('end', () => resolve());
        audioStream.on('error', (err: Error) => reject(err));
      });
      tts.close();
      const buf = Buffer.concat(chunks);
      if (buf.length > 500) {
        return buf;
      }
    } catch (err) {
      lastErr = err;
      try {
        tts.close();
      } catch {
        // noop
      }
    }
  }
  throw lastErr || new Error('All Edge TTS voice profiles failed');
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { text?: string; form?: 'princess' | 'cub' };
    const text = (body.text || '').trim();
    const form = body.form === 'cub' ? 'cub' : 'princess';
    if (!text) {
      return Response.json({ error: 'Missing text' }, { status: 400 });
    }

    const mp3Buffer = await synthesizeVoice(text, form);
    return new Response(new Uint8Array(mp3Buffer), {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('[/api/tts] error:', err);
    return Response.json(
      { error: err instanceof Error ? err.message : 'TTS failed' },
      { status: 502 },
    );
  }
}
