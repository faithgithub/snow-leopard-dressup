import React, { useEffect, useRef, useState } from 'react';
import { Camera, Sparkles, RefreshCw, MessageCircleHeart } from 'lucide-react';
import { ITEM_BY_ID } from '../data/catalog';
import { CharacterForm, EquippedOutfit } from '../types/game';
import { ExpressionOverlay, HeadwearOverlay, PropOverlay } from './StageOverlays';

interface CharacterStageProps {
  form: CharacterForm;
  equipped: EquippedOutfit;
  princessName: string;
  levelTitle: string;
  level: number;
  bubbleText: string | null;
  equipPulseKey: number;
  onToggleForm: () => void;
  onTapCharacter: () => void;
  onOpenChat: () => void;
  onPhotoCaptured: (dataUrl: string) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  rot: number;
  vrot: number;
  kind: 'snow' | 'star' | 'petal' | 'burst';
  color: string;
  life?: number;
  maxLife?: number;
}

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export const CharacterStage: React.FC<CharacterStageProps> = ({
  form,
  equipped,
  princessName,
  levelTitle,
  level,
  bubbleText,
  equipPulseKey,
  onToggleForm,
  onTapCharacter,
  onOpenChat,
  onPhotoCaptured,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const [isBlinking, setIsBlinking] = useState(false);
  const [isTransforming, setIsTransforming] = useState(false);
  const [isBouncing, setIsBouncing] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const prevFormRef = useRef<CharacterForm>(form);

  const dressItem = ITEM_BY_ID[equipped.dress] ?? ITEM_BY_ID['dress_sapphire'];
  const hairItem = ITEM_BY_ID[equipped.hair] ?? ITEM_BY_ID['hair_braids'];
  const bgItem = ITEM_BY_ID[equipped.background] ?? ITEM_BY_ID['bg_bedroom'];
  const cubItem = ITEM_BY_ID[equipped.cubOutfit] ?? ITEM_BY_ID['cub_tiara'];

  const isDefaultHair = equipped.hair === 'hair_braids';

  // Trigger sparkle burst when equipping any item
  useEffect(() => {
    if (equipPulseKey === 0) return;
    setIsBouncing(true);
    spawnBurst(26, '#ffe58f');
    const t = window.setTimeout(() => setIsBouncing(false), 360);
    return () => clearTimeout(t);
  }, [equipPulseKey]);

  // Trigger magical 600ms radial starlight transformation burst on Princess <-> Cub switch
  useEffect(() => {
    if (prevFormRef.current !== form) {
      prevFormRef.current = form;
      setIsTransforming(true);
      spawnBurst(48, form === 'cub' ? '#a8d8ff' : '#ffd86b');
      const t = window.setTimeout(() => setIsTransforming(false), 620);
      return () => clearTimeout(t);
    }
  }, [form]);

  // Natural gentle auto-blink timer
  useEffect(() => {
    const timer = window.setInterval(() => {
      setIsBlinking(true);
      window.setTimeout(() => setIsBlinking(false), 160);
    }, 4200);
    return () => clearInterval(timer);
  }, []);

  const spawnBurst = (count: number, baseColor: string) => {
    const canvas = canvasRef.current;
    const w = canvas ? canvas.width : 500;
    const h = canvas ? canvas.height : 660;
    const colors = [baseColor, '#ffffff', '#ffd6e7', '#bfe6ff'];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 2.2 + Math.random() * 5.2;
      particlesRef.current.push({
        x: w * 0.5,
        y: h * 0.48,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        size: 6 + Math.random() * 9,
        alpha: 1,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.14,
        kind: 'burst',
        color: colors[i % colors.length],
        life: 0,
        maxLife: 42 + Math.random() * 24,
      });
    }
  };

  // 60fps Aura & Sparkle Particle Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    };
    resize();
    window.addEventListener('resize', resize);

    // Seed ambient particles according to active aura
    const seedAmbient = () => {
      particlesRef.current = particlesRef.current.filter((p) => p.kind === 'burst');
      const aura = equipped.aura;
      if (aura === 'aura_none') return;
      const count = aura === 'aura_aurora' ? 32 : 24;
      for (let i = 0; i < count; i++) {
        particlesRef.current.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * (aura === 'aura_petals' ? 1.4 : 0.7),
          vy: aura === 'aura_stardust' ? -(0.4 + Math.random() * 0.8) : 0.6 + Math.random() * 1.1,
          size: aura === 'aura_petals' ? 8 + Math.random() * 8 : 5 + Math.random() * 8,
          alpha: 0.45 + Math.random() * 0.5,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.04,
          kind: aura === 'aura_petals' ? 'petal' : aura === 'aura_snow' ? 'snow' : 'star',
          color:
            aura === 'aura_petals'
              ? i % 2 === 0
                ? '#ffb5cf'
                : '#ffd9e8'
              : aura === 'aura_stardust'
                ? '#ffe17d'
                : aura === 'aura_aurora'
                  ? i % 2 === 0
                    ? '#a6ecff'
                    : '#d2b8ff'
                  : '#ffffff',
        });
      }
    };
    seedAmbient();

    const drawStar = (x: number, y: number, r: number, color: string, alpha: number, rot: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.lineTo(Math.cos(a + Math.PI / 4) * (r * 0.28), Math.sin(a + Math.PI / 4) * (r * 0.28));
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawSnowflake = (x: number, y: number, r: number, alpha: number, rot: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.2, r * 0.18);
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-r, 0);
        ctx.lineTo(r, 0);
        ctx.stroke();
        ctx.rotate(Math.PI / 3);
      }
      ctx.restore();
    };

    const drawPetal = (x: number, y: number, r: number, color: string, alpha: number, rot: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Soft Aurora glow ring if aura_aurora is equipped
      if (equipped.aura === 'aura_aurora') {
        const t = Date.now() * 0.0012;
        const cx = canvas.width * 0.5;
        const cy = canvas.height * 0.48;
        const rad = canvas.width * 0.42;
        const grad = ctx.createRadialGradient(cx, cy, rad * 0.15, cx, cy, rad);
        grad.addColorStop(0, `rgba(170, 232, 255, ${0.14 + Math.sin(t) * 0.05})`);
        grad.addColorStop(0.55, `rgba(182, 148, 255, ${0.16 + Math.cos(t) * 0.05})`);
        grad.addColorStop(1, 'rgba(182, 148, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      const next: Particle[] = [];
      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;

        if (p.kind === 'burst') {
          p.life = (p.life ?? 0) + 1;
          p.vx *= 0.96;
          p.vy = p.vy * 0.96 + 0.06;
          p.alpha = Math.max(0, 1 - p.life / (p.maxLife ?? 50));
          if (p.life < (p.maxLife ?? 50)) {
            drawStar(p.x, p.y, p.size, p.color, p.alpha, p.rot);
            next.push(p);
          }
          continue;
        }

        if (p.y > canvas.height + 20) {
          p.y = -15;
          p.x = Math.random() * canvas.width;
        } else if (p.y < -20) {
          p.y = canvas.height + 15;
          p.x = Math.random() * canvas.width;
        }
        if (p.x > canvas.width + 20) p.x = -15;
        if (p.x < -20) p.x = canvas.width + 15;

        if (p.kind === 'snow') drawSnowflake(p.x, p.y, p.size, p.alpha, p.rot);
        else if (p.kind === 'petal') drawPetal(p.x, p.y, p.size, p.color, p.alpha, p.rot);
        else drawStar(p.x, p.y, p.size, p.color, p.alpha, p.rot);

        next.push(p);
      }
      particlesRef.current = next;
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [equipped.aura]);

  // High-DPI Fairytale Princess Cover Card Exporter!
  const handleCapturePhoto = async () => {
    if (isCapturing) return;
    setIsCapturing(true);
    try {
      const outW = 900;
      const outH = 1200;
      const off = document.createElement('canvas');
      off.width = outW;
      off.height = outH;
      const ctx = off.getContext('2d');
      if (!ctx) return;

      // 1. Background
      if (bgItem?.imageFull) {
        const bgImg = await loadImg(bgItem.imageFull);
        ctx.drawImage(bgImg, 0, 0, outW, outH);
      } else {
        ctx.fillStyle = '#fdf8ff';
        ctx.fillRect(0, 0, outW, outH);
      }

      // Soft bottom vignette for text legibility
      const grad = ctx.createLinearGradient(0, outH * 0.72, 0, outH);
      grad.addColorStop(0, 'rgba(32, 24, 64, 0)');
      grad.addColorStop(1, 'rgba(32, 24, 64, 0.45)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, outH * 0.72, outW, outH * 0.28);

      // 2. Character layers
      if (form === 'cub') {
        if (cubItem?.imageFull) {
          const cImg = await loadImg(cubItem.imageFull);
          const cw = 640;
          const ch = 640;
          ctx.drawImage(cImg, (outW - cw) / 2, outH - ch - 130, cw, ch);
        }
      } else {
        const charW = 720;
        const charH = 960;
        const cx = (outW - charW) / 2;
        const cy = 120;
        if (isDefaultHair) {
          if (dressItem?.imageFull) {
            const dImg = await loadImg(dressItem.imageFull);
            ctx.drawImage(dImg, cx, cy, charW, charH);
          }
        } else {
          if (hairItem?.imageBack) {
            const hb = await loadImg(hairItem.imageBack);
            ctx.drawImage(hb, cx, cy, charW, charH);
          }
          if (dressItem?.imageBody) {
            const db = await loadImg(dressItem.imageBody);
            ctx.drawImage(db, cx, cy, charW, charH);
          }
          if (hairItem?.imageFront) {
            const hf = await loadImg(hairItem.imageFront);
            ctx.drawImage(hf, cx, cy, charW, charH);
          }
        }
      }

      // 3. Sparkles decoration
      for (let i = 0; i < 24; i++) {
        const sx = 60 + Math.random() * (outW - 120);
        const sy = 60 + Math.random() * (outH - 220);
        const sr = 5 + Math.random() * 8;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 245, 200, 0.85)' : 'rgba(255, 255, 255, 0.9)';
        ctx.beginPath();
        ctx.moveTo(sx, sy - sr);
        ctx.lineTo(sx + sr * 0.3, sy - sr * 0.3);
        ctx.lineTo(sx + sr, sy);
        ctx.lineTo(sx + sr * 0.3, sy + sr * 0.3);
        ctx.lineTo(sx, sy + sr);
        ctx.lineTo(sx - sr * 0.3, sy + sr * 0.3);
        ctx.lineTo(sx - sr, sy);
        ctx.lineTo(sx - sr * 0.3, sy - sr * 0.3);
        ctx.closePath();
        ctx.fill();
      }

      // 4. Ornate golden storybook border
      ctx.strokeStyle = 'rgba(255, 232, 168, 0.92)';
      ctx.lineWidth = 10;
      ctx.strokeRect(24, 24, outW - 48, outH - 48);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 3;
      ctx.strokeRect(38, 38, outW - 76, outH - 76);

      // 5. Nameplate Ribbon at bottom
      ctx.fillStyle = 'rgba(255, 252, 246, 0.92)';
      const boxW = 620;
      const boxH = 112;
      const bx = (outW - boxW) / 2;
      const by = outH - 166;
      ctx.beginPath();
      ctx.roundRect(bx, by, boxW, boxH, 28);
      ctx.fill();
      ctx.strokeStyle = '#dfb55c';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = '#3c3163';
      ctx.font = 'bold 34px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        `👑 ${princessName} · ${form === 'cub' ? '软糯小雪豹' : '雪豹小公主'}`,
        outW / 2,
        by + 48,
      );

      ctx.fillStyle = '#7e6ca6';
      ctx.font = '22px "PingFang SC", "Hiragino Sans GB", sans-serif';
      const today = new Date().toLocaleDateString('zh-CN');
      ctx.fillText(`Lv.${level} ${levelTitle}  ·  ${today}`, outW / 2, by + 88);

      const dataUrl = off.toDataURL('image/jpeg', 0.9);
      onPhotoCaptured(dataUrl);
      spawnBurst(30, '#ffffff');
    } finally {
      setIsCapturing(false);
    }
  };

  return (
    <div className="stage-shell">
      {/* Background Layer */}
      <div
        className="stage-bg"
        style={{
          backgroundImage: bgItem?.imageFull ? `url(${bgItem.imageFull})` : undefined,
        }}
      />
      <div className="stage-vignette" />

      {/* 60fps Particle Aura Layer */}
      <canvas ref={canvasRef} className="stage-particle-canvas" />

      {/* Top Floating Action Pills inside Stage */}
      <div className="stage-top-bar">
        <button
          type="button"
          className={`pill-btn transform-pill ${form === 'cub' ? 'is-cub' : ''}`}
          onClick={onToggleForm}
        >
          <RefreshCw size={16} className={isTransforming ? 'spin-fast' : ''} />
          <span>{form === 'princess' ? '🐾 变身小雪豹' : '👑 变回小公主'}</span>
        </button>

        <div className="stage-right-pills">
          <button type="button" className="pill-btn chat-pill" onClick={onOpenChat}>
            <MessageCircleHeart size={16} />
            <span>和{princessName}聊天</span>
          </button>
          <button
            type="button"
            className="pill-btn photo-pill"
            onClick={handleCapturePhoto}
            disabled={isCapturing}
            title="拍摄高清公主封面卡"
          >
            <Camera size={16} />
            <span>{isCapturing ? '定格中...' : '拍封面卡'}</span>
          </button>
        </div>
      </div>

      {/* Speech Bubble */}
      {bubbleText && (
        <div className="speech-bubble" onClick={onOpenChat}>
          <span className="bubble-badge">
            <Sparkles size={13} /> {princessName}
          </span>
          <p>{bubbleText}</p>
        </div>
      )}

      {/* Character Interactive Doll Area */}
      <div
        className={`character-anchor ${isBouncing ? 'doll-bounce' : ''} ${isTransforming ? 'doll-transform' : ''}`}
        onClick={() => {
          spawnBurst(14, '#ffd6e7');
          onTapCharacter();
        }}
        role="button"
        tabIndex={0}
        aria-label={`点击和${princessName}互动`}
      >
        {form === 'princess' ? (
          <div className="princess-doll-box">
            {isDefaultHair ? (
              <img
                src={dressItem.imageFull}
                alt={dressItem.name}
                className="doll-layer"
                draggable={false}
              />
            ) : (
              <>
                {hairItem.imageBack && (
                  <img
                    src={hairItem.imageBack}
                    alt=""
                    className="doll-layer"
                    draggable={false}
                  />
                )}
                {dressItem.imageBody && (
                  <img
                    src={dressItem.imageBody}
                    alt={dressItem.name}
                    className="doll-layer"
                    draggable={false}
                  />
                )}
                {hairItem.imageFront && (
                  <img
                    src={hairItem.imageFront}
                    alt={hairItem.name}
                    className="doll-layer"
                    draggable={false}
                  />
                )}
              </>
            )}

            <ExpressionOverlay expressionId={equipped.expression} isBlinking={isBlinking} />
            <HeadwearOverlay
              headwearId={equipped.headwear}
              hairId={equipped.hair}
              dressId={equipped.dress}
            />
            <PropOverlay propId={equipped.prop} form="princess" />
          </div>
        ) : (
          <div className="cub-doll-box">
            <img
              src={cubItem.imageFull}
              alt={cubItem.name}
              className="doll-layer cub-float"
              draggable={false}
            />
            <PropOverlay propId={equipped.prop} form="cub" />
          </div>
        )}
      </div>

      {/* Subtle Bottom Hint */}
      <div className="stage-bottom-hint">
        <span>✨ 点击{princessName}可以摸摸头互动 · 当前形态：{form === 'princess' ? '人类小公主' : '糯米团子小雪豹'}</span>
      </div>
    </div>
  );
};
