import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

export interface TielMemoryEntry {
  id: string;
  category: 'nickname' | 'hobby' | 'friend' | 'food' | 'school' | 'wish' | 'story';
  fact: string;
  createdAt: string;
}

interface MemoryStoreFile {
  memories: TielMemoryEntry[];
  updatedAt: string;
}

const ROOT_DIR = process.cwd();
const DEEPSEEK_JSON_PATH = path.join(ROOT_DIR, 'deepseek.json');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const MEMORY_FILE_PATH = path.join(DATA_DIR, 'tiel_memory.json');

function readDeepSeekKey(): string {
  try {
    if (!fs.existsSync(DEEPSEEK_JSON_PATH)) return '';
    const raw = fs.readFileSync(DEEPSEEK_JSON_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as { key?: string; apiKey?: string };
    return (parsed.key || parsed.apiKey || '').trim();
  } catch {
    return '';
  }
}

function readMemoryStore(): MemoryStoreFile {
  try {
    if (!fs.existsSync(MEMORY_FILE_PATH)) {
      return { memories: [], updatedAt: new Date().toISOString() };
    }
    const raw = fs.readFileSync(MEMORY_FILE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<MemoryStoreFile>;
    return {
      memories: Array.isArray(parsed.memories) ? parsed.memories : [],
      updatedAt: parsed.updatedAt || new Date().toISOString(),
    };
  } catch {
    return { memories: [], updatedAt: new Date().toISOString() };
  }
}

function writeMemoryStore(store: MemoryStoreFile) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(MEMORY_FILE_PATH, JSON.stringify(store, null, 2), 'utf-8');
  } catch {
    // ignore fs errors gracefully
  }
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

function readJsonBody<T>(req: IncomingMessage): Promise<T> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf-8');
        resolve((text ? JSON.parse(text) : {}) as T);
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function cleanTextForSpeech(text: string): string {
  return text
    .replace(/📘[\s\S]*$/g, '') // Strip discovery journal footer note
    .replace(/（[^）]{1,40}）/g, ' ') // Strip stage directions inside Chinese parens
    .replace(/\([^)]{1,40}\)/g, ' ')
    .replace(/[*_`#~>]/g, '')
    // Remove emoji ranges cleanly
    .replace(
      /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\u{1F900}-\u{1F9FF}]/gu,
      '',
    )
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 260);
}

async function synthesizeEdgeTTS(text: string, form: 'princess' | 'cub'): Promise<Buffer> {
  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) {
    throw new Error('Empty speech text');
  }

  // Dual-form signature voice profiles!
  // Princess form: sweet, bright, lively anime/girl voice (XiaoyiNeural +12% pitch)
  // Snow Leopard Cub form: adorable soft-cute young child cub voice (XiaoshuangNeural or XiaoyiNeural +24% pitch)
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

export function snowLeopardApiPlugin(): Plugin {
  return {
    name: 'snow-leopard-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = (req.url || '').split('?')[0];

        // 1. Health & status check (never leaks raw key!)
        if (url === '/api/status' && req.method === 'GET') {
          const hasDeepSeek = Boolean(readDeepSeekKey());
          const store = readMemoryStore();
          return sendJson(res, 200, {
            deepseekReady: hasDeepSeek,
            memoryCount: store.memories.length,
            voiceProfiles: {
              princess: '晓伊甜美小公主音 (zh-CN-XiaoyiNeural)',
              cub: '软糯小雪豹奶萌童声 (zh-CN-Xiaoshuang / Xiaoyi 高萌调优)',
            },
          });
        }

        // 2. Get or Delete Long-Term Memories
        if (url === '/api/memories' && req.method === 'GET') {
          const store = readMemoryStore();
          return sendJson(res, 200, store);
        }

        if (url === '/api/memories/delete' && req.method === 'POST') {
          try {
            const body = await readJsonBody<{ id?: string }>(req);
            const store = readMemoryStore();
            store.memories = store.memories.filter((m) => m.id !== body.id);
            store.updatedAt = new Date().toISOString();
            writeMemoryStore(store);
            return sendJson(res, 200, store);
          } catch {
            return sendJson(res, 400, { error: 'Invalid request' });
          }
        }

        if (url === '/api/memories/clear' && req.method === 'POST') {
          const emptyStore: MemoryStoreFile = {
            memories: [],
            updatedAt: new Date().toISOString(),
          };
          writeMemoryStore(emptyStore);
          return sendJson(res, 200, emptyStore);
        }

        // 3. DeepSeek Smart Roleplay Chat + Automatic Long-Term Memory Extraction
        if (url === '/api/chat' && req.method === 'POST') {
          try {
            const body = await readJsonBody<{
              userText: string;
              history: Array<{ sender: 'user' | 'tiel'; text: string }>;
              princessName: string;
              form: 'princess' | 'cub';
              level: number;
              levelTitle: string;
              equippedSummary: string;
              tasksSummary: string;
              overrideApiKey?: string;
              overrideBaseUrl?: string;
              overrideModel?: string;
            }>(req);

            const apiKey = (body.overrideApiKey || '').trim() || readDeepSeekKey();
            if (!apiKey) {
              return sendJson(res, 503, { error: 'No DeepSeek API key configured' });
            }

            const baseUrl = (body.overrideBaseUrl || 'https://api.deepseek.com/v1').replace(/\/+$/, '');
            const model = (body.overrideModel || 'deepseek-chat').trim();

            const memStore = readMemoryStore();
            const memoryBullets =
              memStore.memories.length > 0
                ? memStore.memories.map((m) => `- [${m.category}] ${m.fact} (${m.createdAt})`).join('\n')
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
  * 剧情等级：Lv.${body.level}「${body.levelTitle}」
  * 当前穿搭与场景：${body.equippedSummary}
  * 今日成长任务情况：${body.tasksSummary}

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
                  { role: 'user', content: body.userText },
                ],
              }),
            });

            if (!response.ok) {
              const errText = await response.text().catch(() => '');
              return sendJson(res, 502, { error: `DeepSeek error ${response.status}`, detail: errText.slice(0, 200) });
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
                  human_world_topic: obj.human_world_topic && obj.human_world_topic !== 'null' ? obj.human_world_topic : null,
                };
              }
            } catch {
              // If model didn't wrap valid JSON, use raw text cleanly
            }

            // Persist any newly discovered memories about the daughter!
            let addedMemories: TielMemoryEntry[] = [];
            let allMemories = memStore.memories;
            if (parsedReply.new_memories.length > 0) {
              const resMem = mergeMemories(memStore.memories, parsedReply.new_memories);
              allMemories = resMem.merged;
              addedMemories = resMem.added;
              if (addedMemories.length > 0) {
                writeMemoryStore({
                  memories: allMemories,
                  updatedAt: new Date().toISOString(),
                });
              }
            }

            return sendJson(res, 200, {
              reply: parsedReply.reply,
              mood: parsedReply.mood,
              humanWorldTopic: parsedReply.human_world_topic,
              addedMemories,
              memories: allMemories,
              source: 'deepseek',
            });
          } catch (err) {
            return sendJson(res, 500, {
              error: err instanceof Error ? err.message : 'Chat backend failed',
            });
          }
        }

        // 4. Neural TTS Endpoint (Dual-form Princess vs Snow Leopard Cub Voice!)
        if (url === '/api/tts' && req.method === 'POST') {
          try {
            const body = await readJsonBody<{ text?: string; form?: 'princess' | 'cub' }>(req);
            const text = (body.text || '').trim();
            const form = body.form === 'cub' ? 'cub' : 'princess';
            if (!text) return sendJson(res, 400, { error: 'Missing text' });

            const mp3Buffer = await synthesizeEdgeTTS(text, form);
            res.statusCode = 200;
            res.setHeader('Content-Type', 'audio/mpeg');
            res.setHeader('Cache-Control', 'no-store');
            res.end(mp3Buffer);
            return;
          } catch (err) {
            return sendJson(res, 502, {
              error: err instanceof Error ? err.message : 'TTS failed',
            });
          }
        }

        next();
      });
    },
  };
}
