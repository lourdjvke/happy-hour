import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { PackageOpen, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { BlendCategory, CIGARETTE_PACKS, CigarettePack } from './data/packs';
import { PackGridCard } from './components/PackGridCard';
import { UnpackBottomSheet } from './components/UnpackBottomSheet';
import { tactileAudio } from './utils/tactileAudio';

const FILTER_OPTIONS: { id: BlendCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'cigarettes', label: 'Cigarettes' },
  { id: 'blunts', label: 'Backwoods' },
  { id: 'menthol', label: 'Menthol' },
];

declare global {
  interface Window {
    __machHandleAndroidBack?: () => boolean;
    Mach?: {
      isNative?: boolean;
      haptics?: {
        impact?: (style: 'light' | 'medium' | 'heavy') => void;
      };
    };
  }
}

export default function App() {
  const [filter, setFilter] = useState<BlendCategory>('all');
  const [activePackId, setActivePackId] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [removedByPack, setRemovedByPack] = useState<Record<string, number[]>>({});

  // Intercept Android hardware back inside Mach APK when bottom sheet is open
  useEffect(() => {
    window.__machHandleAndroidBack = () => {
      if (activePackId) {
        setActivePackId(null);
        return true;
      }
      return false;
    };
    return () => {
      delete window.__machHandleAndroidBack;
    };
  }, [activePackId]);

  const filteredPacks = useMemo(() => {
    if (filter === 'all') return CIGARETTE_PACKS;
    return CIGARETTE_PACKS.filter((p) => p.category === filter);
  }, [filter]);

  const activePack: CigarettePack | null = useMemo(() => {
    if (!activePackId) return null;
    return CIGARETTE_PACKS.find((p) => p.id === activePackId) ?? null;
  }, [activePackId]);

  const totalSticks = useMemo(
    () => CIGARETTE_PACKS.reduce((acc, p) => acc + p.stickCount, 0),
    []
  );
  const removedTotal = useMemo(
    () => Object.values(removedByPack).reduce((acc, arr) => acc + arr.length, 0),
    [removedByPack]
  );

  const triggerHaptic = (style: 'light' | 'medium' = 'light') => {
    if (window.Mach?.isNative) {
      window.Mach.haptics?.impact?.(style);
    }
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    tactileAudio.enabled = next;
    if (next) tactileAudio.playTap();
    triggerHaptic('light');
  };

  const handlePullStick = (packId: string, stickIndex: number) => {
    triggerHaptic('medium');
    setRemovedByPack((prev) => {
      const current = prev[packId] ?? [];
      if (current.includes(stickIndex)) return prev;
      return {
        ...prev,
        [packId]: [...current, stickIndex],
      };
    });
  };

  const handleRepackOne = (packId: string) => {
    triggerHaptic('light');
    setRemovedByPack((prev) => {
      const current = prev[packId] ?? [];
      if (current.length === 0) return prev;
      return {
        ...prev,
        [packId]: current.slice(0, -1),
      };
    });
  };

  const handleRestockPack = (packId: string) => {
    triggerHaptic('light');
    setRemovedByPack((prev) => {
      if (!prev[packId]?.length) return prev;
      const copy = { ...prev };
      delete copy[packId];
      return copy;
    });
  };

  const handleResetAll = () => {
    tactileAudio.playLidClose();
    triggerHaptic('medium');
    setRemovedByPack({});
  };

  const handleRandomUnpack = () => {
    const pool = filteredPacks.length > 0 ? filteredPacks : CIGARETTE_PACKS;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    tactileAudio.playLidOpen();
    triggerHaptic('medium');
    setActivePackId(picked.id);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh bg-white text-[#111111] flex flex-col">
        {/* Main Pure White Canvas scales softly back like iOS UIPresentationController */}
        <motion.div
          animate={{
            scale: activePack ? 0.945 : 1,
            borderRadius: activePack ? 28 : 0,
            opacity: activePack ? 0.9 : 1,
          }}
          transition={{ type: 'spring', stiffness: 320, damping: 32 }}
          className="flex-1 flex flex-col origin-top bg-white"
        >
          {/* Compact Sticky Mobile Top Bar */}
          <header className="sticky top-0 z-30 bg-white/88 backdrop-blur-xl border-b border-black/[0.06]">
            <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
              <span className="font-display text-[20px] font-bold tracking-tight text-[#111111] whitespace-nowrap shrink-0">
                Happy hour
              </span>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleToggleSound}
                  aria-label={soundEnabled ? 'Mute tactile sound' : 'Enable tactile sound'}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#5C5C5C] hover:text-[#111111] hover:bg-black/[0.04] active:scale-95 transition-all cursor-pointer"
                >
                  {soundEnabled ? (
                    <Volume2 className="w-[18px] h-[18px]" />
                  ) : (
                    <VolumeX className="w-[18px] h-[18px]" />
                  )}
                </button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.93, scaleX: 1.03 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  onClick={handleRandomUnpack}
                  className="min-h-[40px] px-3.5 rounded-full bg-[#111111] text-white text-[12.5px] font-semibold hover:bg-[#262626] transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer"
                >
                  <PackageOpen className="w-3.5 h-3.5" />
                  <span>Unpack</span>
                </motion.button>
              </div>
            </div>
          </header>

          {/* Main Mobile Showcase Container */}
          <main className="flex-1 w-full max-w-2xl mx-auto px-4 pt-4 pb-24 bg-white">
            {/* Smooth Backgroundless Disclaimer directly on pure white canvas */}
            <motion.p
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 0.68, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="text-center text-[12px] tracking-[0.01em] text-[#404040] mb-4 select-none"
            >
              Excessive smoking causes lungs cancer
            </motion.p>

            {/* Liquid Glass Segmented Filter Bar */}
            <div
              role="tablist"
              aria-label="Filter blends"
              className="flex items-center gap-1 p-1 rounded-2xl bg-black/[0.04] overflow-x-auto no-scrollbar mb-6"
            >
              {FILTER_OPTIONS.map((opt) => {
                const active = filter === opt.id;
                return (
                  <button
                    key={opt.id}
                    role="tab"
                    aria-selected={active}
                    type="button"
                    onClick={() => {
                      tactileAudio.playTap();
                      triggerHaptic('light');
                      setFilter(opt.id);
                    }}
                    className={`relative flex-1 min-h-[40px] px-3 rounded-xl text-[12.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active ? 'text-[#111111]' : 'text-[#666666] hover:text-[#111111]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="activeLiquidTab"
                        transition={{
                          type: 'spring',
                          stiffness: 380,
                          damping: 28,
                          mass: 0.8,
                        }}
                        className="absolute inset-0 rounded-xl liquid-glass-pill"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Animated Grid of Cigarettes & Backwoods Leaf Packs */}
            <motion.div
              layout
              className="grid grid-cols-2 sm:grid-cols-3 gap-x-3.5 gap-y-6"
            >
              <AnimatePresence mode="popLayout">
                {filteredPacks.map((pack, index) => (
                  <PackGridCard
                    key={pack.id}
                    pack={pack}
                    index={index}
                    removedIndices={removedByPack[pack.id] ?? []}
                    onSelect={(selected) => {
                      triggerHaptic('light');
                      setActivePackId(selected.id);
                    }}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          </main>

          {/* Bottom Thumb-Zone Summary Bar */}
          <footer className="fixed bottom-0 inset-x-0 z-20 bg-white/90 backdrop-blur-xl border-t border-black/[0.06] pb-[env(safe-area-inset-bottom)]">
            <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-[12px] text-[#666666] truncate">
                <span>{filteredPacks.length} packs</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular text-[#111111] font-medium">
                  {totalSticks - removedTotal}/{totalSticks} sticks
                </span>
              </div>

              {removedTotal > 0 ? (
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="min-h-[40px] px-3.5 rounded-xl bg-black/[0.05] hover:bg-black/[0.09] active:scale-95 text-[12.5px] font-medium text-[#111111] flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Repack All</span>
                </button>
              ) : (
                <span className="text-[12px] text-[#737373] whitespace-nowrap shrink-0">
                  Tap a pack to open
                </span>
              )}
            </div>
          </footer>
        </motion.div>

        {/* Anchored 70vh Liquid-Glass Bottom Sheet */}
        <UnpackBottomSheet
          pack={activePack}
          removedIndices={activePack ? removedByPack[activePack.id] ?? [] : []}
          onClose={() => setActivePackId(null)}
          onPullStick={handlePullStick}
          onRepackOne={handleRepackOne}
          onRestockPack={handleRestockPack}
        />
      </div>
    </MotionConfig>
  );
}
