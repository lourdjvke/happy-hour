import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CigarettePack } from '../data/packs';
import { SquircleCigarettePack } from './SquircleCigarettePack';
import { tactileAudio } from '../utils/tactileAudio';

interface PackGridCardProps {
  pack: CigarettePack;
  index: number;
  removedIndices: number[];
  onSelect: (pack: CigarettePack) => void;
}

export const PackGridCard: React.FC<PackGridCardProps> = ({
  pack,
  index,
  removedIndices,
  onSelect,
}) => {
  const [peeking, setPeeking] = useState(false);
  const remaining = pack.stickCount - removedIndices.length;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 18, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{
        type: 'spring',
        stiffness: 280,
        damping: 24,
        delay: index * 0.04,
      }}
      className="flex flex-col items-center"
    >
      <motion.button
        type="button"
        onClick={() => {
          tactileAudio.playLidOpen();
          onSelect(pack);
        }}
        onPointerDown={() => setPeeking(true)}
        onPointerUp={() => setPeeking(false)}
        onPointerLeave={() => setPeeking(false)}
        onPointerCancel={() => setPeeking(false)}
        whileHover={{ y: -3 }}
        whileTap={{ scale: 0.93, scaleY: 0.96 }}
        transition={{ type: 'spring', stiffness: 400, damping: 24 }}
        aria-label={`Open ${pack.brand} (${remaining} of ${pack.stickCount} remaining)`}
        className="group relative w-full p-2 pt-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]/40 rounded-3xl cursor-pointer"
      >
        <div className="w-full max-w-[168px] mx-auto">
          <SquircleCigarettePack
            pack={pack}
            size="grid"
            removedIndices={removedIndices}
            isOpen={peeking}
            isUnstacked={false}
          />
        </div>
      </motion.button>

      {/* Clean Brand Display Metadata */}
      <div className="mt-1.5 text-center px-1">
        <div className="font-display text-[15px] font-bold tracking-tight text-[#111111] leading-snug">
          {pack.brand}
        </div>
        <div className="mt-0.5 flex items-center justify-center gap-1.5 text-[11.5px] text-[#666666]">
          <span className="truncate">{pack.edition}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular font-medium text-[#111111]/80">
            {remaining}/{pack.stickCount}
          </span>
        </div>
      </div>
    </motion.div>
  );
};
