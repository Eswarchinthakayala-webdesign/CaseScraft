import React from 'react';

export type ToothCondition = 'normal' | 'caries' | 'missing' | 'extraction' | 'restoration';

export interface Tooth {
  number: string;
  condition: ToothCondition;
}

interface ArchViewProps {
  upperTeeth: Tooth[];
  lowerTeeth: Tooth[];
  onToothClick: (arch: 'upper' | 'lower', index: number) => void;
}

const CONDITION_COLORS: Record<ToothCondition, string> = {
  normal: 'bg-yellow-400/40 border-yellow-400/60',
  caries: 'bg-red-500/60 border-red-500/80',
  missing: 'bg-gray-400/40 border-gray-400/60',
  extraction: 'bg-black/70 border-black/90',
  restoration: 'bg-blue-500/50 border-blue-500/70',
};

export function ArchView({ upperTeeth, lowerTeeth, onToothClick }: ArchViewProps) {
  return (
    <div className="flex flex-col space-y-8 w-full select-none">
      {/* Upper Arch */}
      <div className="flex flex-col space-y-2">
        <h3 className="text-xs font-bold text-white/40 uppercase tracking-wider ml-1">Upper Arch</h3>
        <div className="grid grid-cols-16 gap-1 sm:gap-2">
          {upperTeeth.map((tooth, idx) => (
            <ToothItem
              key={`upper-${tooth.number}`}
              tooth={tooth}
              onClick={() => onToothClick('upper', idx)}
            />
          ))}
        </div>
      </div>

      <div className="h-px bg-white/10 w-full" />

      {/* Lower Arch */}
      <div className="flex flex-col space-y-2">
        <h3 className="text-xs font-bold text-white/40 uppercase tracking-wider ml-1">Lower Arch</h3>
        <div className="grid grid-cols-16 gap-1 sm:gap-2">
          {lowerTeeth.map((tooth, idx) => (
            <ToothItem
              key={`lower-${tooth.number}`}
              tooth={tooth}
              onClick={() => onToothClick('lower', idx)}
            />
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mt-4 p-4 bg-white/5 rounded-2xl border border-white/10">
        {(Object.keys(CONDITION_COLORS) as ToothCondition[]).map((cond) => (
          <div key={cond} className="flex items-center space-x-2">
            <div className={`w-4 h-4 rounded ${CONDITION_COLORS[cond]} border`} />
            <span className="text-xs text-white/60 capitalize">{cond}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ToothItem({ tooth, onClick }: { tooth: Tooth; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        aspect-[3/4] flex flex-col items-center justify-center rounded-lg border transition-all hover:scale-105 active:scale-95
        ${CONDITION_COLORS[tooth.condition]}
      `}
    >
      <span className="text-[10px] font-bold text-white leading-none">{tooth.number}</span>
      <div className="w-2 h-3 mt-1 bg-white/20 rounded-sm" />
    </button>
  );
}
