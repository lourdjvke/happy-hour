import React, { useId, useMemo } from 'react';
import { motion, MotionValue, useMotionValue, useTransform } from 'motion/react';
import { CigarettePack } from '../data/packs';
import { useMaskedCigarette } from '../hooks/useMaskedCigarette';

function buildSquirclePath(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  exponent = 4.25,
  steps = 76
): string {
  const pts: string[] = [];
  for (let i = 0; i < steps; i++) {
    const theta = (i / steps) * Math.PI * 2;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    const x = cx + rx * Math.sign(cosT) * Math.pow(Math.abs(cosT), 2 / exponent);
    const y = cy + ry * Math.sign(sinT) * Math.pow(Math.abs(sinT), 2 / exponent);
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return `${pts.join(' ')} Z`;
}

function buildLidPath(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  exponent = 4.25
): string {
  const pts: string[] = [];
  const startAngle = -0.16;
  const endAngle = Math.PI + 0.16;
  const steps = 44;

  for (let i = 0; i <= steps; i++) {
    const theta = startAngle - (i / steps) * (startAngle + (2 * Math.PI - endAngle));
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    const x = cx + rx * Math.sign(cosT) * Math.pow(Math.abs(cosT), 2 / exponent);
    const y = cy + ry * Math.sign(sinT) * Math.pow(Math.abs(sinT), 2 / exponent);
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(2)},${y.toFixed(2)}`);
  }

  pts.push('C 24,104 42,96 76,96');
  pts.push('L 224,96');
  pts.push('C 258,96 276,104 291,116');
  pts.push('Z');
  return pts.join(' ');
}

export interface SquircleCigarettePackProps {
  pack: CigarettePack;
  remainingCount?: number;
  isOpen?: boolean;
  isUnstacked?: boolean;
  inspectedIndex?: number | null;
  removedIndices?: number[];
  size?: 'grid' | 'hero';
  scrollPull?: MotionValue<number>;
  onStickTap?: (index: number) => void;
  onLidTap?: () => void;
  className?: string;
}

const SQUIRCLE_PATH = buildSquirclePath(150, 154, 144, 148, 4.25, 76);
const LID_PATH = buildLidPath(150, 154, 144, 148, 4.25);

export const SquircleCigarettePack: React.FC<SquircleCigarettePackProps> = ({
  pack,
  remainingCount,
  isOpen = false,
  isUnstacked = false,
  inspectedIndex = null,
  removedIndices,
  size = 'grid',
  scrollPull,
  onStickTap,
  onLidTap,
  className = '',
}) => {
  const rawId = useId();
  const uid = useMemo(() => rawId.replace(/[^a-zA-Z0-9_-]/g, ''), [rawId]);
  const { url: cigUrl } = useMaskedCigarette(pack.cigaretteImage);

  const fallbackPull = useMotionValue(0);
  const activePull = scrollPull ?? fallbackPull;

  // Scroll-driven liquid pull transforms (GPU compositor-only)
  const featuredPullY = useTransform(activePull, [0, 1], [0, -76]);
  const featuredPullScale = useTransform(activePull, [0, 1], [1, 1.15]);
  const featuredPullRotate = useTransform(activePull, [0, 1], [0, -3.5]);
  const sideFanY = useTransform(activePull, [0, 1], [0, -18]);

  const totalSticks = pack.stickCount;
  const effectiveRemaining = remainingCount ?? totalSticks;

  const slots = useMemo(() => {
    if (removedIndices) {
      return Array.from({ length: totalSticks }, (_, idx) => !removedIndices.includes(idx));
    }
    return Array.from({ length: totalSticks }, (_, idx) => idx < effectiveRemaining);
  }, [totalSticks, removedIndices, effectiveRemaining]);

  const isHero = size === 'hero';
  const featuredIndex = useMemo(() => {
    if (inspectedIndex !== null && slots[inspectedIndex]) return inspectedIndex;
    const mid = Math.floor(totalSticks / 2);
    if (slots[mid]) return mid;
    const firstAvailable = slots.findIndex(Boolean);
    return firstAvailable >= 0 ? firstAvailable : mid;
  }, [inspectedIndex, slots, totalSticks]);

  const isBlunt = Boolean(pack.isBluntPack && pack.skinImage);

  return (
    <div
      className={`relative select-none ${
        isHero ? 'w-[228px] h-[234px]' : 'w-full aspect-[300/308]'
      } ${className}`}
      style={{ perspective: 1100 }}
    >
      {/* Compact Ground Contact Shadow (never leaks wide box shadow) */}
      <motion.div
        aria-hidden="true"
        animate={{
          scaleX: isOpen ? 1.02 : 0.94,
          opacity: isOpen ? 0.16 : 0.11,
          y: isOpen ? 6 : 3,
        }}
        transition={{ type: 'spring', stiffness: 220, damping: 24 }}
        className="pointer-events-none absolute inset-x-[20%] -bottom-1 h-4 rounded-full bg-black blur-md"
      />

      {/* LAYER 1 (z-1): Back Recessed Cavity */}
      <svg
        viewBox="0 0 300 308"
        className="absolute inset-0 z-[1] w-full h-full pointer-events-none"
      >
        <defs>
          <clipPath id={`sq1-${uid}`}>
            <path d={SQUIRCLE_PATH} />
          </clipPath>
          <linearGradient id={`cav-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={pack.palette.cavityTop} />
            <stop offset="65%" stopColor={pack.palette.cavityBottom} />
            <stop offset="100%" stopColor="#050403" />
          </linearGradient>
        </defs>

        <g clipPath={`url(#sq1-${uid})`}>
          <rect x="0" y="0" width="300" height="205" fill={`url(#cav-${uid})`} />
          <rect x="6" y="30" width="18" height="160" fill="rgba(0,0,0,0.55)" />
          <rect x="276" y="30" width="18" height="160" fill="rgba(0,0,0,0.55)" />
          <rect x="24" y="55" width="252" height="110" fill="rgba(255,255,255,0.035)" />
        </g>
      </svg>

      {/* LAYER 1.5 (z-5): Opened Lid Inner Underside (flips behind sticks when open) */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{
          y: isOpen ? (isHero ? -52 : -28) : 6,
          scaleY: isOpen ? 0.66 : 0.12,
          opacity: isOpen ? 1 : 0,
        }}
        transition={{
          type: 'spring',
          stiffness: 260,
          damping: 23,
          mass: 0.85,
          delay: isOpen ? 0.04 : 0,
        }}
        style={{ transformOrigin: '50% 34%' }}
        className="pointer-events-none absolute inset-0 z-[5]"
      >
        <svg viewBox="0 0 300 308" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id={`lid-in-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={pack.palette.collarShadow} />
              <stop offset="48%" stopColor={pack.palette.collarFace} />
              <stop offset="100%" stopColor={pack.palette.collarHighlight} />
            </linearGradient>
          </defs>
          <path
            d={LID_PATH}
            fill={`url(#lid-in-${uid})`}
            stroke={pack.palette.primaryMid}
            strokeWidth="3.2"
          />
          <path
            d="M 26,100 C 52,92 84,90 150,90 C 216,90 248,92 274,100 L 264,46 C 242,24 210,16 150,16 C 90,16 58,24 36,46 Z"
            fill="rgba(0,0,0,0.12)"
          />
        </svg>
      </motion.div>

      {/* LAYER 3 & 4 (z-20): Inner U-Shaped Collar & Lower Front Shell (Backwoods Skin OR Classic Chevron) */}
      <svg
        viewBox="0 0 300 308"
        className="absolute inset-0 z-[20] w-full h-full pointer-events-none"
      >
        <defs>
          <clipPath id={`sq3-${uid}`}>
            <path d={SQUIRCLE_PATH} />
          </clipPath>
          <clipPath id={`body3-${uid}`}>
            <path d="M 0,104 C 16,126 32,135 58,136 L 242,136 C 268,135 284,126 300,104 L 300,308 L 0,308 Z" />
          </clipPath>
          <linearGradient id={`col3-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={pack.palette.collarHighlight} />
            <stop offset="28%" stopColor={pack.palette.collarFace} />
            <stop offset="100%" stopColor={pack.palette.collarShadow} />
          </linearGradient>
          <linearGradient id={`pri3-${uid}`} x1="0.15" y1="0" x2="0.85" y2="1">
            <stop offset="0%" stopColor={pack.palette.primaryTop} />
            <stop offset="52%" stopColor={pack.palette.primaryMid} />
            <stop offset="100%" stopColor={pack.palette.primaryBottom} />
          </linearGradient>
          <linearGradient id={`low3-${uid}`} x1="0.1" y1="0" x2="0.9" y2="1">
            <stop offset="0%" stopColor={pack.palette.lowerTop} />
            <stop offset="55%" stopColor={pack.palette.lowerMid} />
            <stop offset="100%" stopColor={pack.palette.lowerBottom} />
          </linearGradient>
          <linearGradient id={`rim3-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.58" />
            <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.1" />
            <stop offset="75%" stopColor="#000000" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.32" />
          </linearGradient>
          <linearGradient id={`botvig-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(0,0,0,0)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.2)" />
          </linearGradient>
          <filter id={`grain3-${uid}`} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.055 0.085"
              numOctaves="4"
              seed="7"
              result="noise"
            />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.95  0 0 0 0 0.92  0 0 0 0 0.88  0 0 0 0.14 0"
              in="noise"
              result="tintedNoise"
            />
            <feComposite in="tintedNoise" in2="SourceGraphic" operator="atop" />
          </filter>
        </defs>

        <g clipPath={`url(#sq3-${uid})`}>
          {/* Inner Cardboard / Cedar Foil U-Collar */}
          <path
            d="M 14,90 C 20,92 32,96 38,108 C 44,119 48,125 60,126 L 240,126 C 252,125 256,119 262,108 C 268,96 280,92 286,90 L 286,155 L 14,155 Z"
            fill={`url(#col3-${uid})`}
          />
          <path
            d="M 14,90 C 20,92 32,96 38,108 C 44,119 48,125 60,126 L 240,126 C 252,125 256,119 262,108 C 268,96 280,92 286,90"
            fill="none"
            stroke={pack.palette.collarHighlight}
            strokeWidth="2.4"
            opacity="0.9"
          />
          <path
            d="M 15,92.5 C 21,94.5 31,98 37,110 C 43,121 48,127.5 60,128.5 L 240,128.5 C 252,127.5 257,121 263,110 C 269,98 279,94.5 285,92.5"
            fill="none"
            stroke={pack.palette.collarShadow}
            strokeWidth="1.2"
            opacity="0.55"
          />

          {/* Cast Shadow of Collar onto Lower Shell */}
          <path
            d="M 12,108 C 22,124 34,132 58,133 L 242,133 C 266,132 278,124 288,108 L 288,144 L 12,144 Z"
            fill="rgba(0,0,0,0.34)"
          />

          {/* Lower Front Shell */}
          <g clipPath={`url(#body3-${uid})`}>
            {isBlunt && pack.skinImage ? (
              <>
                {/* Genuine Backwoods Broadleaf Skin Texture wrapped into squircle body */}
                <image
                  href={pack.skinImage}
                  x="0"
                  y="75"
                  width="300"
                  height="245"
                  preserveAspectRatio="xMidYMid slice"
                />
                {/* Deep warm leaf-pouch shading & subtle honey-gold chevron fold */}
                <rect
                  x="0"
                  y="100"
                  width="300"
                  height="210"
                  fill={`url(#pri3-${uid})`}
                  opacity="0.34"
                />
                <path
                  d="M 0,231 L 150,145.5 L 300,231 L 300,308 L 0,308 Z"
                  fill={`url(#low3-${uid})`}
                  opacity="0.28"
                />
                <path
                  d="M 4,230 L 150,146.5 L 296,230"
                  fill="none"
                  stroke={pack.palette.collarHighlight}
                  strokeWidth="1.4"
                  strokeDasharray="4 4"
                  opacity="0.45"
                />
              </>
            ) : (
              <>
                <rect
                  x="0"
                  y="100"
                  width="300"
                  height="210"
                  fill={`url(#pri3-${uid})`}
                />
                <path
                  d="M 0,231 L 150,145.5 L 300,231 L 300,308 L 0,308 Z"
                  fill={`url(#low3-${uid})`}
                />
                <rect
                  x="0"
                  y="100"
                  width="300"
                  height="210"
                  fill="transparent"
                  filter={`url(#grain3-${uid})`}
                  opacity="0.85"
                />
              </>
            )}
          </g>

          {/* Tactile Corner & Side Tuck Crinkles */}
          <g opacity="0.54" strokeLinecap="round" fill="none">
            <path
              d="M 12,138 Q 28,148 16,162 M 8,176 Q 24,182 12,196 M 10,206 Q 26,214 14,226"
              stroke="rgba(255,255,255,0.26)"
              strokeWidth="1.4"
            />
            <path
              d="M 14,140 Q 29,149 18,164 M 10,178 Q 25,184 14,198"
              stroke="rgba(0,0,0,0.3)"
              strokeWidth="1.2"
            />
            <path
              d="M 288,138 Q 272,148 284,162 M 292,176 Q 276,182 288,196 M 290,206 Q 274,214 286,226"
              stroke="rgba(255,255,255,0.24)"
              strokeWidth="1.4"
            />
            <path
              d="M 286,140 Q 271,149 282,164 M 290,178 Q 275,184 286,198"
              stroke="rgba(0,0,0,0.3)"
              strokeWidth="1.2"
            />
            <path
              d="M 28,256 Q 48,266 64,284 M 22,268 Q 42,278 52,292"
              stroke="rgba(0,0,0,0.16)"
              strokeWidth="1.6"
            />
            <path
              d="M 272,256 Q 252,266 236,284 M 278,268 Q 258,278 248,292"
              stroke="rgba(0,0,0,0.16)"
              strokeWidth="1.6"
            />
            <path
              d="M 30,254 Q 49,264 66,282"
              stroke="rgba(255,255,255,0.4)"
              strokeWidth="1.2"
            />
            <path
              d="M 270,254 Q 251,264 234,282"
              stroke="rgba(255,255,255,0.4)"
              strokeWidth="1.2"
            />
          </g>

          {/* Lower Mouth Lip Specular */}
          <path
            d="M 10,115 C 24,130 38,136.5 60,137 L 240,137 C 262,136.5 276,130 290,115"
            fill="none"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="1.3"
          />

          {/* Bottom Vignette & Outer Rim Bevel */}
          <rect x="0" y="260" width="300" height="48" fill={`url(#botvig-${uid})`} />
          <path
            d={SQUIRCLE_PATH}
            fill="none"
            stroke={`url(#rim3-${uid})`}
            strokeWidth="4.5"
          />
        </g>

        <path d={SQUIRCLE_PATH} fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth="1" />
      </svg>

      {/* LAYER 2 (z-30 — HIGHER Z-INDEX!): Individual Cigarettes / Blunts */}
      {/* Clipped precisely along the U-collar pocket line so sticks NEVER leak from sides or bottom, while rising freely above! */}
      <div
        className="absolute inset-x-[13.6%] top-[25.5%] h-[54%] z-[30] pointer-events-none"
        style={{
          clipPath:
            'polygon(-120% -380%, 220% -380%, 220% 18%, 100% 19.5%, 91% 28.5%, 9% 28.5%, 0% 19.5%, -120% 18%)',
          WebkitClipPath:
            'polygon(-120% -380%, 220% -380%, 220% 18%, 100% 19.5%, 91% 28.5%, 9% 28.5%, 0% 19.5%, -120% 18%)',
        }}
      >
        <div
          className={`relative w-full h-full grid items-start ${
            totalSticks === 5 ? 'grid-cols-5 gap-[3.5%]' : 'grid-cols-7 gap-[1.5%]'
          }`}
        >
          {slots.map((present, idx) => {
            const centerIndex = (totalSticks - 1) / 2;
            const centerOffset = idx - centerIndex;
            const isInspected = inspectedIndex === idx;
            const isFeatured = idx === featuredIndex;

            const baseLift = isHero ? -76 : -36;
            const waveArc = Math.cos((centerOffset / 3) * 1.1) * (isHero ? -14 : -5);

            const targetY = !present
              ? isHero
                ? -160
                : -70
              : isInspected
              ? isHero
                ? -106
                : -48
              : isUnstacked
              ? baseLift + waveArc
              : isOpen
              ? isHero
                ? -12
                : -5
              : 0;

            const targetX = !present
              ? centerOffset * (isHero ? 12 : 5)
              : isInspected
              ? centerOffset * (isHero ? 4 : 1.5)
              : isUnstacked
              ? centerOffset * (isHero ? 6.5 : 2.8)
              : 0;

            const targetRotate = !present
              ? centerOffset * 4
              : isInspected
              ? centerOffset * 1.1
              : isUnstacked
              ? centerOffset * 2.4
              : 0;

            const targetScale = isInspected ? 1.1 : isUnstacked ? 1.02 : 1;

            return (
              <div
                key={idx}
                className="relative h-full flex justify-center items-start"
                style={{
                  zIndex: isInspected ? 45 : isFeatured ? 38 : 30 + (3 - Math.abs(Math.round(centerOffset))),
                }}
              >
                <motion.div
                  style={
                    isHero && scrollPull
                      ? isFeatured
                        ? {
                            y: featuredPullY,
                            scale: featuredPullScale,
                            rotate: featuredPullRotate,
                          }
                        : {
                            y: sideFanY,
                          }
                      : undefined
                  }
                  className="w-full h-full"
                >
                  <motion.button
                    type="button"
                    disabled={!onStickTap || !present}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (present && onStickTap) onStickTap(idx);
                    }}
                    aria-label={`${pack.brand} stick ${idx + 1}`}
                    initial={false}
                    animate={{
                      y: targetY,
                      x: targetX,
                      rotate: targetRotate,
                      scale: targetScale,
                      opacity: present ? 1 : 0,
                    }}
                    whileTap={
                      present && onStickTap ? { scale: targetScale * 0.94 } : undefined
                    }
                    transition={{
                      type: 'spring',
                      stiffness: isInspected ? 300 : 230,
                      damping: isInspected ? 22 : 19,
                      mass: 0.88,
                      delay: isUnstacked && present && !isInspected ? idx * 0.044 : 0,
                    }}
                    className={`relative w-full h-full origin-bottom ${
                      present && onStickTap
                        ? 'pointer-events-auto cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-black/50 rounded-t-full'
                        : 'pointer-events-none'
                    }`}
                  >
                    {cigUrl ? (
                      <img
                        src={cigUrl}
                        alt={`${pack.brand} individual stick`}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className="w-full h-full object-fill rounded-t-[3px] select-none"
                        style={{
                          filter:
                            isUnstacked || isInspected
                              ? 'drop-shadow(0 6px 8px rgba(0,0,0,0.2))'
                              : 'none',
                        }}
                      />
                    ) : (
                      <div className="w-full h-full rounded-t-[4px] overflow-hidden flex flex-col">
                        <div
                          className="h-[34%] w-full"
                          style={{
                            background: `linear-gradient(90deg, rgba(0,0,0,0.22) 0%, ${pack.palette.fallbackTip} 26%, ${pack.palette.fallbackTip} 74%, rgba(0,0,0,0.28) 100%)`,
                          }}
                        />
                        <div
                          className="h-[2%] w-full"
                          style={{ backgroundColor: pack.palette.fallbackBand }}
                        />
                        <div
                          className="flex-1 w-full"
                          style={{
                            background: isBlunt
                              ? `linear-gradient(90deg, #4A2C1D 0%, ${pack.palette.fallbackTip} 45%, #3B2214 100%)`
                              : 'linear-gradient(90deg, #D5D2CC 0%, #F9F8F5 30%, #FFFFFF 55%, #DFDDD7 100%)',
                          }}
                        />
                      </div>
                    )}

                    {/* Subtle Inter-Stick Cylindrical Shading inside pocket only */}
                    {!isUnstacked && !isInspected && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-t-[4px]"
                        style={{
                          background:
                            'linear-gradient(90deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 80%, rgba(0,0,0,0.3) 100%)',
                        }}
                      />
                    )}
                    {!isOpen && !isUnstacked && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-[18%]"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(0,0,0,0.52) 0%, rgba(0,0,0,0.12) 55%, rgba(0,0,0,0) 100%)',
                        }}
                      />
                    )}
                  </motion.button>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>

      {/* LAYER 5 (z-40): Hinged Front Flip-Top Lid */}
      <motion.div
        initial={false}
        animate={{
          y: isOpen ? (isHero ? -50 : -26) : 0,
          rotateX: isOpen ? 82 : 0,
          scaleY: isOpen ? 0.14 : 1,
          opacity: isOpen ? 0 : 1,
        }}
        transition={{
          type: 'spring',
          stiffness: 290,
          damping: 24,
          mass: 0.78,
        }}
        onClick={(e) => {
          if (onLidTap) {
            e.stopPropagation();
            onLidTap();
          }
        }}
        style={{
          transformOrigin: '50% 24%',
          transformStyle: 'preserve-3d',
        }}
        className={`absolute inset-0 z-[40] ${
          onLidTap ? 'cursor-pointer pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <svg viewBox="0 0 300 308" className="w-full h-full overflow-visible">
          <defs>
            <clipPath id={`sq5-${uid}`}>
              <path d={SQUIRCLE_PATH} />
            </clipPath>
            <clipPath id={`lidclip5-${uid}`}>
              <path d={LID_PATH} />
            </clipPath>
            <linearGradient id={`lid5-${uid}`} x1="0.2" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stopColor={pack.palette.primaryLidEdge} stopOpacity="0.35" />
              <stop offset="22%" stopColor={pack.palette.primaryTop} />
              <stop offset="75%" stopColor={pack.palette.primaryMid} />
              <stop offset="100%" stopColor={pack.palette.primaryBottom} />
            </linearGradient>
            <filter id={`grain5-${uid}`} x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.055 0.085"
                numOctaves="4"
                seed="7"
                result="noise"
              />
              <feColorMatrix
                type="matrix"
                values="0 0 0 0 0.95  0 0 0 0 0.92  0 0 0 0 0.88  0 0 0 0.14 0"
                in="noise"
                result="tintedNoise"
              />
              <feComposite in="tintedNoise" in2="SourceGraphic" operator="atop" />
            </filter>
          </defs>

          <g clipPath={`url(#sq5-${uid})`}>
            <g clipPath={`url(#lidclip5-${uid})`}>
              {isBlunt && pack.skinImage ? (
                <>
                  <image
                    href={pack.skinImage}
                    x="0"
                    y="0"
                    width="300"
                    height="150"
                    preserveAspectRatio="xMidYMid slice"
                  />
                  <path d={LID_PATH} fill={`url(#lid5-${uid})`} opacity="0.35" />
                </>
              ) : (
                <>
                  <path d={LID_PATH} fill={`url(#lid5-${uid})`} />
                  <path
                    d={LID_PATH}
                    fill="transparent"
                    filter={`url(#grain5-${uid})`}
                    opacity="0.9"
                  />
                </>
              )}
            </g>

            {/* Top Crown Specular */}
            <path
              d="M 28,36 C 56,14 96,9 150,9 C 204,9 244,14 272,36 C 244,24 202,20 150,20 C 98,20 56,24 28,36 Z"
              fill="rgba(255,255,255,0.26)"
            />

            {/* Lid Corner Pinch Crinkles */}
            <g opacity="0.7" fill="none" strokeLinecap="round">
              <path
                d="M 48,14 L 40,42 M 26,44 L 44,40 M 42,40 L 66,54 M 34,26 L 43,39"
                stroke="rgba(255,255,255,0.34)"
                strokeWidth="1.3"
              />
              <path
                d="M 50,15 L 42,43 M 43,41 L 67,56"
                stroke="rgba(0,0,0,0.24)"
                strokeWidth="1.1"
              />
              <path
                d="M 252,14 L 260,42 M 274,44 L 256,40 M 258,40 L 234,54 M 266,26 L 257,39"
                stroke="rgba(255,255,255,0.32)"
                strokeWidth="1.3"
              />
              <path
                d="M 250,15 L 258,43 M 257,41 L 233,56"
                stroke="rgba(0,0,0,0.24)"
                strokeWidth="1.1"
              />
            </g>

            {/* Curved Lid Lip Catchlight & Undercut */}
            <path
              d="M 9,116 C 24,104 42,96 76,96 L 224,96 C 258,96 276,104 291,116"
              fill="none"
              stroke="rgba(255,255,255,0.42)"
              strokeWidth="1.6"
            />
            <path
              d="M 9,117.5 C 24,105.5 42,97.5 76,97.5 L 224,97.5 C 258,97.5 276,105.5 291,117.5"
              fill="none"
              stroke="rgba(0,0,0,0.36)"
              strokeWidth="1.4"
            />
          </g>
        </svg>
      </motion.div>
    </div>
  );
};
