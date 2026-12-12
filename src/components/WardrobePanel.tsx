import React, { useMemo } from 'react';
import { Check, Heart, Lock, Shuffle, Sparkles, Gift } from 'lucide-react';
import { ITEM_BY_ID, SLOT_LABELS, WARDROBE_CATALOG } from '../data/catalog';
import { CharacterForm, EquippedOutfit, WardrobeItem, WardrobeSlot } from '../types/game';

interface WardrobePanelProps {
  form: CharacterForm;
  activeSlot: WardrobeSlot;
  equipped: EquippedOutfit;
  unlockedIds: string[];
  wishlistId: string | null;
  stars: number;
  onSelectSlot: (slot: WardrobeSlot) => void;
  onEquipItem: (item: WardrobeItem) => void;
  onBuyItem: (item: WardrobeItem) => void;
  onToggleWishlist: (itemId: string) => void;
  onRandomize: () => void;
  onOpenGacha: () => void;
  remainingGachaCount: number;
}

const RARITY_BADGE: Record<WardrobeItem['rarity'], { label: string; cls: string }> = {
  classic: { label: '经典', cls: 'rarity-classic' },
  treasured: { label: '珍藏', cls: 'rarity-treasured' },
  legendary: { label: '传说', cls: 'rarity-legendary' },
};

export const WardrobePanel: React.FC<WardrobePanelProps> = ({
  form,
  activeSlot,
  equipped,
  unlockedIds,
  wishlistId,
  stars,
  onSelectSlot,
  onEquipItem,
  onBuyItem,
  onToggleWishlist,
  onRandomize,
  onOpenGacha,
  remainingGachaCount,
}) => {
  const availableSlots = useMemo<WardrobeSlot[]>(() => {
    const all: WardrobeSlot[] =
      form === 'cub'
        ? ['cubOutfit', 'prop', 'aura', 'background']
        : ['dress', 'hair', 'headwear', 'expression', 'prop', 'aura', 'background'];
    return all;
  }, [form]);

  const effectiveSlot = availableSlots.includes(activeSlot) ? activeSlot : availableSlots[0];
  const items = useMemo(
    () => WARDROBE_CATALOG.filter((i) => i.slot === effectiveSlot),
    [effectiveSlot],
  );

  const wishlistItem = wishlistId ? ITEM_BY_ID[wishlistId] : null;
  const isWishlistUnlocked = wishlistItem ? unlockedIds.includes(wishlistItem.id) : false;

  return (
    <aside className="wardrobe-panel">
      {/* Wishlist Banner if child set a goal! */}
      {wishlistItem && !isWishlistUnlocked && (
        <div className="wishlist-banner">
          <div className="wishlist-info">
            <span className="wishlist-tag">⭐ 心愿目标</span>
            <strong>{wishlistItem.name}</strong>
          </div>
          <div className="wishlist-progress-wrap">
            <div className="wishlist-bar">
              <div
                className="wishlist-bar-fill"
                style={{
                  width: `${Math.min(100, Math.round((stars / Math.max(1, wishlistItem.price)) * 100))}%`,
                }}
              />
            </div>
            <span className="wishlist-num">
              💎 {Math.min(stars, wishlistItem.price)} / {wishlistItem.price}
            </span>
          </div>
        </div>
      )}

      {/* Quick Utility Actions */}
      <div className="wardrobe-toolbar">
        <button type="button" className="tool-chip" onClick={onRandomize}>
          <Shuffle size={15} />
          <span>随机灵感</span>
        </button>
        <button type="button" className="tool-chip gacha-chip" onClick={onOpenGacha}>
          <Gift size={15} />
          <span>惊喜礼物盒 {remainingGachaCount > 0 ? `(余${remainingGachaCount})` : '(已集齐)'}</span>
        </button>
      </div>

      {/* Category Tabs */}
      <div className="slot-tabs">
        {availableSlots.map((slot) => {
          const meta = SLOT_LABELS[slot];
          const active = slot === effectiveSlot;
          return (
            <button
              key={slot}
              type="button"
              className={`slot-tab ${active ? 'is-active' : ''}`}
              onClick={() => onSelectSlot(slot)}
            >
              <span className="slot-emoji">{meta.emoji}</span>
              <span className="slot-name">{meta.label}</span>
            </button>
          );
        })}
      </div>

      {/* Item Cards Grid */}
      <div className="wardrobe-grid">
        {items.map((item) => {
          const unlocked = unlockedIds.includes(item.id);
          const isEquipped = equipped[item.slot] === item.id;
          const isWished = wishlistId === item.id;
          const canAfford = stars >= item.price;
          const rarity = RARITY_BADGE[item.rarity];

          return (
            <div
              key={item.id}
              className={`item-card ${isEquipped ? 'is-equipped' : ''} ${!unlocked ? 'is-locked' : ''}`}
              onClick={() => {
                if (unlocked) onEquipItem(item);
              }}
            >
              {/* Thumbnail */}
              <div className="item-thumb" style={{ background: item.previewBg }}>
                {item.imageFull ? (
                  <img
                    src={item.imageFull}
                    alt={item.name}
                    className={item.slot === 'background' ? 'thumb-bg-img' : 'thumb-sprite-img'}
                    loading="lazy"
                  />
                ) : item.imageFront ? (
                  <img src={item.imageFront} alt={item.name} className="thumb-hair-img" loading="lazy" />
                ) : (
                  <span className="thumb-emoji">{item.previewEmoji}</span>
                )}

                <span className={`rarity-pill ${rarity.cls}`}>{rarity.label}</span>

                {isEquipped && (
                  <span className="equipped-badge">
                    <Check size={13} /> 已穿戴
                  </span>
                )}

                {!unlocked && (
                  <button
                    type="button"
                    className={`wish-btn ${isWished ? 'is-wished' : ''}`}
                    title={isWished ? '取消心愿目标' : '设为心愿目标'}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWishlist(item.id);
                    }}
                  >
                    <Heart size={14} fill={isWished ? '#ff5e8e' : 'none'} />
                  </button>
                )}
              </div>

              {/* Meta & Action */}
              <div className="item-meta">
                <div className="item-name">{item.name}</div>
                <p className="item-desc">{item.description}</p>

                {unlocked ? (
                  <button
                    type="button"
                    className={`item-action-btn ${isEquipped ? 'btn-worn' : 'btn-wear'}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onEquipItem(item);
                    }}
                  >
                    {isEquipped ? (
                      <>
                        <Sparkles size={14} /> 正在穿戴
                      </>
                    ) : (
                      '点击换上'
                    )}
                  </button>
                ) : (
                  <div className="locked-actions">
                    {item.storyUnlockLevel && (
                      <div className="story-hint">📖 升至 Lv.{item.storyUnlockLevel} 也可免费领</div>
                    )}
                    <button
                      type="button"
                      className={`item-action-btn ${canAfford ? 'btn-buy' : 'btn-locked'}`}
                      disabled={!canAfford}
                      onClick={(e) => {
                        e.stopPropagation();
                        onBuyItem(item);
                      }}
                    >
                      {canAfford ? `💎 ${item.price} 立即兑换` : <><Lock size={13} /> 需 💎 {item.price}</>}
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
};
