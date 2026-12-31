import React from 'react';
import type { MockupType, ProductColor } from '../types';
import { getMascotImageUrl } from '../data/mascots';

interface GoodsMockupProps {
  mockupType: MockupType;
  mascotId: string;
  secondaryMascotIds?: string[];
  color: ProductColor;
  isMotion?: boolean;
  motionGifUrl?: string;
  playMotion?: boolean;
  caption?: string;
  customScale?: number;
  size?: 'sm' | 'md' | 'lg' | 'hero';
  eager?: boolean;
  className?: string;
}

function isDarkHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luma < 125;
}

function shiftHex(hex: string, delta: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const clamp = (v: number) => Math.max(0, Math.min(255, v));
  const r = clamp(parseInt(clean.slice(0, 2), 16) + delta);
  const g = clamp(parseInt(clean.slice(2, 4), 16) + delta);
  const b = clamp(parseInt(clean.slice(4, 6), 16) + delta);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export const GoodsMockup: React.FC<GoodsMockupProps> = ({
  mockupType,
  mascotId,
  secondaryMascotIds,
  color,
  isMotion = false,
  motionGifUrl,
  playMotion = false,
  caption,
  customScale = 1,
  size = 'md',
  eager = false,
  className = '',
}) => {
  const imgWidth = size === 'sm' ? 256 : size === 'lg' || size === 'hero' ? 640 : 512;
  const primarySrc = isMotion && playMotion && motionGifUrl
    ? motionGifUrl
    : getMascotImageUrl(mascotId, imgWidth);

  const dark = isDarkHex(color.hex);
  const shadeDark = shiftHex(color.hex, dark ? -16 : -22);
  const shadeLight = shiftHex(color.hex, dark ? 20 : 12);
  const strokeCol = dark ? 'rgba(255,255,255,0.14)' : 'rgba(26,23,21,0.14)';
  const captionColor = dark ? 'rgba(255,253,249,0.78)' : 'rgba(26,23,21,0.72)';
  const imgLoading = eager ? 'eager' : 'lazy';

  const renderArt = (extraClass = '', srcOverride?: string, altText = '후니 마스코트 아트워크') => (
    <img
      src={srcOverride ?? primarySrc}
      alt={altText}
      loading={imgLoading}
      decoding="async"
      draggable={false}
      style={{ transform: customScale !== 1 ? `scale(${customScale})` : undefined }}
      className={`object-contain select-none pointer-events-none transition-transform duration-300 ${extraClass}`}
    />
  );

  // T-SHIRT
  if (mockupType === 'tshirt') {
    return (
      <div className={`relative w-full h-full flex items-center justify-center goods-mockup-float transition-transform duration-500 ${className}`}>
        <svg viewBox="0 0 240 240" className="w-[88%] h-[88%] drop-shadow-[0_14px_22px_rgba(26,23,21,0.14)]" aria-hidden="true">
          <defs>
            <linearGradient id={`tee-${color.id}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={shadeLight} />
              <stop offset="55%" stopColor={color.hex} />
              <stop offset="100%" stopColor={shadeDark} />
            </linearGradient>
          </defs>
          <path
            d="M84 32 C95 44 145 44 156 32 L188 45 L218 94 L184 114 L173 95 L173 210 C173 214 170 217 166 217 L74 217 C70 217 67 214 67 210 L67 95 L56 114 L22 94 L52 45 Z"
            fill={`url(#tee-${color.id})`}
            stroke={strokeCol}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M84 32 C96 51 144 51 156 32" fill="none" stroke={shadeDark} strokeWidth="5" strokeLinecap="round" opacity="0.6" />
          <path d="M88 34 C99 47 141 47 152 34" fill={shadeDark} opacity="0.32" />
          <line x1="68" y1="205" x2="172" y2="205" stroke={strokeCol} strokeWidth="1" strokeDasharray="3 3" />
          <rect x="111" y="42" width="18" height="6" rx="1.5" fill={dark ? '#FAF7F2' : '#1A1715'} opacity="0.25" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-[4%]">
          <div className="w-[36%] aspect-square flex items-center justify-center">
            {renderArt('w-full h-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.12)]')}
          </div>
          {caption && (
            <span
              className="mt-0.5 font-mono text-[7px] sm:text-[8px] font-bold tracking-[0.14em] uppercase text-center max-w-[44%] truncate"
              style={{ color: captionColor }}
            >
              {caption}
            </span>
          )}
        </div>
      </div>
    );
  }

  // HOODIE
  if (mockupType === 'hoodie') {
    return (
      <div className={`relative w-full h-full flex items-center justify-center goods-mockup-float transition-transform duration-500 ${className}`}>
        <svg viewBox="0 0 240 240" className="w-[90%] h-[90%] drop-shadow-[0_16px_24px_rgba(26,23,21,0.18)]" aria-hidden="true">
          <defs>
            <linearGradient id={`hd-${color.id}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={shadeLight} />
              <stop offset="60%" stopColor={color.hex} />
              <stop offset="100%" stopColor={shadeDark} />
            </linearGradient>
          </defs>
          {/* Hood */}
          <path d="M84 44 C82 18 158 18 156 44 C150 58 90 58 84 44 Z" fill={shadeDark} stroke={strokeCol} strokeWidth="1.5" />
          <path d="M94 42 C96 27 144 27 146 42 C138 50 102 50 94 42 Z" fill={dark ? '#0D0E11' : shadeDark} opacity="0.55" />
          {/* Body & long sleeves */}
          <path
            d="M84 43 L52 54 L26 146 L49 154 L68 97 L68 208 C68 213 72 216 77 216 L163 216 C168 216 172 213 172 208 L172 97 L191 154 L214 146 L188 54 L156 43 C140 58 100 58 84 43 Z"
            fill={`url(#hd-${color.id})`}
            stroke={strokeCol}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Kangaroo Pocket */}
          <path d="M84 166 L156 166 L164 198 L76 198 Z" fill={shadeDark} opacity="0.28" stroke={strokeCol} strokeWidth="1" />
          {/* Ribbing */}
          <rect x="70" y="206" width="100" height="10" rx="3" fill={shadeDark} opacity="0.38" />
          {/* Drawstrings */}
          <path d="M107 52 L105 84" stroke="#2A9D9F" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M133 52 L135 84" stroke="#2A9D9F" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pb-[5%]">
          <div className="w-[33%] aspect-square flex items-center justify-center">
            {renderArt('w-full h-full drop-shadow-[0_2px_5px_rgba(0,0,0,0.16)]')}
          </div>
          {caption && (
            <span
              className="mt-0.5 font-mono text-[6.5px] sm:text-[7.5px] font-bold tracking-[0.14em] uppercase max-w-[40%] truncate"
              style={{ color: captionColor }}
            >
              {caption}
            </span>
          )}
        </div>
      </div>
    );
  }

  // SWEATSHIRT
  if (mockupType === 'sweatshirt') {
    return (
      <div className={`relative w-full h-full flex items-center justify-center goods-mockup-float transition-transform duration-500 ${className}`}>
        <svg viewBox="0 0 240 240" className="w-[90%] h-[90%] drop-shadow-[0_14px_22px_rgba(26,23,21,0.16)]" aria-hidden="true">
          <defs>
            <linearGradient id={`sw-${color.id}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={shadeLight} />
              <stop offset="60%" stopColor={color.hex} />
              <stop offset="100%" stopColor={shadeDark} />
            </linearGradient>
          </defs>
          <path
            d="M86 38 C98 50 142 50 154 38 L188 52 L216 144 L192 152 L173 96 L173 206 C173 211 169 215 164 215 L76 215 C71 215 67 211 67 206 L67 96 L48 152 L24 144 L52 52 Z"
            fill={`url(#sw-${color.id})`}
            stroke={strokeCol}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M86 38 C98 55 142 55 154 38" fill="none" stroke={shadeDark} strokeWidth="6" strokeLinecap="round" opacity="0.55" />
          <path d="M113 52 L120 62 L127 52" fill="none" stroke={strokeCol} strokeWidth="1.3" />
          <rect x="69" y="203" width="102" height="12" rx="3" fill={shadeDark} opacity="0.34" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-[2%]">
          <div className="w-[35%] aspect-square flex items-center justify-center">
            {renderArt('w-full h-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.14)]')}
          </div>
          {caption && (
            <span
              className="mt-1 font-mono text-[7px] sm:text-[8px] font-bold tracking-[0.14em] uppercase max-w-[42%] truncate"
              style={{ color: captionColor }}
            >
              {caption}
            </span>
          )}
        </div>
      </div>
    );
  }

  // CAP
  if (mockupType === 'cap') {
    return (
      <div className={`relative w-full h-full flex items-center justify-center goods-mockup-float transition-transform duration-500 ${className}`}>
        <svg viewBox="0 0 240 200" className="w-[88%] h-[84%] drop-shadow-[0_14px_20px_rgba(26,23,21,0.16)]" aria-hidden="true">
          <defs>
            <linearGradient id={`cap-${color.id}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={shadeLight} />
              <stop offset="55%" stopColor={color.hex} />
              <stop offset="100%" stopColor={shadeDark} />
            </linearGradient>
          </defs>
          {/* Crown */}
          <path d="M46 132 C46 66 82 40 120 40 C158 40 194 66 194 132 Z" fill={`url(#cap-${color.id})`} stroke={strokeCol} strokeWidth="1.5" />
          {/* Top Button */}
          <ellipse cx="120" cy="40" rx="8" ry="4" fill={shadeDark} />
          {/* Panel seams */}
          <path d="M120 42 C96 76 86 105 84 132" fill="none" stroke={strokeCol} strokeWidth="1.1" strokeDasharray="2.5 2.5" />
          <path d="M120 42 C144 76 154 105 156 132" fill="none" stroke={strokeCol} strokeWidth="1.1" strokeDasharray="2.5 2.5" />
          {/* Curved Brim */}
          <path d="M36 132 C68 118 172 118 204 132 C210 144 198 164 120 166 C42 164 30 144 36 132 Z" fill={shadeDark} stroke={strokeCol} strokeWidth="1.5" />
          <path d="M46 136 C82 126 158 126 194 136" fill="none" stroke={strokeCol} strokeWidth="1" strokeDasharray="3 3" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center pb-[12%]">
          <div className="w-[26%] aspect-square rounded-full bg-white/12 p-1 flex items-center justify-center">
            {renderArt('w-full h-full drop-shadow-[0_1px_2px_rgba(0,0,0,0.22)]')}
          </div>
        </div>
      </div>
    );
  }

  // SOCKS
  if (mockupType === 'socks') {
    return (
      <div className={`relative w-full h-full flex items-center justify-center goods-mockup-float transition-transform duration-500 ${className}`}>
        <svg viewBox="0 0 240 240" className="w-[86%] h-[86%] drop-shadow-[0_12px_18px_rgba(26,23,21,0.14)]" aria-hidden="true">
          {/* Back sock */}
          <g transform="translate(26, -4) rotate(7 120 120)">
            <path d="M98 34 L144 34 L144 148 L178 178 C188 188 184 206 168 208 L112 204 C98 202 94 188 96 174 L98 34 Z" fill={shadeDark} stroke={strokeCol} strokeWidth="1.5" />
            <rect x="98" y="48" width="46" height="6" fill="#F25427" opacity="0.85" />
            <rect x="98" y="59" width="46" height="4" fill="#2A9D9F" opacity="0.85" />
          </g>
          {/* Front sock */}
          <g transform="translate(-14, 4) rotate(-5 120 120)">
            <path d="M84 36 L132 36 L132 148 L168 178 C178 188 174 208 156 210 L100 206 C86 204 82 190 84 176 L84 36 Z" fill={color.hex} stroke={strokeCol} strokeWidth="1.6" />
            <rect x="84" y="50" width="48" height="6" fill="#F25427" />
            <rect x="84" y="61" width="48" height="4" fill="#2A9D9F" />
            <path d="M150 170 C166 176 176 192 162 208 L146 208 C152 194 150 180 142 174 Z" fill="#F25427" opacity="0.9" />
          </g>
        </svg>
        <div className="absolute inset-0 flex items-center justify-center pr-[12%] pb-[4%]">
          <div className="w-[21%] aspect-square flex items-center justify-center -rotate-5">
            {renderArt('w-full h-full')}
          </div>
        </div>
      </div>
    );
  }

  // MUG
  if (mockupType === 'mug') {
    return (
      <div className={`relative w-full h-full flex items-center justify-center goods-mockup-float transition-transform duration-500 ${className}`}>
        <svg viewBox="0 0 240 220" className="w-[86%] h-[86%] drop-shadow-[0_16px_22px_rgba(26,23,21,0.16)]" aria-hidden="true">
          <defs>
            <linearGradient id={`mug-${color.id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={shadeDark} />
              <stop offset="22%" stopColor={shadeLight} />
              <stop offset="68%" stopColor={color.hex} />
              <stop offset="100%" stopColor={shadeDark} />
            </linearGradient>
          </defs>
          {/* Handle */}
          <path d="M164 78 C206 78 206 154 164 154" fill="none" stroke={color.hex} strokeWidth="16" strokeLinecap="round" />
          <path d="M164 78 C206 78 206 154 164 154" fill="none" stroke={strokeCol} strokeWidth="1.5" />
          {/* Mug Body */}
          <path d="M52 58 L168 58 L166 172 C166 184 152 192 110 192 C68 192 54 184 54 172 Z" fill={`url(#mug-${color.id})`} stroke={strokeCol} strokeWidth="1.5" />
          {/* Top Rim */}
          <ellipse cx="110" cy="58" rx="58" ry="11" fill={shadeLight} stroke={strokeCol} strokeWidth="1.4" />
          <ellipse cx="110" cy="58" rx="50" ry="7.5" fill={dark ? '#111215' : '#DDD5C7'} />
          {/* Specular highlight */}
          <rect x="66" y="72" width="12" height="106" rx="6" fill="#FFFFFF" opacity={dark ? '0.12' : '0.32'} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pr-[7%] pt-[6%]">
          <div className="w-[34%] aspect-square flex items-center justify-center">
            {renderArt('w-full h-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.12)]')}
          </div>
          {caption && (
            <span className="mt-0.5 font-mono text-[6.5px] font-bold tracking-[0.14em] uppercase" style={{ color: captionColor }}>
              {caption}
            </span>
          )}
        </div>
      </div>
    );
  }

  // TUMBLER / BOTTLE
  if (mockupType === 'tumbler') {
    return (
      <div className={`relative w-full h-full flex items-center justify-center goods-mockup-float transition-transform duration-500 ${className}`}>
        <svg viewBox="0 0 220 240" className="w-[82%] h-[90%] drop-shadow-[0_16px_22px_rgba(26,23,21,0.17)]" aria-hidden="true">
          <defs>
            <linearGradient id={`tmb-${color.id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={shadeDark} />
              <stop offset="28%" stopColor={shadeLight} />
              <stop offset="68%" stopColor={color.hex} />
              <stop offset="100%" stopColor={shadeDark} />
            </linearGradient>
          </defs>
          {/* Cap / Lid */}
          <rect x="86" y="20" width="48" height="22" rx="6" fill="#23262B" />
          <rect x="74" y="40" width="72" height="12" rx="4" fill="#3A3F47" />
          {/* Steel Collar */}
          <rect x="72" y="51" width="76" height="8" rx="2" fill="#D2D7DC" />
          {/* Body */}
          <path d="M70 59 L150 59 L144 206 C144 214 134 218 110 218 C86 218 76 214 76 206 Z" fill={`url(#tmb-${color.id})`} stroke={strokeCol} strokeWidth="1.4" />
          {/* Highlight */}
          <rect x="82" y="68" width="9" height="136" rx="4.5" fill="#FFFFFF" opacity={dark ? '0.16' : '0.35'} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-[10%]">
          <div className="w-[30%] aspect-square flex items-center justify-center">
            {renderArt('w-full h-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.14)]')}
          </div>
          {caption && (
            <span className="mt-1 font-mono text-[6.5px] font-bold tracking-[0.14em] uppercase" style={{ color: captionColor }}>
              {caption}
            </span>
          )}
        </div>
      </div>
    );
  }

  // GLASS CUP
  if (mockupType === 'glass') {
    return (
      <div className={`relative w-full h-full flex items-center justify-center goods-mockup-float transition-transform duration-500 ${className}`}>
        <svg viewBox="0 0 220 230" className="w-[80%] h-[86%] drop-shadow-[0_14px_20px_rgba(26,23,21,0.12)]" aria-hidden="true">
          <defs>
            <linearGradient id="glassGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(220,238,244,0.65)" />
              <stop offset="25%" stopColor="rgba(255,255,255,0.85)" />
              <stop offset="75%" stopColor="rgba(235,245,248,0.45)" />
              <stop offset="100%" stopColor="rgba(195,218,228,0.68)" />
            </linearGradient>
          </defs>
          {/* Latte liquid hint */}
          <path d="M64 116 L156 116 L150 198 C150 205 134 210 110 210 C86 210 70 205 70 198 Z" fill="#F4DFC8" opacity="0.58" />
          {/* Glass body */}
          <path d="M58 46 L162 46 L152 200 C152 208 134 214 110 214 C86 214 68 208 68 200 Z" fill="url(#glassGrad)" stroke="rgba(148,176,188,0.65)" strokeWidth="2" />
          <ellipse cx="110" cy="46" rx="52" ry="9" fill="rgba(255,255,255,0.72)" stroke="rgba(148,176,188,0.65)" strokeWidth="1.5" />
          <rect x="70" y="60" width="9" height="134" rx="4.5" fill="#FFFFFF" opacity="0.65" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-[4%]">
          <div className="w-[34%] aspect-square flex items-center justify-center">
            {renderArt('w-full h-full')}
          </div>
          {caption && (
            <span className="mt-0.5 font-mono text-[6.5px] font-bold tracking-[0.14em] text-[#5C554E] uppercase">
              {caption}
            </span>
          )}
        </div>
      </div>
    );
  }

  // COASTER
  if (mockupType === 'coaster') {
    const secondSrc = secondaryMascotIds?.[0] ? getMascotImageUrl(secondaryMascotIds[0], 320) : undefined;
    return (
      <div className={`relative w-full h-full flex items-center justify-center goods-mockup-float transition-transform duration-500 ${className}`}>
        {secondSrc && (
          <div
            className="absolute w-[52%] aspect-square rounded-full border-[5px] border-[#C69C6D] shadow-md translate-x-[24%] -translate-y-[8%] flex items-center justify-center p-3 opacity-90"
            style={{ backgroundColor: shadeDark }}
          >
            {renderArt('w-[76%] h-[76%]', secondSrc, '보조 코스터 아트워크')}
          </div>
        )}
        <div
          className="relative w-[58%] aspect-square rounded-full border-[6px] border-[#C69C6D] shadow-[0_14px_26px_rgba(26,23,21,0.18)] -translate-x-[10%] translate-y-[4%] flex flex-col items-center justify-center p-3"
          style={{ backgroundColor: color.hex }}
        >
          <div className="w-[72%] aspect-square flex items-center justify-center">
            {renderArt('w-full h-full')}
          </div>
          {caption && (
            <span className="font-mono text-[6.5px] font-bold tracking-[0.12em] uppercase" style={{ color: captionColor }}>
              {caption}
            </span>
          )}
        </div>
      </div>
    );
  }

  // DESK MAT
  if (mockupType === 'deskmat') {
    return (
      <div className={`relative w-full h-full flex items-center justify-center goods-mockup-float transition-transform duration-500 px-3 ${className}`}>
        <div
          className="relative w-[92%] aspect-[2/1] rounded-2xl shadow-[0_16px_26px_rgba(26,23,21,0.18)] border-2 border-dashed overflow-hidden flex items-center justify-between px-4 py-3"
          style={{
            backgroundColor: color.hex,
            borderColor: dark ? 'rgba(255,255,255,0.2)' : 'rgba(26,23,21,0.18)',
          }}
        >
          {/* Decorative grid / keyboard footprint */}
          <div className="flex flex-col justify-between h-full w-[48%] z-10">
            <span className="font-mono text-[7px] font-bold tracking-[0.18em] uppercase opacity-65" style={{ color: dark ? '#FAF7F2' : '#1A1715' }}>
              {caption || 'HUNY.DEV XL'}
            </span>
            <div
              className="w-full h-[46%] rounded-lg border flex flex-col justify-center gap-1 px-2 py-1.5"
              style={{
                borderColor: dark ? 'rgba(255,255,255,0.14)' : 'rgba(26,23,21,0.12)',
                backgroundColor: dark ? 'rgba(255,255,255,0.05)' : 'rgba(26,23,21,0.04)',
              }}
            >
              <div className="flex gap-1">
                {Array.from({ length: 8 }).map((_, i) => (
                  <span key={i} className="h-1.5 flex-1 rounded-[2px]" style={{ backgroundColor: i === 0 ? '#F25427' : dark ? 'rgba(255,255,255,0.22)' : 'rgba(26,23,21,0.18)' }} />
                ))}
              </div>
              <div className="flex gap-1">
                {Array.from({ length: 7 }).map((_, i) => (
                  <span key={i} className="h-1.5 flex-1 rounded-[2px]" style={{ backgroundColor: dark ? 'rgba(255,255,255,0.18)' : 'rgba(26,23,21,0.15)' }} />
                ))}
              </div>
              <div className="flex gap-1">
                <span className="h-1.5 w-3 rounded-[2px]" style={{ backgroundColor: dark ? 'rgba(255,255,255,0.18)' : 'rgba(26,23,21,0.15)' }} />
                <span className="h-1.5 flex-1 rounded-[2px]" style={{ backgroundColor: '#2A9D9F' }} />
                <span className="h-1.5 w-4 rounded-[2px]" style={{ backgroundColor: dark ? 'rgba(255,255,255,0.18)' : 'rgba(26,23,21,0.15)' }} />
              </div>
            </div>
          </div>
          {/* Bird artwork on right side */}
          <div className="w-[46%] h-[92%] flex items-center justify-center z-10">
            {renderArt('w-full h-full drop-shadow-[0_4px_8px_rgba(0,0,0,0.22)]')}
          </div>
        </div>
      </div>
    );
  }

  // PHONE CASE
  if (mockupType === 'phonecase') {
    return (
      <div className={`relative w-full h-full flex items-center justify-center goods-mockup-float transition-transform duration-500 ${className}`}>
        <div
          className="relative w-[46%] aspect-[9/18.2] rounded-[24px] border-[4px] shadow-[0_18px_30px_rgba(26,23,21,0.22)] flex flex-col items-center justify-center overflow-hidden"
          style={{
            backgroundColor: color.hex,
            borderColor: shiftHex(color.hex, dark ? 24 : -26),
          }}
        >
          {/* Camera Module */}
          <div className="absolute top-2.5 left-2.5 w-[38%] aspect-square rounded-xl bg-black/80 border border-white/15 p-1 grid grid-cols-2 gap-1">
            <span className="rounded-full bg-[#1C212A] border border-white/25" />
            <span className="rounded-full bg-[#F5C451]/70 scale-50" />
            <span className="rounded-full bg-[#1C212A] border border-white/25" />
            <span className="rounded-full bg-[#1C212A] border border-white/25" />
          </div>
          {/* MagSafe ring subtle */}
          <div
            className="absolute w-[62%] aspect-square rounded-full border-[3px] opacity-20"
            style={{ borderColor: dark ? '#FFFFFF' : '#1A1715' }}
          />
          <div className="w-[74%] aspect-square mt-7 z-10 flex items-center justify-center">
            {renderArt('w-full h-full drop-shadow-[0_4px_8px_rgba(0,0,0,0.2)]')}
          </div>
          {caption && (
            <span className="mt-1 font-mono text-[6px] font-bold tracking-[0.14em] uppercase z-10" style={{ color: captionColor }}>
              {caption}
            </span>
          )}
        </div>
      </div>
    );
  }

  // LAPTOP SLEEVE / POUCH
  if (mockupType === 'sleeve') {
    return (
      <div className={`relative w-full h-full flex items-center justify-center goods-mockup-float transition-transform duration-500 px-3 ${className}`}>
        <div
          className="relative w-[86%] aspect-[1.42/1] rounded-2xl shadow-[0_16px_26px_rgba(26,23,21,0.18)] border overflow-hidden flex flex-col items-center justify-center p-4"
          style={{
            background: `linear-gradient(145deg, ${shadeLight}, ${color.hex} 58%, ${shadeDark})`,
            borderColor: strokeCol,
          }}
        >
          {/* Quilted lines */}
          <div className="absolute inset-x-0 top-3 border-t border-dashed opacity-25" style={{ borderColor: dark ? '#FFF' : '#1A1715' }} />
          {/* Zipper puller */}
          <div className="absolute top-1.5 right-4 w-5 h-2 rounded-full bg-[#1A1715]/75 border border-white/30" />
          <div className="w-[46%] aspect-square z-10 flex items-center justify-center">
            {renderArt('w-full h-full drop-shadow-[0_4px_8px_rgba(0,0,0,0.18)]')}
          </div>
          <div className="mt-1.5 px-2 py-0.5 rounded bg-black/75 text-white font-mono text-[6.5px] tracking-[0.15em] uppercase z-10">
            {caption || 'HUNY STUDIO'}
          </div>
        </div>
      </div>
    );
  }

  // KEYRING
  if (mockupType === 'keyring') {
    const isSmall = size === 'sm';
    return (
      <div className={`relative w-full h-full flex flex-col items-center justify-center goods-mockup-float transition-transform duration-500 ${className}`}>
        <div className="goods-keyring-swing origin-top w-[72%] h-[88%] flex flex-col items-center justify-center">
          {/* Metal clasp */}
          <div
            className={`rounded-full border-[#4A4E57] shadow-xs bg-gradient-to-b from-[#E5E8EC] to-transparent shrink-0 ${
              isSmall ? 'w-[22%] aspect-square border-[2px]' : 'w-[22%] aspect-square border-[3.5px]'
            }`}
          />
          <div
            className={`-mt-[4%] rounded-full border-[#6A707C] shrink-0 ${
              isSmall ? 'w-[10%] h-[8%] border-[1.5px]' : 'w-[10%] h-[9%] border-[2.5px]'
            }`}
          />
          {/* Acrylic die-cut charm */}
          <div
            className={`relative -mt-[4%] w-[92%] aspect-square flex items-center justify-center shadow-[0_10px_20px_rgba(26,23,21,0.16)] ${
              isSmall ? 'rounded-[30%] p-1 border-[1.5px]' : 'rounded-[30%] p-2.5 border-[3px]'
            }`}
            style={{
              background: `linear-gradient(135deg, rgba(255,255,255,0.92), ${color.hex}44 65%, rgba(255,255,255,0.8))`,
              borderColor: 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(4px)',
            }}
          >
            {/* Epoxy glass gloss */}
            <div className="absolute inset-1 rounded-[24%] bg-gradient-to-br from-white/55 via-transparent to-transparent pointer-events-none" />
            <div className="w-[88%] h-[88%] flex items-center justify-center">
              {renderArt('w-full h-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.14)]')}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ENAMEL PIN / MAGNET
  if (mockupType === 'pin') {
    return (
      <div className={`relative w-full h-full flex items-center justify-center goods-mockup-float transition-transform duration-500 ${className}`}>
        {/* Backing card */}
        <div className="relative w-[56%] aspect-[4/5] rounded-xl bg-[#FAF7F2] border border-[#E0D7C9] shadow-[0_14px_24px_rgba(26,23,21,0.14)] flex flex-col items-center justify-between py-3 px-2">
          <div className="w-6 h-1.5 rounded-full bg-[#E0D7C9]" />
          <div
            className="relative w-[78%] aspect-square rounded-full flex items-center justify-center p-2 shadow-[0_8px_16px_rgba(26,23,21,0.22)] border-[4px]"
            style={{
              backgroundColor: color.hex,
              borderColor: color.id === 'gold' ? '#E4B13A' : '#3E434D',
            }}
          >
            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-white/25 to-white/50 pointer-events-none" />
            {renderArt('w-[88%] h-[88%] relative z-10')}
          </div>
          <span className="font-mono text-[6.5px] font-bold tracking-[0.16em] text-[#5C554E] uppercase">
            HUNY EDITION
          </span>
        </div>
      </div>
    );
  }

  // STICKER PACK
  if (mockupType === 'stickerpack') {
    const extras = secondaryMascotIds?.slice(0, 3) ?? [];
    const isHolo = color.id === 'holo';
    return (
      <div className={`relative w-full h-full flex items-center justify-center goods-mockup-float transition-transform duration-500 ${className}`}>
        <div className={`relative w-[86%] h-[86%] flex items-center justify-center ${isHolo ? 'holo-sheen rounded-2xl' : ''}`}>
          {extras[0] && (
            <div className="absolute top-[8%] left-[8%] w-[42%] aspect-square -rotate-12 rounded-2xl bg-white p-1.5 shadow-[0_6px_14px_rgba(26,23,21,0.14)] border-2 border-white">
              {renderArt('w-full h-full', getMascotImageUrl(extras[0], 320), '스티커 2')}
            </div>
          )}
          {extras[1] && (
            <div className="absolute top-[10%] right-[8%] w-[42%] aspect-square rotate-12 rounded-2xl bg-white p-1.5 shadow-[0_6px_14px_rgba(26,23,21,0.14)] border-2 border-white">
              {renderArt('w-full h-full', getMascotImageUrl(extras[1], 320), '스티커 3')}
            </div>
          )}
          {extras[2] && (
            <div className="absolute bottom-[8%] right-[14%] w-[40%] aspect-square -rotate-6 rounded-2xl bg-white p-1.5 shadow-[0_6px_14px_rgba(26,23,21,0.14)] border-2 border-white">
              {renderArt('w-full h-full', getMascotImageUrl(extras[2], 320), '스티커 4')}
            </div>
          )}
          {/* Main hero sticker */}
          <div
            className="relative z-10 w-[52%] aspect-square rotate-3 rounded-[24px] p-2 shadow-[0_14px_24px_rgba(26,23,21,0.18)] border-[3px] border-white holo-sheen"
            style={{
              background: isHolo
                ? 'linear-gradient(135deg, #FCE7F3, #E0F2FE 50%, #FEF9C3)'
                : '#FFFFFF',
            }}
          >
            {renderArt('w-full h-full')}
          </div>
        </div>
      </div>
    );
  }

  // TOTE BAG
  if (mockupType === 'tote') {
    return (
      <div className={`relative w-full h-full flex items-center justify-center goods-mockup-float transition-transform duration-500 ${className}`}>
        <svg viewBox="0 0 220 240" className="w-[84%] h-[88%] drop-shadow-[0_16px_22px_rgba(26,23,21,0.15)]" aria-hidden="true">
          {/* Handles */}
          <path d="M80 86 L80 42 C80 26 140 26 140 42 L140 86" fill="none" stroke={shadeDark} strokeWidth="9" strokeLinecap="round" />
          <path d="M80 86 L80 42 C80 26 140 26 140 42 L140 86" fill="none" stroke={color.hex} strokeWidth="6" strokeLinecap="round" />
          {/* Bag Body */}
          <path d="M48 82 L172 82 L166 212 C166 217 161 221 155 221 L65 221 C59 221 54 217 54 212 Z" fill={color.hex} stroke={strokeCol} strokeWidth="1.6" />
          <line x1="50" y1="94" x2="170" y2="94" stroke={strokeCol} strokeWidth="1" strokeDasharray="3 3" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-[22%]">
          <div className="w-[34%] aspect-square flex items-center justify-center">
            {renderArt('w-full h-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.12)]')}
          </div>
          {caption && (
            <span className="mt-1 font-mono text-[6.5px] font-bold tracking-[0.14em] uppercase" style={{ color: captionColor }}>
              {caption}
            </span>
          )}
        </div>
      </div>
    );
  }

  // CUSHION / BLANKET
  if (mockupType === 'cushion') {
    return (
      <div className={`relative w-full h-full flex items-center justify-center goods-mockup-float transition-transform duration-500 ${className}`}>
        <div
          className="relative w-[72%] aspect-square rounded-[32px] shadow-[0_18px_28px_rgba(26,23,21,0.18)] border flex flex-col items-center justify-center p-4"
          style={{
            background: `radial-gradient(circle at 32% 28%, ${shadeLight}, ${color.hex} 62%, ${shadeDark})`,
            borderColor: strokeCol,
          }}
        >
          <div className="w-[68%] aspect-square flex items-center justify-center">
            {renderArt('w-full h-full drop-shadow-[0_3px_6px_rgba(0,0,0,0.14)]')}
          </div>
          {caption && (
            <span className="mt-1 font-mono text-[7px] font-bold tracking-[0.16em] uppercase" style={{ color: captionColor }}>
              {caption}
            </span>
          )}
        </div>
      </div>
    );
  }

  // NOTEBOOK / MEMO PAD
  if (mockupType === 'notebook') {
    return (
      <div className={`relative w-full h-full flex items-center justify-center goods-mockup-float transition-transform duration-500 ${className}`}>
        <div
          className="relative w-[58%] aspect-[3/4.1] rounded-r-xl rounded-l-sm shadow-[0_16px_26px_rgba(26,23,21,0.19)] border flex flex-col items-center justify-center p-3 overflow-hidden"
          style={{
            backgroundColor: color.hex,
            borderColor: strokeCol,
          }}
        >
          {/* Spine */}
          <div className="absolute inset-y-0 left-0 w-3" style={{ backgroundColor: shadeDark }} />
          {/* Elastic Band */}
          <div className="absolute inset-y-0 right-3 w-2 bg-[#F25427]/85" />
          <div className="w-[70%] aspect-square ml-1 flex items-center justify-center">
            {renderArt('w-full h-full')}
          </div>
          {caption && (
            <span className="mt-2 ml-1 font-mono text-[6.5px] font-bold tracking-[0.14em] uppercase text-center" style={{ color: captionColor }}>
              {caption}
            </span>
          )}
        </div>
      </div>
    );
  }

  // ACRYLIC STAND / LED MOOD LIGHT / LENTICULAR
  if (mockupType === 'acrylicstand') {
    const isSmall = size === 'sm';
    const glowColor = color.id === 'black' ? 'rgba(242,84,39,0.42)' : color.id === 'teal' ? 'rgba(42,157,159,0.45)' : 'rgba(245,183,39,0.38)';
    return (
      <div className={`relative w-full h-full flex flex-col items-center justify-center goods-mockup-float transition-transform duration-500 ${className}`}>
        <div className="relative w-[78%] h-[88%] flex flex-col items-center justify-center">
          {/* Acrylic Plate */}
          <div
            className={`relative w-[86%] h-[82%] flex flex-col items-center justify-center border-white/85 overflow-hidden ${
              isSmall ? 'rounded-t-[12px] rounded-b-[4px] p-1 border' : 'rounded-t-[24px] rounded-b-lg p-3 border-2'
            }`}
            style={{
              background: isDarkHex(color.hex)
                ? 'linear-gradient(180deg, rgba(255,255,255,0.16), rgba(42,157,159,0.14))'
                : 'linear-gradient(180deg, rgba(255,255,255,0.88), rgba(242,236,226,0.55))',
              boxShadow: isSmall
                ? `0 0 10px ${glowColor}`
                : `0 0 24px ${glowColor}, inset 0 1px 0 rgba(255,255,255,0.8)`,
            }}
          >
            <div className="w-[86%] h-[80%] flex items-center justify-center">
              {renderArt('w-full h-full drop-shadow-[0_3px_8px_rgba(0,0,0,0.18)]')}
            </div>
            {caption && !isSmall && (
              <span className="mt-0.5 font-mono text-[6px] font-bold tracking-[0.14em] uppercase text-[#5C554E] truncate max-w-[92%]">
                {caption}
              </span>
            )}
          </div>
          {/* LED / Wood Base */}
          <div
            className={`w-[76%] h-[13%] -mt-[2%] rounded-full shadow-[0_6px_14px_rgba(26,23,21,0.26)] border border-white/20 flex items-center justify-center shrink-0`}
            style={{ backgroundColor: color.id === 'cream' ? '#C7A17A' : '#1E2128' }}
          >
            <span className="w-[52%] h-[32%] rounded-full opacity-90" style={{ backgroundColor: isMotion ? '#F25427' : '#2A9D9F' }} />
          </div>
        </div>
      </div>
    );
  }

  // POSTER A3
  if (mockupType === 'poster') {
    const extras = secondaryMascotIds?.slice(0, 2) ?? [];
    return (
      <div className={`relative w-full h-full flex items-center justify-center goods-mockup-float transition-transform duration-500 ${className}`}>
        <div
          className="relative w-[64%] aspect-[1/1.36] rounded-md p-2.5 shadow-[0_18px_30px_rgba(26,23,21,0.22)] border-[6px] flex flex-col justify-between"
          style={{
            backgroundColor: color.hex,
            borderColor: dark ? '#343842' : '#1A1715',
          }}
        >
          <div className="flex items-center justify-between border-b pb-1" style={{ borderColor: strokeCol }}>
            <span className="font-mono text-[6px] font-bold tracking-[0.14em]" style={{ color: captionColor }}>HUNY ARCHIVE</span>
            <span className="font-mono text-[6px] font-bold text-[#F25427]">A3 · 01</span>
          </div>
          <div className="grid grid-cols-3 gap-1 my-auto py-2 items-center">
            <div className="aspect-square flex items-center justify-center">
              {renderArt('w-full h-full')}
            </div>
            {extras[0] && (
              <div className="aspect-square flex items-center justify-center">
                {renderArt('w-full h-full', getMascotImageUrl(extras[0], 256), '측면 원형')}
              </div>
            )}
            {extras[1] && (
              <div className="aspect-square flex items-center justify-center">
                {renderArt('w-full h-full', getMascotImageUrl(extras[1], 256), '뒷모습 원형')}
              </div>
            )}
          </div>
          <div className="border-t pt-1 flex items-center justify-between" style={{ borderColor: strokeCol }}>
            <span className="font-mono text-[5.5px] tracking-[0.12em] uppercase truncate" style={{ color: captionColor }}>
              {caption || 'TURNAROUND SHEET'}
            </span>
            <span className="w-2 h-2 rounded-full bg-[#F25427]" />
          </div>
        </div>
      </div>
    );
  }

  // KEYCAP 4-PACK
  if (mockupType === 'keycap') {
    const isSmall = size === 'sm';
    const caps = [mascotId, ...(secondaryMascotIds?.slice(0, 3) ?? [mascotId, mascotId, mascotId])];
    return (
      <div className={`relative w-full h-full flex items-center justify-center goods-mockup-float transition-transform duration-500 ${className}`}>
        <div className={`w-[78%] aspect-square grid grid-cols-2 ${isSmall ? 'gap-1 p-1' : 'gap-2.5 p-2'}`}>
          {caps.slice(0, 4).map((mId, idx) => (
            <div
              key={`${mId}-${idx}`}
              className={`w-full aspect-square border flex items-center justify-center relative ${
                isSmall
                  ? 'rounded-md p-0.5 shadow-[0_2px_0_rgba(26,23,21,0.22)]'
                  : 'rounded-xl p-1.5 shadow-[0_6px_0_rgba(26,23,21,0.22),0_10px_16px_rgba(26,23,21,0.16)]'
              }`}
              style={{
                backgroundColor: idx === 0 && color.id === 'cream' ? '#F25427' : color.hex,
                borderColor: strokeCol,
              }}
            >
              <div className="w-full h-full rounded-lg bg-white/15 flex items-center justify-center p-0.5">
                {renderArt('w-full h-full', getMascotImageUrl(mId, 256), `키캡 ${idx + 1}`)}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // TECH GADGET (Wireless Charger / Webcam Cover / Cable Saver)
  return (
    <div className={`relative w-full h-full flex items-center justify-center goods-mockup-float transition-transform duration-500 ${className}`}>
      <div
        className="relative w-[62%] aspect-square rounded-full p-4 shadow-[0_18px_28px_rgba(26,23,21,0.2)] border-[4px] flex flex-col items-center justify-center"
        style={{
          background: `radial-gradient(circle at 35% 30%, ${shadeLight}, ${color.hex} 65%, ${shadeDark})`,
          borderColor: dark ? '#3F4652' : '#D5CFC5',
        }}
      >
        <div className="absolute inset-2 rounded-full border border-[#2A9D9F]/45 pointer-events-none" />
        <div className="w-[70%] aspect-square flex items-center justify-center">
          {renderArt('w-full h-full drop-shadow-[0_3px_6px_rgba(0,0,0,0.18)]')}
        </div>
        {caption && (
          <span className="mt-0.5 font-mono text-[6px] font-bold tracking-[0.14em] uppercase" style={{ color: captionColor }}>
            {caption}
          </span>
        )}
      </div>
    </div>
  );
};
