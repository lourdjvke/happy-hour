import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  PanInfo,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowDownToLine, ArrowUpFromLine, ChevronDown, RotateCcw, X } from 'lucide-react';
import { CigarettePack } from '../data/packs';
import { SquircleCigarettePack } from './SquircleCigarettePack';
import { tactileAudio } from '../utils/tactileAudio';

interface UnpackBottomSheetProps {
  pack: CigarettePack | null;
  removedIndices: number[];
  onClose: () => void;
  onPullStick: (packId: string, stickIndex: number) => void;
  onRepackOne: (packId: string) => void;
  onRestockPack: (packId: string) => void;
}

export const UnpackBottomSheet: React.FC<UnpackBottomSheetProps> = ({
  pack,
  removedIndices,
  onClose,
  onPullStick,
  onRepackOne,
  onRestockPack,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isUnstacked, setIsUnstacked] = useState(false);
  const [inspectedIndex, setInspectedIndex] = useState<number | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Scroll-driven liquid pull animation inside the 70vh bottom sheet
  const { scrollYProgress } = useScroll({
    container: scrollContainerRef,
  });

  const smoothPull = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 26,
    mass: 0.85,
  });

  // Pack gently settles as the featured stick pulls upward out of the pack on scroll
  const packStageScale = useTransform(smoothPull, [0, 1], [1, 0.91]);
  const packStageY = useTransform(smoothPull, [0, 1], [0, 16]);
  const detailsOpacity = useTransform(smoothPull, [0.06, 0.42], [0.25, 1]);
  const detailsY = useTransform(smoothPull, [0, 0.45], [18, 0]);
  const scrollHintOpacity = useTransform(smoothPull, [0, 0.2], [1, 0]);
  const sheenX = useTransform(smoothPull, [0, 1], ['-35%', '65%']);

  useEffect(() => {
    if (!pack) {
      setIsOpen(false);
      setIsUnstacked(false);
      setInspectedIndex(null);
      return;
    }

    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }

    setIsOpen(false);
    setIsUnstacked(false);
    setInspectedIndex(null);

    const openTimer = window.setTimeout(() => {
      setIsOpen(true);
      tactileAudio.playLidOpen();
    }, 150);

    const unstackTimer = window.setTimeout(() => {
      setIsUnstacked(true);
      tactileAudio.playStickSlide(0);
    }, 340);

    return () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(unstackTimer);
    };
  }, [pack]);

  const handleToggleUnstack = () => {
    if (!pack) return;
    if (isUnstacked) {
      setInspectedIndex(null);
      setIsUnstacked(false);
      tactileAudio.playStickSlide(1);
    } else {
      if (!isOpen) {
        setIsOpen(true);
        tactileAudio.playLidOpen();
      }
      setIsUnstacked(true);
      tactileAudio.playStickSlide(0);
    }
  };

  const handleStickTap = (index: number) => {
    if (!pack) return;
    if (!isOpen) {
      setIsOpen(true);
      setIsUnstacked(true);
      tactileAudio.playLidOpen();
      return;
    }
    if (!isUnstacked) {
      setIsUnstacked(true);
      setInspectedIndex(index);
      tactileAudio.playStickSlide(index);
      return;
    }
    if (inspectedIndex === index) {
      tactileAudio.playStickSlide(index);
      setInspectedIndex(null);
      onPullStick(pack.id, index);
    } else {
      tactileAudio.playTap();
      setInspectedIndex(index);
    }
  };

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.y > 105 || info.velocity.y > 420) {
      tactileAudio.playLidClose();
      onClose();
    }
  };

  const remaining = pack ? pack.stickCount - removedIndices.length : 0;

  return (
    <AnimatePresence>
      {pack && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sheet-brand-title"
        >
          {/* Frosted Liquid Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => {
              tactileAudio.playLidClose();
              onClose();
            }}
            className="absolute inset-0 bg-black/24 backdrop-blur-md"
          />

          {/* Anchored iOS Liquid-Glass Bottom Sheet (Max height 70vh) */}
          <motion.div
            key={pack.id}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{
              type: 'spring',
              stiffness: 330,
              damping: 33,
              mass: 0.92,
            }}
            drag="y"
            dragConstraints={{ top: 0 }}
            dragElastic={{ top: 0.05, bottom: 0.42 }}
            onDragEnd={handleDragEnd}
            className="relative z-10 w-full max-w-lg max-h-[70vh] max-h-[70dvh] flex flex-col rounded-t-[34px] liquid-glass-surface border-t border-white overflow-hidden"
          >
            {/* Dynamic Optical Liquid-Glass Specular Sheen along top rim */}
            <motion.div
              aria-hidden="true"
              style={{ x: sheenX }}
              className="pointer-events-none absolute -top-12 left-0 w-[65%] h-24 rounded-full bg-gradient-to-r from-transparent via-white/80 to-transparent blur-xl opacity-75"
            />

            {/* Grab Handle + Compact Brand Header (Pinned inside sheet top) */}
            <div className="relative z-20 shrink-0">
              <div className="pt-2.5 pb-1 flex justify-center cursor-grab active:cursor-grabbing">
                <div className="w-10 h-1.5 rounded-full bg-black/15" />
              </div>

              <div className="px-6 pt-0.5 pb-2.5 flex items-start justify-between gap-4 border-b border-black/[0.05]">
                <div className="min-w-0">
                  <h2
                    id="sheet-brand-title"
                    className="font-display text-[22px] font-bold tracking-tight text-[#111111] leading-tight truncate"
                  >
                    {pack.brand}
                  </h2>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[12px] text-[#5C5C5C]">
                    <span>{pack.edition}</span>
                    <span aria-hidden="true">·</span>
                    <span>{pack.origin}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular font-medium text-[#111111]">
                      {remaining}/{pack.stickCount} left
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    tactileAudio.playLidClose();
                    onClose();
                  }}
                  aria-label="Close pack sheet"
                  className="min-h-[44px] min-w-[44px] -mr-2 -mt-1 flex items-center justify-center rounded-full text-[#5C5C5C] hover:text-[#111111] hover:bg-black/5 active:scale-95 transition-all cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Body: Scroll drives liquid pull animation & reveals cigarette details */}
            <div
              ref={scrollContainerRef}
              onPointerDownCapture={(e) => e.stopPropagation()}
              className="relative z-10 flex-1 overflow-y-auto overscroll-contain px-6 pt-20 pb-[max(1.75rem,env(safe-area-inset-bottom))]"
            >
              {/* Hero Pack Stage with Scroll-Driven Liquid Pull */}
              <motion.div
                style={{ scale: packStageScale, y: packStageY }}
                className="flex flex-col items-center justify-center"
              >
                <SquircleCigarettePack
                  pack={pack}
                  size="hero"
                  removedIndices={removedIndices}
                  isOpen={isOpen}
                  isUnstacked={isUnstacked}
                  inspectedIndex={inspectedIndex}
                  scrollPull={smoothPull}
                  onStickTap={handleStickTap}
                  onLidTap={handleToggleUnstack}
                />
              </motion.div>

              {/* Liquid Glass Unstack / Repack Action Controls (No Close Lid, No Pull #...) */}
              <div className="mt-5 flex items-center justify-center gap-2.5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94, scaleX: 1.03, scaleY: 0.95 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                  onClick={handleToggleUnstack}
                  disabled={remaining === 0}
                  className="min-h-[44px] px-5 rounded-full text-white text-[13px] font-semibold flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-[0_6px_18px_-4px_rgba(0,0,0,0.22)]"
                  style={{ backgroundColor: pack.palette.accent }}
                >
                  {isUnstacked ? (
                    <>
                      <ArrowDownToLine className="w-4 h-4 shrink-0" />
                      <span>Repack Stack</span>
                    </>
                  ) : (
                    <>
                      <ArrowUpFromLine className="w-4 h-4 shrink-0" />
                      <span>Unstack</span>
                    </>
                  )}
                </motion.button>

                {removedIndices.length > 0 && (
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileTap={{ scale: 0.94 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                    onClick={() => {
                      if (removedIndices.length === 1) {
                        tactileAudio.playStickSlide(0);
                        onRepackOne(pack.id);
                      } else {
                        tactileAudio.playLidOpen();
                        onRestockPack(pack.id);
                      }
                      if (!isOpen) setIsOpen(true);
                      setIsUnstacked(true);
                    }}
                    className="min-h-[44px] px-4 rounded-full liquid-glass-pill text-[#111111] text-[13px] font-medium flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                    <span>{removedIndices.length === 1 ? 'Return 1' : 'Restock All'}</span>
                  </motion.button>
                )}
              </div>

              {/* Liquid Scroll Cue */}
              <motion.div
                style={{ opacity: scrollHintOpacity }}
                className="mt-4 flex flex-col items-center justify-center text-[11.5px] text-[#737373] select-none"
              >
                <span>Scroll to pull &amp; reveal craft details</span>
                <motion.div
                  animate={{ y: [0, 4, 0] }}
                  transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
                  className="mt-0.5"
                >
                  <ChevronDown className="w-4 h-4 opacity-70" />
                </motion.div>
              </motion.div>

              {/* Scroll-Revealed Cigarette / Blunt Details */}
              <motion.section
                style={{ opacity: detailsOpacity, y: detailsY }}
                aria-label="Craft details"
                className="mt-5 pt-4 border-t border-black/[0.07] space-y-3"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-[15px] font-bold text-[#111111]">
                    {pack.isBluntPack ? 'Leaf & Blunt Profile' : 'Blend & Filter Profile'}
                  </h3>
                  <span className="font-mono-tabular text-[11.5px] text-[#666666]">
                    {pack.details.lengthMm} · {pack.details.burnEstimate}
                  </span>
                </div>

                <div className="divide-y divide-black/[0.06] text-[13px]">
                  <div className="py-2.5 flex flex-col gap-0.5">
                    <span className="text-[11px] font-medium text-[#737373]">
                      {pack.isBluntPack ? 'Wrapper Leaf' : 'Filter Architecture'}
                    </span>
                    <span className="text-[#111111] leading-snug">
                      {pack.details.wrapperOrFilter}
                    </span>
                  </div>

                  <div className="py-2.5 flex flex-col gap-0.5">
                    <span className="text-[11px] font-medium text-[#737373]">
                      Leaf Origin
                    </span>
                    <span className="text-[#111111] leading-snug">
                      {pack.details.leafOrigin}
                    </span>
                  </div>

                  <div className="py-2.5 flex flex-col gap-0.5">
                    <span className="text-[11px] font-medium text-[#737373]">
                      Aroma &amp; Taste
                    </span>
                    <span className="text-[#111111] leading-snug">
                      {pack.details.aromaNotes}
                    </span>
                  </div>

                  <div className="py-2.5 flex flex-col gap-0.5">
                    <span className="text-[11px] font-medium text-[#737373]">
                      Draw &amp; Burn
                    </span>
                    <span className="text-[#111111] leading-snug">
                      {pack.details.drawProfile}
                    </span>
                  </div>

                  <div className="py-2.5 flex items-center justify-between text-[12.5px]">
                    <span className="text-[#737373]">Measured Output</span>
                    <span className="font-mono-tabular font-medium text-[#111111]">
                      Tar {pack.tarMg} · Nicotine {pack.nicotineMg}
                    </span>
                  </div>
                </div>
              </motion.section>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
