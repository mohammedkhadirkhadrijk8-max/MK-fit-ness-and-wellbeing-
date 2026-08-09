import React, { useState } from 'react';
import { Footprints, Flame, Compass, Plus, Trophy, Sparkles } from 'lucide-react';
import { ActivityStepsLog } from '../types';

interface StepCalorieWidgetProps {
  stepsLog: ActivityStepsLog;
  onUpdateSteps: (newSteps: number) => void;
}

export const StepCalorieWidget: React.FC<StepCalorieWidgetProps> = ({
  stepsLog,
  onUpdateSteps,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [customStepsInput, setCustomStepsInput] = useState('');

  const stepPercent = Math.min(100, Math.round((stepsLog.currentSteps / stepsLog.targetSteps) * 100));
  const caloriePercent = Math.min(100, Math.round((stepsLog.activeCaloriesBurned / stepsLog.targetCalories) * 100));

  const handleAddQuickSteps = (amount: number) => {
    onUpdateSteps(stepsLog.currentSteps + amount);
  };

  const handleCustomAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(customStepsInput, 10);
    if (!isNaN(val) && val > 0) {
      onUpdateSteps(stepsLog.currentSteps + val);
      setCustomStepsInput('');
      setShowAddModal(false);
    }
  };

  return (
    <div className="fitness-card p-5 relative overflow-hidden border-2 border-orange-500/30 glow-amber">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-36 h-36 bg-orange-500/10 rounded-full blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-orange-500/20 border border-orange-500/40 flex items-center justify-center text-orange-400">
            <Footprints className="w-5 h-5 text-orange-400" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <span>Steps & Active Burn</span>
              {stepPercent >= 100 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                  <Trophy className="w-3 h-3" /> Goal Met!
                </span>
              )}
            </h3>
            <p className="text-xs text-zinc-400">Daily Campus & Gym Movement</p>
          </div>
        </div>

        <button
          onClick={() => setShowAddModal(!showAddModal)}
          className="p-2 rounded-xl bg-orange-500/20 border border-orange-500/40 text-orange-300 hover:bg-orange-500/30 transition flex items-center gap-1 text-xs font-semibold"
        >
          <Plus className="w-4 h-4" />
          <span>Add Steps</span>
        </button>
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        {/* Steps */}
        <div className="bg-zinc-900/90 border border-orange-500/20 p-3 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-orange-400 text-xs mb-1 font-semibold">
            <span className="flex items-center gap-1">
              <Footprints className="w-3.5 h-3.5" /> Steps
            </span>
            <span>{stepPercent}%</span>
          </div>
          <div className="text-xl font-black text-white font-mono tracking-tight">
            {stepsLog.currentSteps.toLocaleString()}
          </div>
          <div className="text-[10px] text-zinc-500 font-mono mt-0.5">
            Target: {stepsLog.targetSteps.toLocaleString()}
          </div>
        </div>

        {/* Calories */}
        <div className="bg-zinc-900/90 border border-rose-500/20 p-3 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-rose-400 text-xs mb-1 font-semibold">
            <span className="flex items-center gap-1">
              <Flame className="w-3.5 h-3.5" /> Calories
            </span>
            <span>{caloriePercent}%</span>
          </div>
          <div className="text-xl font-black text-rose-400 font-mono tracking-tight">
            {stepsLog.activeCaloriesBurned} <span className="text-xs text-zinc-400 font-normal">kcal</span>
          </div>
          <div className="text-[10px] text-zinc-500 font-mono mt-0.5">
            Target: {stepsLog.targetCalories} kcal
          </div>
        </div>

        {/* Distance */}
        <div className="bg-zinc-900/90 border border-cyan-500/20 p-3 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-cyan-400 text-xs mb-1 font-semibold">
            <span className="flex items-center gap-1">
              <Compass className="w-3.5 h-3.5" /> Distance
            </span>
          </div>
          <div className="text-xl font-black text-cyan-400 font-mono tracking-tight">
            {stepsLog.distanceKm.toFixed(2)} <span className="text-xs text-zinc-400 font-normal">km</span>
          </div>
          <div className="text-[10px] text-zinc-500 font-mono mt-0.5">
            Hostel to Class
          </div>
        </div>
      </div>

      {/* Progress Ring / Bar */}
      <div className="space-y-2 mb-3">
        <div className="flex justify-between items-center text-xs font-mono text-zinc-400">
          <span>Daily Step Target Progress</span>
          <span className="text-orange-400 font-bold">{stepsLog.currentSteps} / {stepsLog.targetSteps}</span>
        </div>
        <div className="w-full h-2.5 bg-zinc-800 rounded-full overflow-hidden p-0.5 border border-orange-500/20">
          <div
            className="h-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 rounded-full transition-all duration-500 shadow-[0_0_8px_#FF8800]"
            style={{ width: `${stepPercent}%` }}
          />
        </div>
      </div>

      {/* Quick Add Buttons */}
      <div className="flex items-center gap-2 pt-2 border-t border-white/10">
        <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">Quick Add:</span>
        <div className="flex items-center gap-2 flex-1">
          {[500, 1000, 2500].map((amt) => (
            <button
              key={amt}
              onClick={() => handleAddQuickSteps(amt)}
              className="flex-1 py-1.5 px-2 rounded-xl bg-orange-500/10 border border-orange-500/30 text-orange-300 font-semibold text-xs hover:bg-orange-500/20 active:scale-95 transition text-center"
            >
              +{amt}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Add Steps Modal */}
      {showAddModal && (
        <form onSubmit={handleCustomAdd} className="mt-3 p-3 bg-zinc-900 border border-orange-500/40 rounded-xl flex items-center gap-2">
          <input
            type="number"
            placeholder="Enter steps count..."
            value={customStepsInput}
            onChange={(e) => setCustomStepsInput(e.target.value)}
            className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-orange-400 font-mono"
            autoFocus
          />
          <button
            type="submit"
            className="py-1.5 px-3 bg-orange-500 text-black font-bold text-xs rounded-lg hover:bg-orange-400 transition"
          >
            Add
          </button>
        </form>
      )}
    </div>
  );
};
