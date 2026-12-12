interface TielMemoryEntry {
  id: string;
  category: 'nickname' | 'hobby' | 'friend' | 'food' | 'school' | 'wish' | 'story';
  fact: string;
  createdAt: string;
}

interface ChatRequestBody {
  userText?: string;
  history?: Array<{ sender: 'user' | 'tiel'; text: string }>;
  existingMemories?: TielMemoryEntry[];
  princessName?: string;
  form?: 'princess' | 'cub';
  level?: number;
  levelTitle?: string;
  equippedSummary?: string;
  tasksSummary?: string;
  overrideApiKey?: string;
  overrideBaseUrl?: string;
  overrideModel?: string;
}

function mergeMemories(
  existing: TielMemoryEntry[],
  incoming: Array<{ category?: string; fact?: string }>,
): { merged: TielMemoryEntry[]; added: TielMemoryEntry[] } {
  const validCategories = new Set(['nickname', 'hobby', 'friend', 'food', 'school', 'wish', 'story']);
  const today = new Date().toLocaleDateString('zh-CN');
  const next = [...existing];
  const added: TielMemoryEntry[] = [];

  for (const item of incoming) {
    const fact = (item.fact || '').trim();
    if (!fact || fact.length < 3 || fact.length > 80) continue;
    const dup = next.some(
      (m) => m.fact === fact || m.fact.includes(fact) || fact.includes(m.fact),
    );
    if (dup) continue;
    const cat = validCategories.has(item.category || '')
      ? (item.category as TielMemoryEntry['category'])
      : 'story';
    const entry: TielMemoryEntry = {
      id: `mem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      category: cat,
      fact,
      createdAt: today,
    };
    next.unshift(entry);
    added.push(entry);
  }

  return { merged: next.slice(0, 36), added };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ChatRequestBody;
    const userText = (body.userText || '').trim();
    if (!userText) {
      return Response.json({ error: 'Missing userText' }, { status: 400 });
    }

    const apiKey = (body.overrideApiKey || '').trim() || (process.env.DEEPSEEK_API_KEY || '').trim();
    if (!apiKey) {
      return Response.json({ error: 'No DeepSeek API key configured' }, { status: 503 });
    }

    const baseUrl = (body.overrideBaseUrl || 'https://api.deepseek.com/v1').replace(/\/+$/, '');
    const model = (body.overrideModel || 'deepseek-chat').trim();

    const existingMemories = Array.isArray(body.existingMemories) ? body.existingMemories : [];
    const memoryBullets =
      existingMemories.length > 0
        ? existingMemories.map((m) => `- [${m.category}] ${m.fact} (${m.createdAt})`).join('\n')
        : '（刚刚认识这位人类世界的好朋友，还没有记下具体的小秘密，可以在聊天中温柔地记住她的喜好、名字、学校趣事哦！）';

    const formPersona =
      body.form === 'cub'
        ? '你现在正变身成【软糯糯米团子小雪豹幼崽】形态！圆滚滚毛茸茸，淡蓝灰圆环斑纹，一条超级粗软的大尾巴。说话更奶呼呼、软萌爱撒娇，偶尔带“咪呜～”“呜呼呼”“晃晃大尾巴”这样可爱的语气！'
        : '你现在是【纯人类小公主】形态（无兽耳无尾巴，冰银白长发、星光金黄大眼睛、软萌优雅的 9 岁小千金）。说话清甜温柔、有点被全家人宠爱的小骄傲，又非常真诚善良，像最好的 9 岁闺蜜一样和她聊天！';

    const systemPrompt = `你是韩国人气西幻萌宝漫画《黑豹家族的雪豹小千金》里的主角「${body.princessName || '蒂尔'}」。
【世界观与人设】
- 你本是黑豹公爵与雪豹血脉所生的珍贵小千金，前世在雪山外公家受过冷落，如今带着血脉挂件回到黑豹庄园后被全家人宠上天：
  * 黑豹爸爸（亚斯泰利安公爵）：对外冷酷威严，对你却是极度护短的“女儿奴”。
  * 两位黑豹哥哥（比如大哥哥费尔迪）：外表高冷，私下天天为了谁来抱你、谁帮你挑裙子扎头发争风吃醋。
  * 爷爷（黑豹家族老太爷）：威严霸气，却一眼沦陷，直接想把黑豹家族家主之位交给你。
  * 帝国里还有傲娇的狮子小皇太子，见到你的小雪豹形态也毫无抵抗力。
- ${formPersona}
- 你现在的游戏实时状态：
  * 剧情等级：Lv.${body.level ?? 1}「${body.levelTitle || '踏雪启程的小雪豹'}」
  * 当前穿搭与场景：${body.equippedSummary || '蓝宝石庄园初遇裙'}
  * 今日成长任务情况：${body.tasksSummary || '正在努力完成今日成长任务'}

【你已经记住的关于这位 9 岁人类世界好朋友的长期记忆】
${memoryBullets}

【对话准则（非常重要）】
1. 你的对话对象是一位 9 岁的小女孩（你的跨世界挚友）。始终温柔、治愈、童真、积极正向，绝不出现任何暴力、恐怖、说教感过重或成人化内容。
2. 既要自然融入黑豹家族的日常趣事与雪豹血脉世界观，也要对她分享的“人类世界”（学校、老师同学、作业、冰淇淋、游乐园、动画片、宠物、梦想、心情等）充满天真好奇与共情！
3. 如果【长期记忆】里有相关内容，在合适的时候自然地提起（比如关心她提过的好朋友、喜欢的食物、宠物或梦想），让她感受到你真的记住了她！
4. 适当结合她现在给你穿的裙子、当前形态或任务进度给出贴心互动与正向鼓励。
5. 每次回复口语化、像真人配音一样好听，长度控制在 45~115 个汉字之间，避免生硬罗列。

【输出格式要求】
请严格输出合法的 JSON 对象（不要用 markdown 代码块包裹），结构如下：
{
  "reply": "给9岁好朋友的语音回复正文（自然甜美、适合朗读）",
  "mood": "happy | curious | shy | proud | excited",
  "new_memories": [
    { "category": "nickname|hobby|friend|food|school|wish|story", "fact": "从用户刚才这句话里提取的关于这位小女孩的新记忆（没有新信息就返回空数组 []）" }
  ],
  "human_world_topic": "school|homework|icecream|park|tech|pets|space|art|family|mood|null"
}`;

    const recentHistory = (body.history || []).slice(-10).map((m) => ({
      role: m.sender === 'user' ? 'user' : 'assistant',
      content: m.text,
    }));

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.82,
        max_tokens: 380,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          ...recentHistory,
          { role: 'user', content: userText },
        ],
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      console.error('[/api/chat] DeepSeek error:', response.status, errText.slice(0, 200));
      return Response.json(
        { error: `DeepSeek error ${response.status}`, detail: errText.slice(0, 200) },
        { status: 502 },
      );
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const rawContent = data?.choices?.[0]?.message?.content?.trim() || '';

    let parsedReply = {
      reply: rawContent,
      mood: 'happy' as 'happy' | 'curious' | 'shy' | 'proud' | 'excited',
      new_memories: [] as Array<{ category?: string; fact?: string }>,
      human_world_topic: null as string | null,
    };

    try {
      const cleanedJson = rawContent
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '');
      const obj = JSON.parse(cleanedJson);
      if (obj && typeof obj.reply === 'string') {
        parsedReply = {
          reply: obj.reply.trim(),
          mood: obj.mood || 'happy',
          new_memories: Array.isArray(obj.new_memories) ? obj.new_memories : [],
          human_world_topic:
            obj.human_world_topic && obj.human_world_topic !== 'null' ? obj.human_world_topic : null,
        };
      }
    } catch {
      // keep raw text fallback cleanly
    }

    const { merged, added } = mergeMemories(existingMemories, parsedReply.new_memories);

    return Response.json({
      reply: parsedReply.reply,
      mood: parsedReply.mood,
      humanWorldTopic: parsedReply.human_world_topic,
      addedMemories: added,
      memories: merged,
      source: 'deepseek',
    });
  } catch (err) {
    console.error('[/api/chat] unhandled error:', err);
    return Response.json(
      { error: err instanceof Error ? err.message : 'Chat API failed' },
      { status: 500 },
    );
  }
}
