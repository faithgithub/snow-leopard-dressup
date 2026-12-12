import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Castle,
  Globe2,
  Heart,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { HUMAN_WORLD_DISCOVERIES, QUICK_CHAT_TOPICS } from '../data/chatEngine';
import { getLevelForExp } from '../data/story';
import { CharacterForm, ChatMessage, TielMemoryEntry } from '../types/game';
import { createMicListener, isSpeechRecognitionSupported } from '../utils/voice';

interface ChatDrawerProps {
  princessName: string;
  form: CharacterForm;
  exp: number;
  messages: ChatMessage[];
  discoveredHumanTopics: string[];
  memories: TielMemoryEntry[];
  deepseekReady: boolean;
  voiceEnabled: boolean;
  isSpeaking: boolean;
  isThinking: boolean;
  onToggleVoice: () => void;
  onStopSpeaking: () => void;
  onReplayMessage: (text: string, spokenForm?: CharacterForm) => void;
  onDeleteMemory: (id: string) => void;
  onSendMessage: (text: string) => void;
  onClose: () => void;
}

const MEMORY_CAT_LABEL: Record<TielMemoryEntry['category'], string> = {
  nickname: '🎀 小名/称呼',
  hobby: '🎨 兴趣爱好',
  friend: '👯‍♀️ 好朋友',
  food: '🍨 喜欢美食',
  school: '🏫 学校日常',
  wish: '⭐ 小小心愿',
  story: '💖 珍贵回忆',
};

export const ChatDrawer: React.FC<ChatDrawerProps> = ({
  princessName,
  form,
  exp,
  messages,
  discoveredHumanTopics,
  memories,
  deepseekReady,
  voiceEnabled,
  isSpeaking,
  isThinking,
  onToggleVoice,
  onStopSpeaking,
  onReplayMessage,
  onDeleteMemory,
  onSendMessage,
  onClose,
}) => {
  const [input, setInput] = useState('');
  const [topicTab, setTopicTab] = useState<'tiel' | 'human' | 'memory' | 'journal'>('tiel');
  const [isListening, setIsListening] = useState(false);
  const [micHint, setMicHint] = useState<string | null>(null);
  const micRef = useRef<{ start: () => void; stop: () => void } | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const currentChapter = getLevelForExp(exp);
  const micSupported = isSpeechRecognitionSupported();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  useEffect(() => {
    return () => {
      micRef.current?.stop();
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isThinking) return;
    setInput('');
    onSendMessage(trimmed);
  };

  const handleToggleMic = () => {
    if (isListening) {
      micRef.current?.stop();
      setIsListening(false);
      return;
    }
    onStopSpeaking();
    setMicHint('🎤 正在认真听你说话，说完会自动发给蒂尔哦...');
    const listener = createMicListener({
      onInterim: (txt) => setInput(txt),
      onFinal: (finalTxt) => {
        setInput('');
        setMicHint(null);
        onSendMessage(finalTxt);
      },
      onError: (errMsg) => {
        setMicHint(errMsg);
        setIsListening(false);
      },
      onEnd: () => {
        setIsListening(false);
        window.setTimeout(() => setMicHint(null), 2500);
      },
    });
    if (!listener) {
      setMicHint('当前浏览器不支持麦克风识别，可以直接打字聊天哦～');
      return;
    }
    micRef.current = listener;
    setIsListening(true);
    try {
      listener.start();
    } catch {
      setIsListening(false);
      setMicHint('麦克风启动失败，请再试一次～');
    }
  };

  const avatarSrc =
    form === 'cub' ? '/assets/cub/tiara.png' : '/assets/dresses/sapphire_full.png?v=2';

  const visibleQuickTopics = QUICK_CHAT_TOPICS.filter((t) => {
    if (t.world !== topicTab) return false;
    return !t.minLevel || currentChapter.level >= t.minLevel;
  });

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="chat-drawer" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="chat-header">
          <div className="chat-profile">
            <div className={`chat-avatar ${isSpeaking ? 'is-speaking' : ''}`}>
              <img src={avatarSrc} alt={princessName} />
            </div>
            <div>
              <h3>
                和{princessName}聊天
                <span className="chat-mode-badge">
                  {deepseekReady ? '✨ DeepSeek 智能语音' : '❄️ 跨世界秘境'}
                </span>
              </h3>
              <p>
                {isSpeaking
                  ? form === 'cub'
                    ? '🔊 软糯小雪豹正在奶呼呼地说话...'
                    : '🔊 小公主正在清甜朗读回复...'
                  : `${form === 'cub' ? '🐾 豹身奶萌童声' : '👑 人身甜美公主音'} · 已记住 ${memories.length} 条你的小秘密`}
              </p>
            </div>
          </div>

          <div className="chat-header-controls">
            <button
              type="button"
              className={`voice-toggle-btn ${voiceEnabled ? 'is-on' : ''}`}
              title={voiceEnabled ? '关闭语音朗读' : '开启语音朗读'}
              onClick={() => {
                if (isSpeaking) onStopSpeaking();
                onToggleVoice();
              }}
            >
              {voiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              <span>{voiceEnabled ? '语音开' : '静音'}</span>
            </button>
            <button type="button" className="icon-close-btn" onClick={onClose}>
              <X size={20} />
            </button>
          </div>
        </div>

        {/* 4 Tabs: Tiel World / Human World / Long-Term Memory / Discovery Journal */}
        <div className="chat-world-tabs four-cols">
          <button
            type="button"
            className={topicTab === 'tiel' ? 'is-active' : ''}
            onClick={() => setTopicTab('tiel')}
          >
            <Castle size={13} /> 她的世界
          </button>
          <button
            type="button"
            className={topicTab === 'human' ? 'is-active' : ''}
            onClick={() => setTopicTab('human')}
          >
            <Globe2 size={13} /> 人类世界
          </button>
          <button
            type="button"
            className={topicTab === 'memory' ? 'is-active' : ''}
            onClick={() => setTopicTab('memory')}
          >
            <Heart size={13} /> 记忆本({memories.length})
          </button>
          <button
            type="button"
            className={topicTab === 'journal' ? 'is-active' : ''}
            onClick={() => setTopicTab('journal')}
          >
            <BookOpen size={13} /> 见闻({discoveredHumanTopics.length}/{HUMAN_WORLD_DISCOVERIES.length})
          </button>
        </div>

        {/* Sub-Panel Content */}
        {topicTab === 'memory' ? (
          <div className="journal-panel memory-panel">
            <p className="journal-tip">
              💖 每次和{princessName}聊天，她都会悄悄记住你的名字、好朋友、喜欢的食物和校园趣事，下次还会主动提起哦！
            </p>
            {memories.length === 0 ? (
              <div className="memory-empty">
                还没有记录小秘密哦～快试试告诉她“我叫XX，最喜欢吃草莓冰淇淋”！
              </div>
            ) : (
              <div className="memory-list">
                {memories.map((m) => (
                  <div key={m.id} className="memory-chip">
                    <div>
                      <span className="mem-cat">{MEMORY_CAT_LABEL[m.category] || '💖 记忆'}</span>
                      <span className="mem-fact">{m.fact}</span>
                      <span className="mem-date">{m.createdAt}</span>
                    </div>
                    <button
                      type="button"
                      className="mem-del-btn"
                      title="忘记这条记忆"
                      onClick={() => onDeleteMemory(m.id)}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : topicTab === 'journal' ? (
          <div className="journal-panel">
            <p className="journal-tip">
              ✨ 带{princessName}认识人类世界的新奇事物，每点亮一条见闻可获得 <strong>+15 成长经验</strong>！
            </p>
            <div className="journal-grid">
              {HUMAN_WORLD_DISCOVERIES.map((d) => {
                const found = discoveredHumanTopics.includes(d.id);
                return (
                  <button
                    key={d.id}
                    type="button"
                    className={`journal-badge ${found ? 'is-found' : ''}`}
                    onClick={() => {
                      setTopicTab('human');
                      onSendMessage(`我来给你讲讲人类世界的「${d.label}」吧！`);
                    }}
                  >
                    <span>{d.emoji}</span>
                    <span>{d.label}</span>
                    {found && <Sparkles size={12} />}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="quick-topic-bar">
            {visibleQuickTopics.map((topic) => (
              <button
                key={topic.id}
                type="button"
                className="quick-topic-chip"
                onClick={() => onSendMessage(topic.prompt)}
                disabled={isThinking}
              >
                {topic.label}
              </button>
            ))}
          </div>
        )}

        {/* Messages Feed */}
        <div className="chat-messages">
          {messages.map((msg) => (
            <div key={msg.id} className={`chat-row ${msg.sender === 'user' ? 'is-user' : 'is-tiel'}`}>
              {msg.sender === 'tiel' && (
                <div className="msg-mini-avatar">
                  <img src={avatarSrc} alt="" />
                </div>
              )}
              <div className="msg-bubble">
                {msg.text.split('\n').map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
                {msg.sender === 'tiel' && (
                  <button
                    type="button"
                    className="replay-voice-btn"
                    title="再听一遍蒂尔的声音"
                    onClick={() => onReplayMessage(msg.text, msg.spokenForm || form)}
                  >
                    <Volume2 size={12} /> 朗读
                  </button>
                )}
              </div>
            </div>
          ))}
          {isThinking && (
            <div className="chat-row is-tiel">
              <div className="msg-mini-avatar">
                <img src={avatarSrc} alt="" />
              </div>
              <div className="msg-bubble typing">
                {form === 'cub' ? '小雪豹正在晃着大尾巴想怎么回答你... 🐾✨' : '蒂尔正在眨着金眼睛认真思考... ✨'}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Mic Status Hint */}
        {micHint && <div className="mic-hint-bar">{micHint}</div>}

        {/* Input Bar with Mic Voice Button */}
        <form className="chat-input-bar" onSubmit={handleSubmit}>
          {micSupported && (
            <button
              type="button"
              className={`chat-mic-btn ${isListening ? 'is-listening' : ''}`}
              title={isListening ? '停止语音输入' : '点击直接用语音和蒂尔说话'}
              onClick={handleToggleMic}
              disabled={isThinking}
            >
              {isListening ? <MicOff size={18} /> : <Mic size={18} />}
            </button>
          )}
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              isListening
                ? '正在聆听你的声音...'
                : `点左边🎤直接说话，或打字和${princessName}聊今天的故事...`
            }
            maxLength={180}
          />
          <button type="submit" className="chat-send-btn" disabled={!input.trim() || isThinking}>
            <Send size={17} />
          </button>
        </form>
      </div>
    </div>
  );
};
