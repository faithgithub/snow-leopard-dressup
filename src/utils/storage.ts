import { WARDROBE_CATALOG } from '../data/catalog';
import { DEFAULT_FAMILY_TASKS } from '../data/story';
import { GameSaveData, SavedPhoto } from '../types/game';

const SAVE_KEY = 'snow_leopard_princess_save_v1';
const PHOTOS_KEY = 'snow_leopard_princess_photos_v1';

export function getTodayDateStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createInitialSave(): GameSaveData {
  const starterUnlocked = WARDROBE_CATALOG.filter((i) => i.starter).map((i) => i.id);
  return {
    schemaVersion: 1,
    princessName: '蒂尔',
    parentPin: '1234',
    form: 'princess',
    stars: 80, // Friendly starter Snowflake Star Diamonds!
    exp: 0,
    claimedStoryLevels: [1],
    unlockedIds: starterUnlocked,
    wishlistId: 'dress_snowflake',
    equipped: {
      dress: 'dress_sapphire',
      hair: 'hair_braids',
      headwear: 'head_none',
      expression: 'expr_smile',
      prop: 'prop_none',
      aura: 'aura_snow',
      background: 'bg_bedroom',
      cubOutfit: 'cub_tiara',
    },
    tasks: DEFAULT_FAMILY_TASKS.map((t) => ({ ...t })),
    taskHistory: [],
    lastDailyResetDate: getTodayDateStr(),
    totalTasksCompleted: 0,
    chatMessages: [
      {
        id: 'welcome_1',
        sender: 'tiel',
        mood: 'happy',
        timestamp: Date.now(),
        text: '你好呀，来自人类世界的好朋友！我是黑豹家族的小雪豹蒂尔✨ 快点右边给我换上最喜欢的礼服，或者点上面让我变身成圆滚滚的小雪豹吧！有什么想聊的，随时跟我说话哦🐾',
      },
    ],
    discoveredHumanTopics: [],
    memories: [],
    affectionPoints: 10,
    bgmEnabled: true,
    sfxEnabled: true,
    voiceEnabled: true,
    aiSettings: {
      enabled: true,
      apiBaseUrl: 'https://api.deepseek.com/v1',
      apiKey: '',
      model: 'deepseek-chat',
    },
  };
}

export function loadSaveData(): GameSaveData {
  const fallback = createInitialSave();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<GameSaveData>;
    const merged: GameSaveData = {
      ...fallback,
      ...parsed,
      equipped: { ...fallback.equipped, ...(parsed.equipped ?? {}) },
      aiSettings: { ...fallback.aiSettings, ...(parsed.aiSettings ?? {}) },
      unlockedIds: Array.from(new Set([...fallback.unlockedIds, ...(parsed.unlockedIds ?? [])])),
      tasks: Array.isArray(parsed.tasks) && parsed.tasks.length > 0 ? parsed.tasks : fallback.tasks,
      taskHistory: Array.isArray(parsed.taskHistory) ? parsed.taskHistory : [],
      chatMessages:
        Array.isArray(parsed.chatMessages) && parsed.chatMessages.length > 0
          ? parsed.chatMessages
          : fallback.chatMessages,
      discoveredHumanTopics: Array.isArray(parsed.discoveredHumanTopics)
        ? parsed.discoveredHumanTopics
        : [],
      claimedStoryLevels: Array.isArray(parsed.claimedStoryLevels)
        ? parsed.claimedStoryLevels
        : [1],
    };

    // Automatic Daily Task Reset on new calendar day!
    const today = getTodayDateStr();
    if (merged.lastDailyResetDate !== today) {
      merged.tasks = merged.tasks.map((task) => {
        if (task.frequency === 'daily' && task.status === 'approved') {
          return { ...task, status: 'todo', completedAt: undefined, approvedAt: undefined };
        }
        return task;
      });
      merged.lastDailyResetDate = today;
    }

    return merged;
  } catch {
    return fallback;
  }
}

export function saveGameData(data: GameSaveData) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function loadSavedPhotos(): SavedPhoto[] {
  try {
    const raw = localStorage.getItem(PHOTOS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePhotos(photos: SavedPhoto[]) {
  try {
    // Keep up to 16 crisp cards safely within storage limits
    localStorage.setItem(PHOTOS_KEY, JSON.stringify(photos.slice(0, 16)));
  } catch {
    // If near quota, trim oldest photo and retry
    try {
      localStorage.setItem(PHOTOS_KEY, JSON.stringify(photos.slice(0, 8)));
    } catch {
      // noop
    }
  }
}
