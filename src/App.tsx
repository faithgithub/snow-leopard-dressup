import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  Images,
  Lock,
  MessageSquareHeart,
  Music,
  Volume2,
  VolumeX,
  Sparkles,
} from 'lucide-react';
import { AlbumModal } from './components/AlbumModal';
import { CharacterStage } from './components/CharacterStage';
import { ChatDrawer } from './components/ChatDrawer';
import { GachaModal } from './components/GachaModal';
import { LevelUpCelebrationModal, StoryModal } from './components/StoryModal';
import { TaskCenterModal } from './components/TaskCenterModal';
import { WardrobePanel } from './components/WardrobePanel';
import { ITEM_BY_ID, WARDROBE_CATALOG } from './data/catalog';
import { askTielReply } from './data/chatEngine';
import { getLevelForExp, getNextChapter, STORY_CHAPTERS } from './data/story';
import {
  ChatMessage,
  FamilyTask,
  GameSaveData,
  ParentAISettings,
  RewardCelebration,
  SavedPhoto,
  StoryChapter,
  TaskHistoryEntry,
  WardrobeItem,
  WardrobeSlot,
} from './types/game';
import { audioEngine } from './utils/audio';
import { voiceEngine } from './utils/voice';
import {
  createInitialSave,
  getTodayDateStr,
  loadSavedPhotos,
  loadSaveData,
  saveGameData,
  savePhotos,
} from './utils/storage';

const GACHA_COST = 35;

const PRINCESS_TAP_LINES = [
  '嘻嘻，你的手好暖和呀！黑豹爸爸平时也最喜欢这样摸摸我的头～✨',
  '今天的裙子像不像童话封面一样闪亮？我们待会儿拍一张封面卡留念吧！📸',
  '哥哥们刚才又在争谁给我挑的蝴蝶结更好看啦，其实我最喜欢你给我搭的！💙',
  '只要完成任务涨成长经验，就能解锁新的漫画章节剧情和免费礼服哦！👑',
  '人类世界今天天气好吗？点一下「和我聊天」讲讲今天好玩的事吧！🌍',
];

const CUB_TAP_LINES = [
  '咪呜～（圆滚滚小雪豹轻轻晃了晃蓬松大尾巴，用小脑袋蹭蹭你🐾）',
  '唔呼呼～变成糯米团子形态超级暖和，大尾巴软绵绵像云朵一样！❄️',
  '小雪豹悄悄问：今天有没有认真写作业呀？完成任务就能领星钻买小披风啦！💎',
  '爷爷一看到我变成小雪豹，胡子就笑得翘起来啦～你觉得我可爱吗？💛',
];

export default function App() {
  const [save, setSave] = useState<GameSaveData>(() => loadSaveData());
  const [photos, setPhotos] = useState<SavedPhoto[]>(() => loadSavedPhotos());
  const [activeSlot, setActiveSlot] = useState<WardrobeSlot>('dress');
  const [modal, setModal] = useState<null | 'story' | 'chat' | 'tasks' | 'parent' | 'gacha' | 'album'>(null);
  const [bubbleText, setBubbleText] = useState<string | null>(
    '你好呀！欢迎来到黑豹庄园的星光衣橱，快给我挑一套漂漂亮亮的礼服吧✨',
  );
  const [equipPulseKey, setEquipPulseKey] = useState(0);
  const [isChatThinking, setIsChatThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [deepseekReady, setDeepseekReady] = useState(false);
  const [levelUpChapter, setLevelUpChapter] = useState<StoryChapter | null>(null);
  const [celebration, setCelebration] = useState<RewardCelebration | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);

  // Persist save state & audio preferences
  useEffect(() => {
    saveGameData(save);
    audioEngine.configure(save.bgmEnabled, save.sfxEnabled);
  }, [save]);

  useEffect(() => {
    savePhotos(photos);
  }, [photos]);

  // First user interaction unlocks Web Audio cleanly
  useEffect(() => {
    const unlock = () => audioEngine.unlockOnGesture();
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  // Connect voice playback indicator & sync server DeepSeek status + persisted long-term memories
  useEffect(() => {
    voiceEngine.setSpeakingListener(setIsSpeaking);
    fetch('/api/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((info) => {
        if (info?.deepseekReady) setDeepseekReady(true);
      })
      .catch(() => {});

    fetch('/api/memories')
      .then((r) => (r.ok ? r.json() : null))
      .then((store) => {
        if (Array.isArray(store?.memories) && store.memories.length > 0) {
          setSave((prev) => ({
            ...prev,
            memories: prev.memories.length > 0 ? prev.memories : store.memories,
          }));
        }
      })
      .catch(() => {});

    return () => {
      voiceEngine.setSpeakingListener(null);
      voiceEngine.stop();
    };
  }, []);

  const currentChapter = useMemo(() => getLevelForExp(save.exp), [save.exp]);
  const nextChapter = useMemo(() => getNextChapter(currentChapter.level), [currentChapter.level]);

  const expProgressPct = nextChapter
    ? Math.min(
        100,
        Math.round(
          ((save.exp - currentChapter.expRequired) /
            Math.max(1, nextChapter.expRequired - currentChapter.expRequired)) *
            100,
        ),
      )
    : 100;

  const pendingTaskCount = useMemo(
    () => save.tasks.filter((t) => t.status === 'pending').length,
    [save.tasks],
  );

  const unclaimedStoryCount = useMemo(() => {
    return STORY_CHAPTERS.filter((ch) => {
      const reached = save.exp >= ch.expRequired;
      const hasReward = ch.rewardStars > 0 || Boolean(ch.rewardItemId);
      return reached && hasReward && !save.claimedStoryLevels.includes(ch.level);
    }).length;
  }, [save.exp, save.claimedStoryLevels]);

  const remainingGachaItems = useMemo(
    () => WARDROBE_CATALOG.filter((i) => i.gachaPool && !save.unlockedIds.includes(i.id)),
    [save.unlockedIds],
  );

  const showBubble = (text: string, duration = 6500) => {
    setBubbleText(text);
    if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = window.setTimeout(() => setBubbleText(null), duration);
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  // Helper to add EXP & detect Story Level-Up!
  const applyExpAndCheckLevelUp = (prev: GameSaveData, addExp: number, addStars: number): GameSaveData => {
    const prevLvl = getLevelForExp(prev.exp).level;
    const nextExp = prev.exp + addExp;
    const newChapter = getLevelForExp(nextExp);
    if (newChapter.level > prevLvl) {
      window.setTimeout(() => {
        audioEngine.playLevelUp();
        setLevelUpChapter(newChapter);
      }, 380);
    }
    return {
      ...prev,
      exp: nextExp,
      stars: prev.stars + addStars,
    };
  };

  const handleToggleForm = () => {
    audioEngine.playTransform();
    setSave((prev) => {
      const nextForm = prev.form === 'princess' ? 'cub' : 'princess';
      if (nextForm === 'cub') {
        setActiveSlot('cubOutfit');
        const line = '咪呜，变身成圆滚滚软糯小雪豹啦！快给我换上可爱小披风或蝴蝶结吧！';
        showBubble('咻——✨ ' + line + '🐾');
        voiceEngine.speak(line, 'cub', prev.voiceEnabled);
      } else {
        setActiveSlot('dress');
        const line = `变回人类小公主${prev.princessName}啦！今天要穿哪一套华丽礼服呢？`;
        showBubble('✨ ' + line + '👑');
        voiceEngine.speak(line, 'princess', prev.voiceEnabled);
      }
      return { ...prev, form: nextForm };
    });
  };

  const handleTapCharacter = () => {
    audioEngine.playCutePop();
    const lines = save.form === 'cub' ? CUB_TAP_LINES : PRINCESS_TAP_LINES;
    const pick = lines[Math.floor(Math.random() * lines.length)];
    showBubble(pick);
    voiceEngine.speak(pick, save.form, save.voiceEnabled);
  };

  const handleEquipItem = (item: WardrobeItem) => {
    audioEngine.playEquip();
    setEquipPulseKey((k) => k + 1);
    setSave((prev) => ({
      ...prev,
      equipped: {
        ...prev.equipped,
        [item.slot]: item.id,
      },
    }));
    showBubble(`换上「${item.name}」啦！好好看呀，谢谢最棒的小设计师✨`);
  };

  const handleBuyItem = (item: WardrobeItem) => {
    if (save.unlockedIds.includes(item.id) || save.stars < item.price) return;
    audioEngine.playReward();
    setEquipPulseKey((k) => k + 1);
    setSave((prev) => {
      const updated = applyExpAndCheckLevelUp(prev, 15, -item.price);
      return {
        ...updated,
        unlockedIds: [...updated.unlockedIds, item.id],
        wishlistId: updated.wishlistId === item.id ? null : updated.wishlistId,
        equipped: {
          ...updated.equipped,
          [item.slot]: item.id,
        },
      };
    });
    showToast(`✨ 成功兑换「${item.name}」（成长值 +15 EXP）`);
    showBubble(`哇——你用雪花星钻送了我「${item.name}」！我超级超级喜欢💖`);
  };

  const handleToggleWishlist = (itemId: string) => {
    audioEngine.playCutePop();
    setSave((prev) => ({
      ...prev,
      wishlistId: prev.wishlistId === itemId ? null : itemId,
    }));
  };

  const handleRandomize = () => {
    audioEngine.playEquip();
    setEquipPulseKey((k) => k + 1);
    setSave((prev) => {
      const pick = (slot: WardrobeSlot) => {
        const owned = WARDROBE_CATALOG.filter(
          (i) => i.slot === slot && prev.unlockedIds.includes(i.id),
        );
        if (owned.length === 0) return prev.equipped[slot];
        return owned[Math.floor(Math.random() * owned.length)].id;
      };
      return {
        ...prev,
        equipped: {
          dress: pick('dress'),
          hair: pick('hair'),
          headwear: pick('headwear'),
          expression: pick('expression'),
          prop: pick('prop'),
          aura: pick('aura'),
          background: pick('background'),
          cubOutfit: pick('cubOutfit'),
        },
      };
    });
    showBubble('叮咚！魔法随机穿搭完成，这套灵感是不是超有童话感呀✨');
  };

  const handleGachaDraw = (): WardrobeItem | null => {
    if (remainingGachaItems.length === 0 || save.stars < GACHA_COST) return null;
    const reward = remainingGachaItems[Math.floor(Math.random() * remainingGachaItems.length)];
    audioEngine.playLevelUp();
    setSave((prev) => {
      const updated = applyExpAndCheckLevelUp(prev, 20, -GACHA_COST);
      return {
        ...updated,
        unlockedIds: [...updated.unlockedIds, reward.id],
        wishlistId: updated.wishlistId === reward.id ? null : updated.wishlistId,
      };
    });
    return reward;
  };

  const handleClaimStoryReward = (chapter: StoryChapter) => {
    if (save.claimedStoryLevels.includes(chapter.level)) return;
    audioEngine.playReward();
    setSave((prev) => {
      const nextUnlocked =
        chapter.rewardItemId && !prev.unlockedIds.includes(chapter.rewardItemId)
          ? [...prev.unlockedIds, chapter.rewardItemId]
          : prev.unlockedIds;
      const rewardItem = chapter.rewardItemId ? ITEM_BY_ID[chapter.rewardItemId] : null;
      const nextEquipped =
        rewardItem && (rewardItem.slot !== 'cubOutfit' || prev.form === 'cub')
          ? { ...prev.equipped, [rewardItem.slot]: rewardItem.id }
          : prev.equipped;
      return {
        ...prev,
        stars: prev.stars + chapter.rewardStars,
        claimedStoryLevels: [...prev.claimedStoryLevels, chapter.level],
        unlockedIds: nextUnlocked,
        equipped: nextEquipped,
      };
    });
    setEquipPulseKey((k) => k + 1);
    const rewardItem = chapter.rewardItemId ? ITEM_BY_ID[chapter.rewardItemId] : null;
    showToast(
      `🎉 领取 Lv.${chapter.level} 升级大礼：${chapter.rewardStars > 0 ? `💎+${chapter.rewardStars}` : ''} ${
        rewardItem ? `🎁 ${rewardItem.name}` : ''
      }`,
    );
  };

  const handleChildSubmitTask = (taskId: string) => {
    audioEngine.playCutePop();
    setSave((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId ? { ...t, status: 'pending', completedAt: new Date().toLocaleString('zh-CN') } : t,
      ),
    }));
    showToast('✅ 已提交完成！快请爸爸妈妈进入家长中心点赞盖章吧～');
  };

  const handleParentApproveTask = (taskId: string, encouragement: string) => {
    const task = save.tasks.find((t) => t.id === taskId);
    if (!task) return;
    audioEngine.playReward();
    const nowStr = new Date().toLocaleString('zh-CN');
    const historyEntry: TaskHistoryEntry = {
      id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      taskId: task.id,
      title: task.title,
      icon: task.icon,
      stars: task.stars,
      exp: task.exp,
      frequency: task.frequency,
      completedAt: task.completedAt,
      approvedAt: nowStr,
      dateStr: getTodayDateStr(),
      parentNote: encouragement,
    };
    setSave((prev) => {
      const updated = applyExpAndCheckLevelUp(prev, task.exp, task.stars);
      return {
        ...updated,
        totalTasksCompleted: updated.totalTasksCompleted + 1,
        taskHistory: [historyEntry, ...(updated.taskHistory ?? [])].slice(0, 200),
        tasks: updated.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: 'approved',
                approvedAt: nowStr,
                parentNote: encouragement,
              }
            : t,
        ),
      };
    });
    setCelebration({
      id: `${Date.now()}`,
      stars: task.stars,
      exp: task.exp,
      taskTitle: task.title,
      parentNote: encouragement,
    });
    window.setTimeout(() => setCelebration(null), 5000);
  };

  const handleParentRejectTask = (taskId: string) => {
    setSave((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, status: 'todo' } : t)),
    }));
  };

  const handleParentAddTask = (task: Omit<FamilyTask, 'id' | 'status'>) => {
    audioEngine.playCutePop();
    const created: FamilyTask = {
      ...task,
      id: `task_${Date.now()}`,
      status: 'todo',
    };
    setSave((prev) => ({ ...prev, tasks: [created, ...prev.tasks] }));
    showToast(`📝 已发布新任务「${created.title}」`);
  };

  const handleParentEditTask = (
    taskId: string,
    updates: Pick<FamilyTask, 'title' | 'description' | 'icon' | 'stars' | 'exp' | 'frequency'>,
  ) => {
    audioEngine.playCutePop();
    setSave((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, ...updates } : t)),
    }));
    showToast(`✏️ 已更新任务「${updates.title}」`);
  };

  const handleParentDeleteTask = (taskId: string) => {
    setSave((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== taskId) }));
  };

  const handleParentGrantBonus = (stars: number, exp: number, note: string) => {
    audioEngine.playReward();
    const historyEntry: TaskHistoryEntry = {
      id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      title: '爸爸妈妈特别表扬红包',
      icon: '🎁',
      stars,
      exp,
      frequency: 'bonus',
      approvedAt: new Date().toLocaleString('zh-CN'),
      dateStr: getTodayDateStr(),
      parentNote: note,
    };
    setSave((prev) => {
      const updated = applyExpAndCheckLevelUp(prev, exp, stars);
      return {
        ...updated,
        taskHistory: [historyEntry, ...(updated.taskHistory ?? [])].slice(0, 200),
      };
    });
    setCelebration({
      id: `${Date.now()}`,
      stars,
      exp,
      taskTitle: '爸爸妈妈特别表扬红包',
      parentNote: note,
    });
    window.setTimeout(() => setCelebration(null), 5000);
  };

  const handleParentFactoryReset = async () => {
    voiceEngine.stop();
    audioEngine.playTransform();
    const fresh = createInitialSave();
    setSave(fresh);
    setPhotos([]);
    setActiveSlot('dress');
    setLevelUpChapter(null);
    setCelebration(null);
    setModal(null);
    showBubble('你好呀！系统已经恢复到全新的开始，我们重新踏上黑豹庄园的星光旅程吧✨');
    showToast('🔄 已一键重置到初始化系统！');
    try {
      await fetch('/api/memories/clear', { method: 'POST' });
    } catch {
      // ignore offline
    }
  };

  const handleParentUpdateProfile = (
    princessName: string,
    newPin: string,
    aiSettings: ParentAISettings,
  ) => {
    setSave((prev) => ({
      ...prev,
      princessName,
      parentPin: newPin,
      aiSettings,
    }));
  };

  const handleSendChat = async (text: string) => {
    audioEngine.playCutePop();
    voiceEngine.stop();
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      sender: 'user',
      text,
      timestamp: Date.now(),
    };
    setSave((prev) => ({
      ...prev,
      chatMessages: [...prev.chatMessages.slice(-40), userMsg],
    }));
    setIsChatThinking(true);

    const activeForm = save.form;
    const equippedSummary =
      activeForm === 'cub'
        ? `小雪豹装扮「${ITEM_BY_ID[save.equipped.cubOutfit]?.name || '软糯原貌'}」，场景「${ITEM_BY_ID[save.equipped.background]?.name || '公主房'}」`
        : `礼服「${ITEM_BY_ID[save.equipped.dress]?.name || '蓝宝石礼服'}」、发型「${ITEM_BY_ID[save.equipped.hair]?.name || '双麻花环辫'}」、场景「${ITEM_BY_ID[save.equipped.background]?.name || '公主房'}」`;

    const doneCount = save.tasks.filter((t) => t.status === 'approved').length;
    const pendingCount = save.tasks.filter((t) => t.status === 'pending').length;
    const tasksSummary = `今日任务共 ${save.tasks.length} 项，已完成领奖 ${doneCount} 项，待爸妈盖章 ${pendingCount} 项，当前雪花星钻 ${save.stars} 颗`;

    const reply = await askTielReply({
      userText: text,
      history: [...save.chatMessages, userMsg],
      existingMemories: save.memories,
      princessName: save.princessName,
      form: activeForm,
      exp: save.exp,
      discoveredHumanTopics: save.discoveredHumanTopics,
      equippedSummary,
      tasksSummary,
      aiSettings: save.aiSettings,
    });

    setIsChatThinking(false);
    audioEngine.playEquip();

    const tielMsg: ChatMessage = {
      id: `t_${Date.now() + 1}`,
      sender: 'tiel',
      text: reply.text,
      mood: reply.mood,
      discoveryTopic: reply.discoveryTopic,
      addedMemories: reply.addedMemories,
      spokenForm: activeForm,
      timestamp: Date.now(),
    };

    setSave((prev) => {
      const isNewDiscovery =
        Boolean(reply.discoveryTopic) && !prev.discoveredHumanTopics.includes(reply.discoveryTopic!);
      const expGain = isNewDiscovery ? 15 : 4;
      const updated = applyExpAndCheckLevelUp(prev, expGain, 0);
      return {
        ...updated,
        affectionPoints: updated.affectionPoints + 5,
        memories: reply.allMemories ?? updated.memories,
        discoveredHumanTopics: isNewDiscovery
          ? [...updated.discoveredHumanTopics, reply.discoveryTopic!]
          : updated.discoveredHumanTopics,
        chatMessages: [...updated.chatMessages.slice(-40), tielMsg],
      };
    });

    const plainSpoken = reply.text.split('\n\n')[0];
    showBubble(plainSpoken.slice(0, 68) + (plainSpoken.length > 68 ? '...' : ''));
    voiceEngine.speak(plainSpoken, activeForm, save.voiceEnabled);
  };

  const handleDeleteMemory = async (id: string) => {
    setSave((prev) => ({
      ...prev,
      memories: prev.memories.filter((m) => m.id !== id),
    }));
    try {
      await fetch('/api/memories/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
    } catch {
      // ignore offline
    }
  };

  const handlePhotoCaptured = (dataUrl: string) => {
    audioEngine.playCamera();
    const entry: SavedPhoto = {
      id: `photo_${Date.now()}`,
      dataUrl,
      title: `${save.princessName} · ${save.form === 'cub' ? '小雪豹' : '小公主'}`,
      form: save.form,
      levelTitle: currentChapter.title,
      createdAt: new Date().toLocaleString('zh-CN'),
    };
    setPhotos((prev) => [entry, ...prev]);
    showToast('📸 高清公主封面卡已保存到「相册」！');
  };

  return (
    <div className="app-root">
      {/* Top Fairytale Navigation Header */}
      <header className="top-nav">
        <div className="brand-block">
          <div className="brand-crest">👑</div>
          <div>
            <h1>黑豹家族的雪豹小千金 · 星光衣橱</h1>
            <button
              type="button"
              className="level-pill-inline"
              onClick={() => setModal('story')}
              title="点击查看 8 章原著剧情成长路线"
            >
              <span className="lvl-tag">Lv.{currentChapter.level}</span>
              <span className="lvl-title">{currentChapter.title}</span>
              <span className="mini-exp-bar">
                <span style={{ width: `${expProgressPct}%` }} />
              </span>
              {unclaimedStoryCount > 0 && <span className="badge-dot">{unclaimedStoryCount}</span>}
            </button>
          </div>
        </div>

        <div className="nav-actions">
          <div className="star-wallet" title="雪花星钻：完成任务即可赚取">
            <span className="wallet-icon">💎</span>
            <strong>{save.stars}</strong>
            <span className="wallet-label">星钻</span>
          </div>

          <button type="button" className="nav-btn highlight" onClick={() => setModal('tasks')}>
            <CheckSquare size={16} />
            <span>任务板</span>
          </button>

          <button type="button" className="nav-btn" onClick={() => setModal('story')}>
            <BookOpen size={16} />
            <span>剧情升级</span>
            {unclaimedStoryCount > 0 && <span className="nav-badge">{unclaimedStoryCount}</span>}
          </button>

          <button type="button" className="nav-btn" onClick={() => setModal('album')}>
            <Images size={16} />
            <span>相册({photos.length})</span>
          </button>

          <button
            type="button"
            className="nav-icon-btn"
            title={save.voiceEnabled ? '关闭蒂尔语音配音' : '开启蒂尔语音配音'}
            onClick={() => {
              if (save.voiceEnabled) voiceEngine.stop();
              setSave((p) => ({ ...p, voiceEnabled: !p.voiceEnabled }));
            }}
          >
            <MessageSquareHeart size={16} className={save.voiceEnabled ? '' : 'muted-icon'} />
          </button>

          <button
            type="button"
            className="nav-icon-btn"
            title={save.bgmEnabled ? '关闭八音盒背景音乐' : '开启八音盒背景音乐'}
            onClick={() => setSave((p) => ({ ...p, bgmEnabled: !p.bgmEnabled }))}
          >
            <Music size={16} className={save.bgmEnabled ? '' : 'muted-icon'} />
          </button>

          <button
            type="button"
            className="nav-icon-btn"
            title={save.sfxEnabled ? '关闭音效' : '开启音效'}
            onClick={() => setSave((p) => ({ ...p, sfxEnabled: !p.sfxEnabled }))}
          >
            {save.sfxEnabled ? <Volume2 size={16} /> : <VolumeX size={16} className="muted-icon" />}
          </button>

          <button type="button" className="nav-btn parent-btn" onClick={() => setModal('parent')}>
            <Lock size={15} />
            <span>家长中心</span>
            {pendingTaskCount > 0 && <span className="nav-badge">{pendingTaskCount}</span>}
          </button>
        </div>
      </header>

      {/* Main Split Stage + Wardrobe */}
      <main className="game-layout">
        <section className="stage-column">
          <CharacterStage
            form={save.form}
            equipped={save.equipped}
            princessName={save.princessName}
            levelTitle={currentChapter.title}
            level={currentChapter.level}
            bubbleText={bubbleText}
            equipPulseKey={equipPulseKey}
            onToggleForm={handleToggleForm}
            onTapCharacter={handleTapCharacter}
            onOpenChat={() => setModal('chat')}
            onPhotoCaptured={handlePhotoCaptured}
          />
        </section>

        <section className="wardrobe-column">
          <WardrobePanel
            form={save.form}
            activeSlot={activeSlot}
            equipped={save.equipped}
            unlockedIds={save.unlockedIds}
            wishlistId={save.wishlistId}
            stars={save.stars}
            onSelectSlot={setActiveSlot}
            onEquipItem={handleEquipItem}
            onBuyItem={handleBuyItem}
            onToggleWishlist={handleToggleWishlist}
            onRandomize={handleRandomize}
            onOpenGacha={() => setModal('gacha')}
            remainingGachaCount={remainingGachaItems.length}
          />
        </section>
      </main>

      {/* Parent Reward Celebration Banner */}
      {celebration && (
        <div className="reward-celebration-banner" onClick={() => setCelebration(null)}>
          <div className="celebration-sparkles">
            <Sparkles size={20} />
          </div>
          <div>
            <strong>
              🎉 爸爸妈妈盖章奖励！💎 +{celebration.stars} 雪花星钻 · ⭐ +{celebration.exp} 成长经验
            </strong>
            <p>「{celebration.taskTitle}」— {celebration.parentNote}</p>
          </div>
        </div>
      )}

      {/* Subtle Feedback Toast */}
      {toastMsg && <div className="floating-toast">{toastMsg}</div>}

      {/* Modals */}
      {modal === 'story' && (
        <StoryModal
          exp={save.exp}
          princessName={save.princessName}
          claimedLevels={save.claimedStoryLevels}
          onClaimReward={handleClaimStoryReward}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'chat' && (
        <ChatDrawer
          princessName={save.princessName}
          form={save.form}
          exp={save.exp}
          messages={save.chatMessages}
          discoveredHumanTopics={save.discoveredHumanTopics}
          memories={save.memories}
          deepseekReady={deepseekReady || Boolean(save.aiSettings.apiKey.trim())}
          voiceEnabled={save.voiceEnabled}
          isSpeaking={isSpeaking}
          isThinking={isChatThinking}
          onToggleVoice={() => setSave((p) => ({ ...p, voiceEnabled: !p.voiceEnabled }))}
          onStopSpeaking={() => voiceEngine.stop()}
          onReplayMessage={(txt, spokenForm) =>
            voiceEngine.speak(txt, spokenForm || save.form, true)
          }
          onDeleteMemory={handleDeleteMemory}
          onSendMessage={handleSendChat}
          onClose={() => setModal(null)}
        />
      )}

      {(modal === 'tasks' || modal === 'parent') && (
        <TaskCenterModal
          save={save}
          initialTab={modal === 'parent' ? 'parent' : 'child'}
          onChildSubmitTask={handleChildSubmitTask}
          onParentApproveTask={handleParentApproveTask}
          onParentRejectTask={handleParentRejectTask}
          onParentAddTask={handleParentAddTask}
          onParentEditTask={handleParentEditTask}
          onParentDeleteTask={handleParentDeleteTask}
          onParentGrantBonus={handleParentGrantBonus}
          onParentUpdateProfile={handleParentUpdateProfile}
          onParentFactoryReset={handleParentFactoryReset}
          onImportBackup={(imported) => {
            setSave(imported);
            showToast('✅ 已恢复存档！');
          }}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'gacha' && (
        <GachaModal
          stars={save.stars}
          cost={GACHA_COST}
          poolItems={remainingGachaItems}
          onDraw={handleGachaDraw}
          onEquipNow={(item) => {
            if (item.slot === 'cubOutfit' && save.form !== 'cub') {
              setSave((p) => ({ ...p, form: 'cub' }));
            } else if (
              ['dress', 'hair', 'headwear', 'expression'].includes(item.slot) &&
              save.form !== 'princess'
            ) {
              setSave((p) => ({ ...p, form: 'princess' }));
            }
            handleEquipItem(item);
          }}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'album' && (
        <AlbumModal
          photos={photos}
          onDeletePhoto={(id) => setPhotos((p) => p.filter((x) => x.id !== id))}
          onClose={() => setModal(null)}
        />
      )}

      {levelUpChapter && (
        <LevelUpCelebrationModal
          chapter={levelUpChapter}
          princessName={save.princessName}
          onClaimAndClose={() => {
            handleClaimStoryReward(levelUpChapter);
            setLevelUpChapter(null);
          }}
        />
      )}
    </div>
  );
}
