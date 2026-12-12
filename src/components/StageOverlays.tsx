import React from 'react';
import { CharacterForm } from '../types/game';

interface HeadwearProps {
  headwearId: string;
  hairId: string;
  dressId: string;
}

export const HeadwearOverlay: React.FC<HeadwearProps> = ({ headwearId, hairId, dressId }) => {
  if (headwearId === 'head_none') return null;
  // Champagne full sprite already wears a built-in tiny gold tiara when using default braids
  if (headwearId === 'head_gold_tiara' && dressId === 'dress_champagne' && hairId === 'hair_braids') {
    return null;
  }

  const topPercent = hairId === 'hair_updo' ? 0.6 : 4.2;

  return (
    <div
      className="stage-overlay-layer"
      style={{
        position: 'absolute',
        left: '50%',
        top: `${topPercent}%`,
        width: '28%',
        transform: 'translateX(-50%)',
        pointerEvents: 'none',
        filter: 'drop-shadow(0 3px 6px rgba(70, 55, 110, 0.28))',
      }}
    >
      {headwearId === 'head_gold_tiara' && (
        <svg viewBox="0 0 220 110" width="100%" height="auto">
          <defs>
            <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff7cc" />
              <stop offset="45%" stopColor="#f0c35a" />
              <stop offset="100%" stopColor="#b87e1e" />
            </linearGradient>
            <radialGradient id="gemAmber" cx="40%" cy="35%" r="60%">
              <stop offset="0%" stopColor="#fff9db" />
              <stop offset="55%" stopColor="#ffd24d" />
              <stop offset="100%" stopColor="#c47d11" />
            </radialGradient>
          </defs>
          <path
            d="M28,92 C55,78 165,78 192,92 L182,56 C165,68 152,60 146,42 C134,58 122,50 110,20 C98,50 86,58 74,42 C68,60 55,68 38,56 Z"
            fill="url(#goldGrad)"
            stroke="#8f5d14"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M42,88 C75,78 145,78 178,88"
            fill="none"
            stroke="#fff7d6"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <ellipse cx="110" cy="52" rx="9" ry="13" fill="url(#gemAmber)" stroke="#fff3c4" strokeWidth="1.5" />
          <circle cx="110" cy="18" r="6" fill="#fffdf0" stroke="#c8922d" strokeWidth="2" />
          <circle cx="74" cy="40" r="4.5" fill="#fffdf0" stroke="#c8922d" strokeWidth="1.5" />
          <circle cx="146" cy="40" r="4.5" fill="#fffdf0" stroke="#c8922d" strokeWidth="1.5" />
          <circle cx="38" cy="54" r="4" fill="#fffdf0" stroke="#c8922d" strokeWidth="1.5" />
          <circle cx="182" cy="54" r="4" fill="#fffdf0" stroke="#c8922d" strokeWidth="1.5" />
          {[56, 74, 92, 110, 128, 146, 164].map((cx) => (
            <circle key={cx} cx={cx} cy="83" r="3.4" fill="#fffdf7" stroke="#c6912b" strokeWidth="1" />
          ))}
        </svg>
      )}

      {headwearId === 'head_snowflake_crown' && (
        <svg viewBox="0 0 220 115" width="100%" height="auto">
          <defs>
            <linearGradient id="iceGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="50%" stopColor="#bce6ff" />
              <stop offset="100%" stopColor="#77aef2" />
            </linearGradient>
          </defs>
          <path
            d="M32,96 C70,80 150,80 188,96"
            fill="none"
            stroke="url(#iceGrad)"
            strokeWidth="7"
            strokeLinecap="round"
          />
          {/* Center large snowflake */}
          <g transform="translate(110,48)" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round">
            <circle r="11" fill="#9ed8ff" stroke="#5c9ce6" strokeWidth="2" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <g key={deg} transform={`rotate(${deg})`}>
                <line x1="0" y1="-10" x2="0" y2="-32" stroke="#62a4ed" strokeWidth="4.2" />
                <line x1="0" y1="-10" x2="0" y2="-32" stroke="#ffffff" strokeWidth="2" />
                <line x1="0" y1="-22" x2="-7" y2="-28" stroke="#e8f7ff" strokeWidth="2" />
                <line x1="0" y1="-22" x2="7" y2="-28" stroke="#e8f7ff" strokeWidth="2" />
              </g>
            ))}
            <circle r="5" fill="#fff" />
          </g>
          {/* Side crystals */}
          <polygon points="62,84 72,48 82,84" fill="url(#iceGrad)" stroke="#5b96db" strokeWidth="1.8" />
          <polygon points="138,84 148,48 158,84" fill="url(#iceGrad)" stroke="#5b96db" strokeWidth="1.8" />
          <polygon points="44,88 52,65 60,88" fill="url(#iceGrad)" stroke="#5b96db" strokeWidth="1.5" />
          <polygon points="160,88 168,65 176,88" fill="url(#iceGrad)" stroke="#5b96db" strokeWidth="1.5" />
        </svg>
      )}

      {headwearId === 'head_rose_wreath' && (
        <svg viewBox="0 0 220 110" width="100%" height="auto">
          <path
            d="M24,84 Q110,40 196,84"
            fill="none"
            stroke="#6ea87a"
            strokeWidth="7"
            strokeLinecap="round"
          />
          {[
            { x: 42, y: 74, r: 13, c: '#ffb4cc' },
            { x: 74, y: 60, r: 15, c: '#ff8eb3' },
            { x: 110, y: 54, r: 18, c: '#ff7ba7' },
            { x: 146, y: 60, r: 15, c: '#ff8eb3' },
            { x: 178, y: 74, r: 13, c: '#ffb4cc' },
          ].map((f, idx) => (
            <g key={idx} transform={`translate(${f.x}, ${f.y})`}>
              <ellipse cx="-14" cy="4" rx="9" ry="5" fill="#82bd8d" transform="rotate(-25)" />
              <ellipse cx="14" cy="4" rx="9" ry="5" fill="#82bd8d" transform="rotate(25)" />
              <circle r={f.r} fill={f.c} stroke="#c8537b" strokeWidth="1.8" />
              <circle r={f.r * 0.65} fill="#ffd4e3" stroke="#e06f96" strokeWidth="1.2" />
              <circle r={f.r * 0.32} fill="#fff3f7" />
            </g>
          ))}
          {[58, 92, 128, 162].map((cx) => (
            <circle key={cx} cx={cx} cy="64" r="4" fill="#fffdf8" stroke="#e2c89f" strokeWidth="1.2" />
          ))}
        </svg>
      )}

      {headwearId === 'head_star_halo' && (
        <svg viewBox="0 0 220 120" width="100%" height="auto">
          <defs>
            <linearGradient id="moonGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff9d2" />
              <stop offset="50%" stopColor="#ffd666" />
              <stop offset="100%" stopColor="#d99a26" />
            </linearGradient>
          </defs>
          <path
            d="M28,96 Q110,10 192,96"
            fill="none"
            stroke="url(#moonGrad)"
            strokeWidth="3.5"
            strokeDasharray="6 4"
            opacity="0.9"
          />
          <path
            d="M118,16 A24,24 0 1,0 118,64 A18,18 0 1,1 118,16 Z"
            fill="url(#moonGrad)"
            stroke="#a66d14"
            strokeWidth="1.8"
          />
          {[
            { x: 52, y: 64, s: 1 },
            { x: 168, y: 64, s: 1 },
            { x: 80, y: 36, s: 0.75 },
            { x: 146, y: 38, s: 0.8 },
          ].map((st, idx) => (
            <path
              key={idx}
              transform={`translate(${st.x}, ${st.y}) scale(${st.s})`}
              d="M0,-12 L3,-3 L12,0 L3,3 L0,12 L-3,3 L-12,0 L-3,-3 Z"
              fill="#fff9d6"
              stroke="#d99b26"
              strokeWidth="1.3"
            />
          ))}
        </svg>
      )}
    </div>
  );
};

interface ExpressionOverlayProps {
  expressionId: string;
  isBlinking: boolean;
}

export const ExpressionOverlay: React.FC<ExpressionOverlayProps> = ({ expressionId, isBlinking }) => {
  return (
    <svg
      viewBox="0 0 768 1024"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
    >
      {/* Natural Blink Animation */}
      {isBlinking && expressionId !== 'expr_joy' && (
        <g>
          {/* Soft skin-matched eyelid cover + graceful curved silver-lavender closed lashes */}
          <ellipse cx="332" cy="260" rx="34" ry="26" fill="#fff6ef" />
          <path d="M302,262 Q332,276 362,262" fill="none" stroke="#8578a8" strokeWidth="4.2" strokeLinecap="round" />
          <ellipse cx="436" cy="260" rx="34" ry="26" fill="#fff6ef" />
          <path d="M406,262 Q436,276 466,262" fill="none" stroke="#8578a8" strokeWidth="4.2" strokeLinecap="round" />
        </g>
      )}

      {/* Starry Excited Eyes */}
      {!isBlinking && expressionId === 'expr_starry' && (
        <g>
          {[
            { cx: 332, cy: 258 },
            { cx: 436, cy: 258 },
          ].map((e, i) => (
            <g key={i} transform={`translate(${e.cx}, ${e.cy})`}>
              <path
                d="M0,-14 L3.8,-3.8 L14,0 L3.8,3.8 L0,14 L-3.8,3.8 L-14,0 L-3.8,-3.8 Z"
                fill="#fffdf0"
                stroke="#f5b82e"
                strokeWidth="1.2"
              />
              <circle cx="10" cy="-10" r="3.5" fill="#ffffff" />
            </g>
          ))}
          {/* Cute floating sparkles beside cheeks */}
          <path d="M250,235 L254,244 L263,248 L254,252 L250,261 L246,252 L237,248 L246,244 Z" fill="#ffda55" />
          <path d="M518,225 L521,232 L528,235 L521,238 L518,245 L515,238 L508,235 L515,232 Z" fill="#ffda55" />
        </g>
      )}

      {/* Playful Wink */}
      {!isBlinking && expressionId === 'expr_wink' && (
        <g>
          <ellipse cx="437" cy="260" rx="35" ry="27" fill="#fff6ef" />
          <path
            d="M407,264 Q437,244 467,264"
            fill="none"
            stroke="#7d72a6"
            strokeWidth="4.8"
            strokeLinecap="round"
          />
          <path
            d="M463,258 L473,253"
            stroke="#8f83b8"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="M484,234 L487,240 L493,243 L487,246 L484,252 L481,246 L475,243 L481,240 Z" fill="#ffb8d9" />
        </g>
      )}

      {/* Shy Blushing Cheeks */}
      {expressionId === 'expr_shy' && (
        <g>
          <ellipse cx="305" cy="294" rx="28" ry="15" fill="#ff8fa8" opacity="0.42" />
          <ellipse cx="463" cy="294" rx="28" ry="15" fill="#ff8fa8" opacity="0.42" />
          <g stroke="#f06c8c" strokeWidth="2.2" strokeLinecap="round" opacity="0.65">
            <line x1="292" y1="298" x2="298" y2="288" />
            <line x1="302" y1="298" x2="308" y2="288" />
            <line x1="312" y1="298" x2="318" y2="288" />
            <line x1="450" y1="298" x2="456" y2="288" />
            <line x1="460" y1="298" x2="466" y2="288" />
            <line x1="470" y1="298" x2="476" y2="288" />
          </g>
          {/* Floating cute pink heart */}
          <path
            d="M506,214 C506,207 516,204 519,211 C522,204 532,207 532,214 C532,223 519,231 519,231 C519,231 506,223 506,214 Z"
            fill="#ff85ad"
            opacity="0.9"
          />
        </g>
      )}

      {/* Joyful Crescent Eyes Smile */}
      {expressionId === 'expr_joy' && (
        <g>
          <ellipse cx="332" cy="260" rx="35" ry="27" fill="#fff6ef" />
          <path d="M303,266 Q332,240 361,266" fill="none" stroke="#7d72a6" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="436" cy="260" rx="35" ry="27" fill="#fff6ef" />
          <path d="M407,266 Q436,240 465,266" fill="none" stroke="#7d72a6" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="304" cy="292" rx="22" ry="12" fill="#ff9eb5" opacity="0.35" />
          <ellipse cx="464" cy="292" rx="22" ry="12" fill="#ff9eb5" opacity="0.35" />
          {/* Happy open smile */}
          <path d="M370,305 Q384,324 398,305 Z" fill="#f27e8d" stroke="#a6525f" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
};

interface PropOverlayProps {
  propId: string;
  form: CharacterForm;
}

export const PropOverlay: React.FC<PropOverlayProps> = ({ propId, form }) => {
  if (propId === 'prop_none') return null;

  const style: React.CSSProperties =
    form === 'cub'
      ? {
          position: 'absolute',
          right: '6%',
          bottom: '22%',
          width: '26%',
          pointerEvents: 'none',
        }
      : {
          position: 'absolute',
          right: '4%',
          top: '38%',
          width: '26%',
          pointerEvents: 'none',
        };

  return (
    <div className="prop-float" style={style}>
      {propId === 'prop_scepter' && (
        <svg viewBox="0 0 160 260" width="100%" height="auto" style={{ filter: 'drop-shadow(0 6px 12px rgba(90,70,150,0.3))' }}>
          <defs>
            <linearGradient id="rodGold" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#fff3bd" />
              <stop offset="50%" stopColor="#e8b84b" />
              <stop offset="100%" stopColor="#a87216" />
            </linearGradient>
            <radialGradient id="orbBlue" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="40%" stopColor="#8ed3ff" />
              <stop offset="100%" stopColor="#3c6fd9" />
            </radialGradient>
          </defs>
          <rect x="74" y="88" width="12" height="156" rx="6" fill="url(#rodGold)" stroke="#8c5e12" strokeWidth="2" />
          <circle cx="80" cy="242" r="10" fill="url(#rodGold)" stroke="#8c5e12" strokeWidth="2" />
          {/* Decorative wings */}
          <path d="M74,98 C35,90 16,62 28,44 C42,60 58,64 74,76 Z" fill="#fffdf8" stroke="#d8a846" strokeWidth="2.2" />
          <path d="M86,98 C125,90 144,62 132,44 C118,60 102,64 86,76 Z" fill="#fffdf8" stroke="#d8a846" strokeWidth="2.2" />
          {/* Center star jewel */}
          <circle cx="80" cy="58" r="32" fill="none" stroke="url(#rodGold)" strokeWidth="6" />
          <circle cx="80" cy="58" r="22" fill="url(#orbBlue)" stroke="#fff7d6" strokeWidth="2" />
          <path d="M80,34 L85,52 L103,58 L85,64 L80,82 L75,64 L57,58 L75,52 Z" fill="#fffdf0" />
        </svg>
      )}

      {propId === 'prop_rose_basket' && (
        <svg viewBox="0 0 180 180" width="100%" height="auto" style={{ filter: 'drop-shadow(0 6px 10px rgba(150,70,100,0.25))' }}>
          <path d="M40,94 C40,28 140,28 140,94" fill="none" stroke="#c8925a" strokeWidth="8" strokeLinecap="round" />
          <path d="M26,96 L154,96 L138,158 C134,166 46,166 42,158 Z" fill="#e5b887" stroke="#a6723e" strokeWidth="3" />
          <path d="M36,116 L144,116 M40,136 L140,136" stroke="#c28e59" strokeWidth="2.5" />
          {/* Bouquet of pink & cream roses */}
          {[
            { x: 56, y: 88, r: 19, c: '#ff96b8' },
            { x: 90, y: 76, r: 22, c: '#ff7aa6' },
            { x: 124, y: 88, r: 19, c: '#ffb5cd' },
            { x: 74, y: 98, r: 17, c: '#fff0f5' },
            { x: 108, y: 98, r: 17, c: '#ffc4d9' },
          ].map((r, i) => (
            <g key={i} transform={`translate(${r.x}, ${r.y})`}>
              <circle r={r.r} fill={r.c} stroke="#c85a80" strokeWidth="2" />
              <circle r={r.r * 0.55} fill="#ffe5ee" stroke="#e27a9d" strokeWidth="1.2" />
            </g>
          ))}
          {/* Ribbon bow on basket */}
          <path d="M90,118 L68,108 L72,130 Z M90,118 L112,108 L108,130 Z" fill="#ff7ba7" stroke="#c44d75" strokeWidth="2" />
          <circle cx="90" cy="118" r="6" fill="#ffd9e6" stroke="#c44d75" strokeWidth="2" />
        </svg>
      )}

      {propId === 'prop_snow_orb' && (
        <svg viewBox="0 0 180 180" width="100%" height="auto" style={{ filter: 'drop-shadow(0 0 16px rgba(110,185,255,0.6))' }}>
          <defs>
            <radialGradient id="magicOrb" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#bce8ff" stopOpacity="0.78" />
              <stop offset="85%" stopColor="#77a9f2" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#5a72d6" stopOpacity="0.9" />
            </radialGradient>
          </defs>
          <circle cx="90" cy="86" r="62" fill="url(#magicOrb)" stroke="#ffffff" strokeWidth="3.5" />
          {/* Tiny castle silhouette inside */}
          <path d="M62,118 L62,88 L72,74 L82,88 L82,76 L90,62 L98,76 L98,88 L108,74 L118,88 L118,118 Z" fill="#ffffff" opacity="0.85" />
          {/* Sparkles inside */}
          <circle cx="66" cy="58" r="4" fill="#fff" />
          <circle cx="116" cy="64" r="3" fill="#fff9c4" />
          <circle cx="92" cy="46" r="3.5" fill="#fff" />
          <ellipse cx="68" cy="52" rx="18" ry="9" fill="#ffffff" opacity="0.55" transform="rotate(-28 68 52)" />
          {/* Orbiting gold ring */}
          <ellipse cx="90" cy="86" rx="78" ry="22" fill="none" stroke="#ffe28a" strokeWidth="3" transform="rotate(-18 90 86)" opacity="0.9" />
        </svg>
      )}

      {propId === 'prop_plush_panther' && (
        <svg viewBox="0 0 180 190" width="100%" height="auto" style={{ filter: 'drop-shadow(0 6px 10px rgba(35,38,65,0.3))' }}>
          {/* Adorable chibi Black Leopard Duke plushie! */}
          <circle cx="52" cy="48" r="18" fill="#2d324c" stroke="#181b2e" strokeWidth="3" />
          <circle cx="128" cy="48" r="18" fill="#2d324c" stroke="#181b2e" strokeWidth="3" />
          <circle cx="52" cy="48" r="9" fill="#6b5c7d" />
          <circle cx="128" cy="48" r="9" fill="#6b5c7d" />
          {/* Plush body */}
          <ellipse cx="90" cy="136" rx="44" ry="38" fill="#2d324c" stroke="#181b2e" strokeWidth="3" />
          {/* Royal red-and-gold cape */}
          <path d="M52,110 Q90,126 128,110 L142,150 Q90,164 38,150 Z" fill="#c94662" stroke="#8c263d" strokeWidth="2.5" />
          <circle cx="90" cy="116" r="7" fill="#ffd666" stroke="#a67216" strokeWidth="2" />
          {/* Head */}
          <ellipse cx="90" cy="78" rx="48" ry="42" fill="#323856" stroke="#181b2e" strokeWidth="3" />
          {/* Golden-amber fierce-yet-cute eyes */}
          <ellipse cx="70" cy="78" rx="9" ry="11" fill="#ffd24d" />
          <ellipse cx="110" cy="78" rx="9" ry="11" fill="#ffd24d" />
          <circle cx="67" cy="74" r="3.5" fill="#ffffff" />
          <circle cx="107" cy="74" r="3.5" fill="#ffffff" />
          <ellipse cx="56" cy="90" rx="8" ry="5" fill="#ff9eb5" opacity="0.45" />
          <ellipse cx="124" cy="90" rx="8" ry="5" fill="#ff9eb5" opacity="0.45" />
          <path d="M84,92 Q90,98 96,92" fill="none" stroke="#ffccd9" strokeWidth="2.6" strokeLinecap="round" />
          {/* Tiny golden crown */}
          <path d="M74,36 L80,22 L90,30 L100,22 L106,36 Z" fill="#ffd666" stroke="#a67216" strokeWidth="2" />
        </svg>
      )}
    </div>
  );
};
