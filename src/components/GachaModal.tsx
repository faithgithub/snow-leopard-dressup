import React, { useState } from 'react';
import { Gift, Sparkles, X } from 'lucide-react';
import { WardrobeItem } from '../types/game';

interface GachaModalProps {
  stars: number;
  cost: number;
  poolItems: WardrobeItem[];
  onDraw: () => WardrobeItem | null;
  onEquipNow: (item: WardrobeItem) => void;
  onClose: () => void;
}

export const GachaModal: React.FC<GachaModalProps> = ({
  stars,
  cost,
  poolItems,
  onDraw,
  onEquipNow,
  onClose,
}) => {
  const [phase, setPhase] = useState<'idle' | 'shaking' | 'revealed'>('idle');
  const [wonItem, setWonItem] = useState<WardrobeItem | null>(null);

  const canDraw = poolItems.length > 0 && stars >= cost && phase !== 'shaking';

  const handleOpenBox = () => {
    if (!canDraw) return;
    setPhase('shaking');
    setWonItem(null);
    window.setTimeout(() => {
      const reward = onDraw();
      setWonItem(reward);
      setPhase('revealed');
    }, 950);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card gacha-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>🎁 黑豹庄园 · 惊喜星光礼物盒</h2>
            <p className="modal-sub">100% 不重复！每次必得一件你还没拥有的精美发型、头饰、配饰或梦幻场景！</p>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="gacha-stage">
          {phase !== 'revealed' ? (
            <div className={`gift-box-visual ${phase === 'shaking' ? 'is-shaking' : ''}`}>
              <div className="gift-glow" />
              <div className="gift-emoji">🎁</div>
              <p className="gift-hint">
                {phase === 'shaking'
                  ? '✨ 魔法丝带解开中……会是什么惊喜呢？'
                  : poolItems.length === 0
                    ? '🎉 太棒啦！你已经集齐礼物盒里的全部宝藏啦！'
                    : `礼盒内还有 ${poolItems.length} 件未解锁宝藏等待开启！`}
              </p>
            </div>
          ) : wonItem ? (
            <div className="gacha-reveal">
              <span className="reveal-tag">✨ 恭喜获得新宝藏！</span>
              <div className="reveal-thumb" style={{ background: wonItem.previewBg }}>
                {wonItem.imageFull ? (
                  <img src={wonItem.imageFull} alt={wonItem.name} />
                ) : wonItem.imageFront ? (
                  <img src={wonItem.imageFront} alt={wonItem.name} />
                ) : (
                  <span className="reveal-emoji">{wonItem.previewEmoji}</span>
                )}
              </div>
              <h3>{wonItem.name}</h3>
              <p>{wonItem.description}</p>
              <div className="reveal-actions">
                <button
                  type="button"
                  className="primary-magic-btn"
                  onClick={() => {
                    onEquipNow(wonItem);
                    onClose();
                  }}
                >
                  <Sparkles size={16} /> 立即试穿！
                </button>
                <button type="button" className="secondary-btn" onClick={() => setPhase('idle')}>
                  再看礼盒
                </button>
              </div>
            </div>
          ) : null}
        </div>

        {phase !== 'revealed' && (
          <div className="gacha-footer">
            <div className="gacha-balance">
              当前雪花星钻：<strong>💎 {stars}</strong>
            </div>
            <button
              type="button"
              className="primary-magic-btn"
              disabled={!canDraw}
              onClick={handleOpenBox}
            >
              <Gift size={17} />
              {poolItems.length === 0
                ? '已全部集齐'
                : stars < cost
                  ? `需要 💎 ${cost}（还差 ${cost - stars}）`
                  : `💎 ${cost} 开启惊喜礼物盒`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
