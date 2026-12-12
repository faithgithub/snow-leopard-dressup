import React from 'react';
import { CheckCircle2, Gift, Lock, Sparkles, X } from 'lucide-react';
import { ITEM_BY_ID } from '../data/catalog';
import { getLevelForExp, getNextChapter, STORY_CHAPTERS } from '../data/story';
import { StoryChapter } from '../types/game';

interface StoryModalProps {
  exp: number;
  princessName: string;
  claimedLevels: number[];
  onClaimReward: (chapter: StoryChapter) => void;
  onClose: () => void;
}

export const StoryModal: React.FC<StoryModalProps> = ({
  exp,
  princessName,
  claimedLevels,
  onClaimReward,
  onClose,
}) => {
  const current = getLevelForExp(exp);
  const next = getNextChapter(current.level);

  const progressPct = next
    ? Math.min(
        100,
        Math.round(((exp - current.expRequired) / Math.max(1, next.expRequired - current.expRequired)) * 100),
      )
    : 100;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>📖 《黑豹家族的雪豹小千金》剧情成长册</h2>
            <p className="modal-sub">
              完成爸爸妈妈的任务或带{princessName}认识人类世界，都能涨成长经验升级解锁漫画新章节与免费礼服！
            </p>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Top Level Banner */}
        <div className="story-hero">
          <div className="story-hero-left">
            <span className="story-lvl-badge">Lv.{current.level}</span>
            <div>
              <h3>{current.title}</h3>
              <p>
                当前雪花成长值：<strong>{exp} EXP</strong>
                {next ? ` · 距离下一章「${next.title}」还差 ${Math.max(0, next.expRequired - exp)} EXP` : ' · 已解锁全部传说章节！🎉'}
              </p>
            </div>
          </div>
          <div className="story-progress-track">
            <div className="story-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        {/* 8 Chapters Timeline */}
        <div className="modal-body story-list">
          {STORY_CHAPTERS.map((ch) => {
            const reached = exp >= ch.expRequired;
            const claimed = claimedLevels.includes(ch.level);
            const rewardItem = ch.rewardItemId ? ITEM_BY_ID[ch.rewardItemId] : null;
            const hasReward = ch.rewardStars > 0 || Boolean(rewardItem);

            return (
              <div
                key={ch.level}
                className={`story-chapter-card ${reached ? 'is-reached' : 'is-locked'} ${
                  current.level === ch.level ? 'is-current' : ''
                }`}
              >
                <div className="chapter-top">
                  <div className="chapter-title-group">
                    <span className="chapter-badge">{ch.badge}</span>
                    <h4>
                      Lv.{ch.level} · {ch.title}
                    </h4>
                  </div>
                  <span className="chapter-exp">需要 {ch.expRequired} EXP</span>
                </div>

                <p className="chapter-summary">{ch.summary}</p>

                {reached ? (
                  <blockquote className="chapter-dialogue">
                    <span className="speaker-tag">{ch.characterSpeaker}：</span>
                    {ch.dialogue}
                  </blockquote>
                ) : (
                  <div className="chapter-locked-hint">
                    <Lock size={14} /> 升级到 Lv.{ch.level} 解锁本章节漫画宠爱剧情与新聊天话题！
                  </div>
                )}

                <div className="chapter-footer">
                  <div className="chapter-rewards">
                    {ch.rewardStars > 0 && <span className="reward-pill">💎 +{ch.rewardStars} 星钻</span>}
                    {rewardItem && (
                      <span className="reward-pill gift">
                        🎁 免费解锁：{rewardItem.previewEmoji} {rewardItem.name}
                      </span>
                    )}
                    {ch.unlocksChatTopic && (
                      <span className="reward-pill chat">💬 解锁话题：{ch.unlocksChatTopic}</span>
                    )}
                  </div>

                  {reached && hasReward && !claimed && (
                    <button
                      type="button"
                      className="claim-btn"
                      onClick={() => onClaimReward(ch)}
                    >
                      <Gift size={15} /> 领取升级大礼
                    </button>
                  )}

                  {reached && (!hasReward || claimed) && (
                    <span className="claimed-tag">
                      <CheckCircle2 size={15} /> {hasReward ? '已领取' : '已达成'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface LevelUpBannerProps {
  chapter: StoryChapter;
  princessName: string;
  onClaimAndClose: () => void;
}

export const LevelUpCelebrationModal: React.FC<LevelUpBannerProps> = ({
  chapter,
  princessName,
  onClaimAndClose,
}) => {
  const rewardItem = chapter.rewardItemId ? ITEM_BY_ID[chapter.rewardItemId] : null;
  return (
    <div className="modal-backdrop">
      <div className="modal-card celebration-card">
        <div className="celebration-crown">👑✨</div>
        <span className="celebration-tag">剧情升级啦！LEVEL UP!</span>
        <h2>
          Lv.{chapter.level} · {chapter.title}
        </h2>
        <p className="celebration-summary">{chapter.summary}</p>
        <blockquote className="chapter-dialogue">
          <span className="speaker-tag">{chapter.characterSpeaker}：</span>
          {chapter.dialogue}
        </blockquote>
        <div className="celebration-rewards">
          {chapter.rewardStars > 0 && <div className="big-reward-chip">💎 +{chapter.rewardStars} 雪花星钻</div>}
          {rewardItem && (
            <div className="big-reward-chip special">
              🎁 免费获得：{rewardItem.previewEmoji} {rewardItem.name}
            </div>
          )}
        </div>
        <button type="button" className="primary-magic-btn" onClick={onClaimAndClose}>
          <Sparkles size={17} /> 收下礼物，继续陪伴{princessName}！
        </button>
      </div>
    </div>
  );
};
