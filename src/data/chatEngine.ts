import { CharacterForm, ChatMessage, ParentAISettings, TielMemoryEntry } from '../types/game';
import { getLevelForExp } from './story';

export interface HumanWorldDiscovery {
  id: string;
  label: string;
  emoji: string;
  keywords: string[];
  reply: (name: string) => string;
}

export const HUMAN_WORLD_DISCOVERIES: HumanWorldDiscovery[] = [
  {
    id: 'school',
    label: '人类学校',
    emoji: '🏫',
    keywords: ['学校', '上学', '同学', '老师', '课堂', '班级', '小学', '三年级', '四年级'],
    reply: (name) =>
      `哇！人类世界竟然有那么多小朋友聚在一起念书的「学校」呀！我在黑豹庄园都是家庭老师一对一教礼仪和历史呢～你在学校里最喜欢的课是什么呀，${name}的好朋友？`,
  },
  {
    id: 'homework',
    label: '作业与学习',
    emoji: '📚',
    keywords: ['作业', '考试', '数学', '语文', '英语', '写字', '背书', '学习', '成绩'],
    reply: () =>
      `呜哇，原来人类小朋友也要写好多作业呀！别怕别怕，我变成圆滚滚小雪豹趴在你书桌旁边陪你一起加油！等作业完成，让爸爸妈妈盖章就能领到亮晶晶的雪花星钻去换漂亮新裙子啦✨`,
  },
  {
    id: 'icecream',
    label: '冰淇淋与甜点',
    emoji: '🍨',
    keywords: ['冰淇淋', '雪糕', '蛋糕', '奶茶', '巧克力', '草莓', '糖果', '甜点', '零食', '吃'],
    reply: () =>
      `嘶——（小雪豹眼睛变成星星眼！）人类世界居然有「冰淇淋」这种冰冰凉凉又甜甜的魔法食物吗？！那不就是雪豹最爱的冬天魔法做成的小吃嘛！我要马上让黑豹爸爸请庄园厨师学着做！`,
  },
  {
    id: 'park',
    label: '游乐园与旅行',
    emoji: '🎡',
    keywords: ['游乐园', '迪士尼', '摩天轮', '过山车', '公园', '旅游', '旅行', '海边', '动物园'],
    reply: () =>
      `摩天轮能把人慢慢托到云朵旁边看星星吗？！天哪，人类世界简直比帝国皇宫的庆典还要神奇！好想变成小小的糯米团子雪豹，悄悄钻进你的背包里跟你一起去逛游乐园呀🐾`,
  },
  {
    id: 'tech',
    label: '手机与魔法屏幕',
    emoji: '📱',
    keywords: ['手机', '平板', 'ipad', '电脑', '游戏', '动画', '漫画', '电视', '网络', 'ai'],
    reply: () =>
      `唔！原来我们现在就是通过一块会发光的「人类魔法镜子（屏幕）」在聊天呀！难怪你不用骑飞马就能每天来看我～那你一定看过《黑豹家族的雪豹小千金》吧？嘿嘿，保密哦，我其实超喜欢你来给我挑裙子的！`,
  },
  {
    id: 'pets',
    label: '小猫小狗朋友',
    emoji: '🐱',
    keywords: ['小猫', '猫咪', '小狗', '狗狗', '宠物', '兔子', '仓鼠', '动物'],
    reply: () =>
      `人类世界的小猫咪也有软绵绵的肉垫和大尾巴吗？虽然我们雪豹一族是威风凛凛的高贵猛兽……咳咳，不过我变成小雪豹的时候好像确实跟圆滚滚的小白猫有点像呢（小声害羞）！`,
  },
  {
    id: 'space',
    label: '宇宙与星空',
    emoji: '🚀',
    keywords: ['星星', '月亮', '太空', '宇宙', '火箭', '宇航员', '星球', '地球'],
    reply: () =>
      `哇塞！人类竟然造出了能飞到月亮上的大铁鸟「火箭」？！在我们帝国，大家都以为星星是雪豹神兽洒下的钻石呢！今晚我们一起抬头看同一片星空，好不好呀？🌌`,
  },
  {
    id: 'art',
    label: '画画与音乐',
    emoji: '🎨',
    keywords: ['画画', '画', '钢琴', '音乐', '唱歌', '跳舞', '芭蕾', '乐器', '运动', '跳绳'],
    reply: () =>
      `你好厉害呀！！我在黑豹庄园也正在练习皇室华尔兹和钢琴呢～你画画或者弹琴的时候一定像发光的小精灵一样优雅！下次练完记得去任务板打卡领星钻哦！`,
  },
  {
    id: 'family',
    label: '爸爸妈妈的爱',
    emoji: '💖',
    keywords: ['爸爸', '妈妈', '家人', '爷爷', '奶奶', '姐姐', '弟弟', '哥哥', '爱'],
    reply: () =>
      `听你聊起爸爸妈妈，我心里暖烘烘的！以前我以为没人疼我，但回到黑豹庄园后，爸爸、两位哥哥和爷爷每天都把我宠上天。我知道你的爸爸妈妈也超级超级爱你，才会专门为你准备这座星光衣橱呀💖`,
  },
  {
    id: 'mood',
    label: '悄悄话与心情',
    emoji: '🌈',
    keywords: ['难过', '委屈', '累', '生气', '不开心', '害怕', '哭', '压力', '烦'],
    reply: () =>
      `（小雪豹啪嗒啪嗒跑过来，把毛茸茸的大尾巴轻轻盖在你的手背上）呜呜，抱抱你！不开心的时候不要一个人扛着哦，我以前在雪山里也很怕冷，但是有了家人和好朋友就不怕啦。深呼吸一下，我永远站在你这边给你加油！`,
  },
];

export interface QuickTopic {
  id: string;
  world: 'tiel' | 'human';
  label: string;
  prompt: string;
  minLevel?: number;
}

export const QUICK_CHAT_TOPICS: QuickTopic[] = [
  { id: 'q_dad', world: 'tiel', label: '🖤 黑豹爸爸凶不凶？', prompt: '黑豹爸爸平时凶不凶呀？', minLevel: 1 },
  { id: 'q_cub', world: 'tiel', label: '🐾 变身小雪豹是什么感觉？', prompt: '变成小雪豹的时候大尾巴暖和吗？', minLevel: 1 },
  { id: 'q_brothers', world: 'tiel', label: '💙 两位哥哥怎么争宠？', prompt: '讲讲两位黑豹哥哥争宠的趣事吧！', minLevel: 2 },
  { id: 'q_tea', world: 'tiel', label: '🌹 庄园下午茶吃什么？', prompt: '黑豹庄园的下午茶都有什么好吃的？', minLevel: 3 },
  { id: 'q_grandpa', world: 'tiel', label: '👑 爷爷为什么要把家主给你？', prompt: '爷爷为什么那么喜欢你，还要把家主之位交给你呀？', minLevel: 4 },
  { id: 'q_magic', world: 'tiel', label: '✨ 雪豹血脉魔法怎么用？', prompt: '觉醒雪豹神兽血脉之后，你的魔法有多厉害？', minLevel: 5 },
  { id: 'q_human_ice', world: 'human', label: '🍨 告诉你人类有冰淇淋！', prompt: '我们人类世界有甜甜冰冰的草莓冰淇淋和蛋糕哦！' },
  { id: 'q_human_school', world: 'human', label: '🏫 聊聊我的人类学校', prompt: '我今天在人类学校上课、还和好朋友一起玩啦！' },
  { id: 'q_human_park', world: 'human', label: '🎡 带你了解游乐园', prompt: '人类世界有超大摩天轮和梦幻游乐园！' },
  { id: 'q_human_cheer', world: 'human', label: '💪 写完作业夸夸我', prompt: '我今天认真学习写作业了，蒂尔快夸夸我！' },
];

interface LocalReply {
  text: string;
  mood: ChatMessage['mood'];
  discoveryTopic?: string;
  addedMemories?: TielMemoryEntry[];
  allMemories?: TielMemoryEntry[];
  source?: 'deepseek' | 'local';
}

function generateLocalReply(
  userText: string,
  princessName: string,
  form: CharacterForm,
  exp: number,
  discovered: string[],
): LocalReply {
  const clean = userText.trim();
  const chapter = getLevelForExp(exp);

  // 1. Check Tiel's Black Leopard World topics
  if (/黑豹爸爸|爸爸|公爵|亚斯泰利安/.test(clean) && !/我爸爸|我的爸爸|爸爸妈妈/.test(clean)) {
    return {
      mood: 'proud',
      text: `外面的人都说黑豹爸爸亚斯泰利安公爵特别冷酷可怕，其实他根本就是个超温柔的「女儿奴」！只要我眨眨金眼睛喊一声爸爸，他就会立刻把我抱得高高的，还说全庄园的宝石裙子都归我挑选呢🖤✨`,
    };
  }
  if (/哥哥|费尔迪|争宠/.test(clean)) {
    return {
      mood: 'happy',
      text: `嘿嘿，两位黑豹哥哥平时看起来超帅超严肃，结果为了谁能先抱我、谁挑的蓝丝带最好看，每天都在走廊里悄悄拌嘴！大哥哥还偷偷练习给我扎双麻花辫呢，虽然第一次差点扎成小毛球哈哈💙`,
    };
  }
  if (/爷爷|老太爷|家主|继承/.test(clean)) {
    return {
      mood: 'shy',
      text: `爷爷一见到我变成圆滚滚的小雪豹，胡子都笑翘起来啦！他说我虽然小小一只，但身上流着最纯粹的雪豹与黑豹血脉，直接把闪亮的小王冠和家主印章塞到我怀里……呜呜，被全家这么宠着真的好幸福👑`,
    };
  }
  if (/变身|小雪豹|尾巴|毛茸茸|糯米团子|豹身/.test(clean)) {
    return {
      mood: 'excited',
      text:
        form === 'cub'
          ? `咪呜～我现在就是圆滚滚的小雪豹形态呀！我的大尾巴超级蓬松暖和，冷的时候可以直接当毛毯盖在身上～快点一点屏幕摸摸我的小脑袋吧🐾`
          : `只要点一下画面上方的「变身小雪豹」按钮，我就能「咻」地一下变成软糯糯的雪豹幼崽啦！变身的时候大尾巴软绵绵的，像一大团云朵棉花糖一样暖和哦🐾`,
    };
  }
  if (/魔法|血脉|觉醒|异能|神兽/.test(clean)) {
    return {
      mood: 'proud',
      text: `以前坏外公总说我是无法觉醒的混血小废物，但现在我来到黑豹庄园，又有你每天陪我做任务升级（已经到达「Lv.${chapter.level} ${chapter.title}」啦！），我体内的冰雪星辰魔法越来越闪亮了❄️✨`,
    };
  }
  if (/皇宫|舞会|皇太子|狮子/.test(clean)) {
    return {
      mood: 'happy',
      text: `帝国皇宫的舞会大厅挂满了像星星一样的水晶吊灯！连那位平时傲娇得不得了的狮子小皇太子，见到我圆滚滚的小雪豹模样都忍不住拿丝带逗我玩，最后反而成了我的大跟班呢🏰`,
    };
  }
  if (/下午茶|庄园|房间|公主房|花园/.test(clean)) {
    return {
      mood: 'happy',
      text: `黑豹庄园的阳光玫瑰花园超级美！每天下午三点，厨师都会端来三层点心塔——有蜂蜜小松饼、覆盆子奶油蛋糕和热呼呼的香草牛奶。等你升到第 4 章就能免费解锁玫瑰花园场景一起拍照啦🌹`,
    };
  }
  if (/裙子|换装|好看|漂亮|衣服|发型|皇冠/.test(clean)) {
    return {
      mood: 'excited',
      text: `哇谢谢你夸我好看呀！你帮我搭的每一套衣服我都超级喜欢～如果你看到商店里特别心仪的礼服，可以点一下「⭐ 设为心愿」，我们一起完成爸爸妈妈的任务攒雪花星钻把它抱回家！👗💎`,
    };
  }
  if (/你好|嗨|hi|hello|早上好|晚上好|早安|晚安/.test(clean)) {
    return {
      mood: 'happy',
      text: `你好呀，我最喜欢的人类世界好朋友！我是${princessName}～今天在人类世界发生了什么好玩的事吗？或者要不要先给我换一套新裙子、去看看今天有什么成长任务呀？✨`,
    };
  }
  if (/升级|等级|任务|星钻|积分/.test(clean)) {
    return {
      mood: 'excited',
      text: `我们现在已经升到 Lv.${chapter.level}「${chapter.title}」啦！每完成一次爸爸妈妈发布的任务，或者教我认识人类世界的新知识，我就能涨成长经验、解锁下一章漫画剧情和免费礼物哦！🌟`,
    };
  }

  // 2. Check Human World Discovery topics!
  for (const item of HUMAN_WORLD_DISCOVERIES) {
    if (item.keywords.some((kw) => clean.toLowerCase().includes(kw))) {
      const isNew = !discovered.includes(item.id);
      return {
        mood: item.id === 'mood' ? 'shy' : 'curious',
        text: item.reply(princessName) + (isNew ? `\n\n📘 （蒂尔开心地把「${item.emoji} ${item.label}」记进了人类见闻本！成长值 +15 ✨）` : ''),
        discoveryTopic: item.id,
      };
    }
  }

  // 3. Warm fallback encouraging two-worlds curiosity
  const fallbacks: LocalReply[] = [
    {
      mood: 'curious',
      text: `哇，听起来好有意思呀！在黑豹庄园里我从来没听过这么新鲜的事呢～你能再多给我讲讲人类世界是什么样子的吗？比如学校、好吃的甜点，或者你最喜欢的游乐园呀？✨`,
    },
    {
      mood: 'happy',
      text: `嘻嘻，和你聊天真是我每天最开心的时候！虽然我住在魔法兽人帝国，你住在奇妙的人类世界，但只要打开这座星光衣橱，我们就能一直当最好的伙伴💖`,
    },
    {
      mood: 'excited',
      text: `咪呜～我把你说的这句话悄悄记在心里啦！对了，我现在是「Lv.${chapter.level} ${chapter.title}」，只要继续一起做任务攒雪花星钻，很快就能解锁新剧情和超华丽的礼服哦👑`,
    },
  ];
  return fallbacks[Math.floor(Math.random() * fallbacks.length)];
}

export async function askTielReply(params: {
  userText: string;
  history: ChatMessage[];
  existingMemories: TielMemoryEntry[];
  princessName: string;
  form: CharacterForm;
  exp: number;
  discoveredHumanTopics: string[];
  equippedSummary: string;
  tasksSummary: string;
  aiSettings: ParentAISettings;
}): Promise<LocalReply> {
  const {
    userText,
    history,
    existingMemories,
    princessName,
    form,
    exp,
    discoveredHumanTopics,
    equippedSummary,
    tasksSummary,
    aiSettings,
  } = params;

  const chapter = getLevelForExp(exp);

  // Check local keyword discovery as backup
  let matchedDiscovery: string | undefined;
  for (const d of HUMAN_WORLD_DISCOVERIES) {
    if (d.keywords.some((kw) => userText.toLowerCase().includes(kw))) {
      matchedDiscovery = d.id;
      break;
    }
  }

  // Primary: Local Vite or Vercel Serverless DeepSeek + Long-Term Memory API (/api/chat)
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userText,
        history: history.slice(-10).map((m) => ({ sender: m.sender, text: m.text })),
        existingMemories,
        princessName,
        form,
        level: chapter.level,
        levelTitle: chapter.title,
        equippedSummary,
        tasksSummary,
        overrideApiKey: aiSettings.apiKey.trim() || undefined,
        overrideBaseUrl: aiSettings.apiBaseUrl.trim() || undefined,
        overrideModel: aiSettings.model.trim() || undefined,
      }),
    });

    if (res.ok) {
      const json = (await res.json()) as {
        reply?: string;
        mood?: ChatMessage['mood'];
        humanWorldTopic?: string | null;
        addedMemories?: TielMemoryEntry[];
        memories?: TielMemoryEntry[];
        source?: 'deepseek' | 'local';
      };

      if (json.reply) {
        const topic = json.humanWorldTopic || matchedDiscovery;
        const isNewDiscovery = topic && !discoveredHumanTopics.includes(topic);
        const dItem = HUMAN_WORLD_DISCOVERIES.find((d) => d.id === topic);

        let finalText = json.reply;
        if (isNewDiscovery && dItem) {
          finalText += `\n\n📘 （记入人类见闻本：${dItem.emoji} ${dItem.label}，成长值 +15 ✨）`;
        }
        if (json.addedMemories && json.addedMemories.length > 0) {
          finalText += `\n💖 （蒂尔悄悄记住啦：${json.addedMemories.map((m) => m.fact).join('；')}）`;
        }

        return {
          text: finalText,
          mood: json.mood || 'happy',
          discoveryTopic: topic || undefined,
          addedMemories: json.addedMemories,
          allMemories: json.memories,
          source: 'deepseek',
        };
      }
    }
  } catch {
    // Gracefully fall back to built-in offline fairytale dialogue engine
  }

  return {
    ...generateLocalReply(userText, princessName, form, exp, discoveredHumanTopics),
    source: 'local',
  };
}
