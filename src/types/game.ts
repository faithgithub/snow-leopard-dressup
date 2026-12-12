export type CharacterForm = 'princess' | 'cub';

export type WardrobeSlot =
  | 'dress'
  | 'hair'
  | 'headwear'
  | 'expression'
  | 'prop'
  | 'aura'
  | 'background'
  | 'cubOutfit';

export type ItemRarity = 'classic' | 'treasured' | 'legendary';

export interface WardrobeItem {
  id: string;
  slot: WardrobeSlot;
  name: string;
  description: string;
  price: number; // Star Diamonds (0 = starter or free story unlock)
  rarity: ItemRarity;
  starter?: boolean;
  storyUnlockLevel?: number; // Free unlock when reaching this story level
  gachaPool?: boolean; // Can be won in duplicate-free Surprise Gift Box
  previewBg: string;
  previewEmoji: string;
  imageFull?: string;
  imageBody?: string;
  imageFront?: string;
  imageBack?: string;
  accentColor: string;
}

export interface EquippedOutfit {
  dress: string;
  hair: string;
  headwear: string;
  expression: string;
  prop: string;
  aura: string;
  background: string;
  cubOutfit: string;
}

export type TaskStatus = 'todo' | 'pending' | 'approved';

export interface FamilyTask {
  id: string;
  title: string;
  description: string;
  icon: string;
  stars: number;
  exp: number;
  frequency: 'daily' | 'once';
  status: TaskStatus;
  completedAt?: string;
  approvedAt?: string;
  parentNote?: string;
}

export interface TaskHistoryEntry {
  id: string;
  taskId?: string;
  title: string;
  icon: string;
  stars: number;
  exp: number;
  frequency: 'daily' | 'once' | 'bonus';
  completedAt?: string;
  approvedAt: string;
  dateStr: string;
  parentNote?: string;
}

export interface StoryChapter {
  level: number;
  expRequired: number;
  title: string;
  badge: string;
  characterSpeaker: string;
  summary: string;
  dialogue: string;
  rewardStars: number;
  rewardItemId?: string;
  unlocksChatTopic?: string;
}

export interface TielMemoryEntry {
  id: string;
  category: 'nickname' | 'hobby' | 'friend' | 'food' | 'school' | 'wish' | 'story';
  fact: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'tiel' | 'user';
  text: string;
  mood?: 'happy' | 'curious' | 'shy' | 'proud' | 'excited';
  timestamp: number;
  discoveryTopic?: string;
  addedMemories?: TielMemoryEntry[];
  spokenForm?: CharacterForm;
}

export interface SavedPhoto {
  id: string;
  dataUrl: string;
  title: string;
  form: CharacterForm;
  levelTitle: string;
  createdAt: string;
}

export interface ParentAISettings {
  enabled: boolean;
  apiBaseUrl: string;
  apiKey: string;
  model: string;
}

export interface RewardCelebration {
  id: string;
  stars: number;
  exp: number;
  taskTitle: string;
  parentNote: string;
}

export interface GameSaveData {
  schemaVersion: number;
  princessName: string;
  parentPin: string;
  form: CharacterForm;
  stars: number;
  exp: number;
  claimedStoryLevels: number[];
  unlockedIds: string[];
  wishlistId: string | null;
  equipped: EquippedOutfit;
  tasks: FamilyTask[];
  taskHistory: TaskHistoryEntry[];
  lastDailyResetDate: string;
  totalTasksCompleted: number;
  chatMessages: ChatMessage[];
  discoveredHumanTopics: string[];
  memories: TielMemoryEntry[];
  affectionPoints: number;
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  voiceEnabled: boolean;
  aiSettings: ParentAISettings;
}
