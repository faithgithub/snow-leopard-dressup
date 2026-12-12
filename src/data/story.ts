import { StoryChapter, FamilyTask } from '../types/game';

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    level: 1,
    expRequired: 0,
    title: '踏雪启程的小雪豹',
    badge: '❄️ 第一章',
    characterSpeaker: '蒂尔',
    summary: '带着证明血脉的挂件，勇敢告别寒冷旧屋，来到传闻中的黑豹公爵庄园门前。',
    dialogue:
      '“呼……我终于来到黑豹庄园啦！你好呀，来自人类世界的新朋友！只要我们一起努力完成每天的小任务，就能帮我一步步成长变强、换上更多漂亮的裙子哦！”',
    rewardStars: 0,
    unlocksChatTopic: '黑豹庄园初遇',
  },
  {
    level: 2,
    expRequired: 60,
    title: '黑豹爸爸的掌上明珠',
    badge: '🖤 第二章',
    characterSpeaker: '黑豹爸爸 · 亚斯泰利安公爵',
    summary: '冷峻威严的黑豹公爵一眼就认出了小小的雪豹女儿，毫不犹豫把她抱进怀里。',
    dialogue:
      '“别怕，我的小雪豹。从今天起，整座黑豹庄园最温暖的房间、最闪亮的宝石和裙子都是你的——谁要是敢欺负你，爸爸第一个不答应。”',
    rewardStars: 25,
    unlocksChatTopic: '黑豹爸爸的宠爱秘密',
  },
  {
    level: 3,
    expRequired: 140,
    title: '哥哥们的争宠小团宠',
    badge: '💙 第三章',
    characterSpeaker: '黑豹哥哥 · 费尔迪',
    summary: '两位外表高冷的黑豹哥哥彻底沦为“妹妹傻瓜”，甚至为了谁来给蒂尔梳头发拌起嘴来！',
    dialogue:
      '“哼，妹妹最喜欢我挑的蓝丝带和披肩长发对不对？哥哥专门找皇家发型师学了编发，以后每天都把你打扮成最耀眼的小公主！”',
    rewardStars: 30,
    rewardItemId: 'hair_wavy',
    unlocksChatTopic: '哥哥们争宠趣事',
  },
  {
    level: 4,
    expRequired: 240,
    title: '庄园花园的茶话会公主',
    badge: '🌹 第四章',
    characterSpeaker: '蒂尔',
    summary: '在阳光洒满的玫瑰花房里，蒂尔第一次和家人举办了热闹又甜蜜的下午茶会。',
    dialogue:
      '“哇——花园里的粉玫瑰开得像云朵一样！厨师爷爷烤了草莓奶油小蛋糕，好想分给你一块呀！人类世界的蛋糕也这么甜吗？”',
    rewardStars: 35,
    rewardItemId: 'bg_garden',
    unlocksChatTopic: '黑豹庄园下午茶',
  },
  {
    level: 5,
    expRequired: 360,
    title: '爷爷钦点的小继承人',
    badge: '👑 第五章',
    characterSpeaker: '黑豹家族老太爷',
    summary: '威严的黑豹老太爷被圆滚滚的小雪豹一秒俘获，霸气宣布要将荣耀权杖与家族宠爱全都交给她！',
    dialogue:
      '“哈哈哈！不愧是我黑豹家族最灵秀的小孙女！这根星光荣耀权杖先交给你保管，黑豹家族以后由你当小继承人，谁有意见？”',
    rewardStars: 40,
    rewardItemId: 'prop_scepter',
    unlocksChatTopic: '爷爷与家主之位',
  },
  {
    level: 6,
    expRequired: 500,
    title: '雪豹神兽血脉觉醒',
    badge: '✨ 第六章',
    characterSpeaker: '蒂尔',
    summary: '谁说混血小雪豹无法觉醒？冰蓝极光与黄金星辰在蒂尔周身盛放，震撼了整个家族！',
    dialogue:
      '“你看！我周身亮起雪花和极光啦！原来只要心里装着大家的爱和勇敢，雪豹血脉就会开出最美的魔法光环——多亏你一直陪我努力升级！”',
    rewardStars: 50,
    rewardItemId: 'aura_aurora',
    unlocksChatTopic: '雪豹血脉觉醒魔法',
  },
  {
    level: 7,
    expRequired: 660,
    title: '帝国皇宫星光舞会焦点',
    badge: '🏰 第七章',
    characterSpeaker: '蒂尔',
    summary: '受邀前往兽人帝国皇宫参加星光舞会，蒂尔优雅自信的笑容惊艳了全场，连傲娇小皇太子都甘心陪她玩！',
    dialogue:
      '“水晶吊灯亮得像银河一样！爸爸和哥哥们就站在旁边守护着我，我一点都不紧张了！快帮我挑一套最闪亮的舞会礼服吧！”',
    rewardStars: 60,
    rewardItemId: 'bg_ballroom',
    unlocksChatTopic: '帝国皇宫与皇太子',
  },
  {
    level: 8,
    expRequired: 850,
    title: '传说中的雪豹圣女小公爵',
    badge: '💎 终章',
    characterSpeaker: '蒂尔 & 黑豹全家族',
    summary: '从畏缩的小幼崽成长为被全家族与帝国守护的耀眼小公爵，也是连接魔法世界与人类世界最温暖的星光使者！',
    dialogue:
      '“谢谢你一路陪我升级、做任务、聊人类世界的奇妙故事！这套传说级『黑豹星夜圣女礼服』送给我们最棒的搭档——无论在哪个世界，你都是最棒的闪亮小公主！”',
    rewardStars: 100,
    rewardItemId: 'dress_starlight',
    unlocksChatTopic: '两个世界的永恒约定',
  },
];

export function getLevelForExp(exp: number): StoryChapter {
  let current = STORY_CHAPTERS[0];
  for (const ch of STORY_CHAPTERS) {
    if (exp >= ch.expRequired) {
      current = ch;
    }
  }
  return current;
}

export function getNextChapter(level: number): StoryChapter | null {
  return STORY_CHAPTERS.find((c) => c.level === level + 1) ?? null;
}

export const DEFAULT_FAMILY_TASKS: FamilyTask[] = [
  {
    id: 'task_homework',
    title: '认真按时完成今天作业',
    description: '字迹工整、自己检查一遍，像小公主学习魔法礼仪一样专注！',
    icon: '📚',
    stars: 25,
    exp: 35,
    frequency: 'daily',
    status: 'todo',
  },
  {
    id: 'task_reading',
    title: '课外阅读 30 分钟',
    description: '多看书不仅涨知识，还能给小雪豹蒂尔讲人类世界的新故事哦！',
    icon: '📖',
    stars: 20,
    exp: 25,
    frequency: 'daily',
    status: 'todo',
  },
  {
    id: 'task_tidy',
    title: '自己整理书桌与小房间',
    description: '把文具和书本归位，让自己的房间像黑豹庄园公主房一样整洁！',
    icon: '🧹',
    stars: 15,
    exp: 20,
    frequency: 'daily',
    status: 'todo',
  },
  {
    id: 'task_practice',
    title: '兴趣练习（练琴 / 画画 / 运动）',
    description: '坚持每天进步一点点，雪豹血脉成长值飞速上涨！',
    icon: '🎨',
    stars: 20,
    exp: 30,
    frequency: 'daily',
    status: 'todo',
  },
  {
    id: 'task_sleep',
    title: '21:30 前洗漱上床乖乖睡觉',
    description: '早睡的小朋友才能长高高，还能在梦里变成软糯小雪豹去探险！',
    icon: '🌙',
    stars: 15,
    exp: 20,
    frequency: 'daily',
    status: 'todo',
  },
];
