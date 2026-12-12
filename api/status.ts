export async function GET() {
  try {
    const hasDeepSeek = Boolean((process.env.DEEPSEEK_API_KEY || '').trim());
    return Response.json({
      deepseekReady: hasDeepSeek,
      runtime: 'vercel',
      voiceProfiles: {
        princess: '晓伊甜美小公主音 (zh-CN-XiaoyiNeural)',
        cub: '软糯小雪豹奶萌童声 (zh-CN-Xiaoshuang / Xiaoyi 高萌调优)',
      },
    });
  } catch (err) {
    console.error('[/api/status] error:', err);
    return Response.json({ deepseekReady: false }, { status: 500 });
  }
}
