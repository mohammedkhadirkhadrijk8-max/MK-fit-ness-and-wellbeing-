import React from 'react';
import { Droplets, Plus, Sparkles, Trophy, RotateCcw } from 'lucide-react';
import { HydrationLog } from '../types';

interface HydrationWidgetProps {
  hydration: HydrationLog;
  onAddWater: (amountMl: number) => void;
  onResetWater: () => void;
}

export const HydrationWidget: React.FC<HydrationWidgetProps> = ({
  hydration,
  onAddWater,
  onResetWater,
}) => {
  const percent = Math.min(100, Math.round((hydration.consumedMl / hydration.targetMl) * 100));
  const isGoalReached = hydration.consumedMl >= hydration.targetMl;

  return (
    <div className="fitness-card p-5 relative overflow-hidden border-2 border-cyan-500/30 glow-cyan">
      {/* Background glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
            <Droplets className="w-5 h-5 fill-cyan-400/20 text-cyan-400" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <span>Daily Hydration</span>
              {isGoalReached && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  Goal Met! 💧
                </span>
              )}
            </h3>
            <p className="text-xs text-zinc-400">Hostel & Gym Water Intake</p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-lg font-black text-cyan-400 font-mono">
            {(hydration.consumedMl / 1000).toFixed(2)} / {(hydration.targetMl / 1000).toFixed(1)} L
          </span>
          <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">{percent}% Intake</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="w-full h-3 bg-zinc-800 rounded-full overflow-hidden p-0.5 border border-cyan-500/20">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 via-teal-400 to-sky-300 rounded-full transition-all duration-500 shadow-[0_0_10px_#00F0FF]"
            style={{ width: `${Math.max(4, percent)}%` }}
          />
        </div>
      </div>

      {/* Quick Add Buttons */}
      <div className="grid grid-cols-4 gap-2 mb-3">
        {[
          { label: '+250ml', amount: 250, icon: '🥛' },
          { label: '+500ml', amount: 500, icon: '🍼' },
          { label: '+750ml', amount: 750, icon: '🥤' },
          { label: '+1000ml', amount: 1000, icon: '💧' },
        ].map((item) => (
          <button
            key={item.amount}
            onClick={() => onAddWater(item.amount)}
            className="py-2.5 px-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-bold text-xs flex flex-col items-center justify-center gap-1 hover:bg-cyan-500/20 hover:scale-[1.03] active:scale-[0.97] transition"
          >
            <span className="text-sm">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* Recent History log */}
      {hydration.history.length > 0 && (
        <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-zinc-400">
          <span className="text-[10px] text-zinc-500 uppercase font-mono tracking-wider">
            LAST LOGGED: {hydration.history[hydration.history.length - 1].time} ({hydration.history[hydration.history.length - 1].amountMl}ml)
          </span>

          <button
            onClick={onResetWater}
            className="text-[10px] text-zinc-500 hover:text-cyan-400 flex items-center gap-1 transition"
          >
            <RotateCcw className="w-3 h-3" /> Reset Today
          </button>
        </div>
      )}
    </div>
  );
};
