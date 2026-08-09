import React, { useState, useEffect } from 'react';
import { Clock, MapPin, CheckCircle, ArrowRight, Sparkles, AlertCircle, Dumbbell, GraduationCap, UtensilsCrossed, Sun, Moon } from 'lucide-react';
import { RoutineItem } from '../types';
import { formatTime12h, isTaskActiveNow, calculateTaskProgress } from '../utils/timeHelpers';

interface LiveCurrentTaskCardProps {
  routines: RoutineItem[];
  onToggleComplete: (id: string) => void;
  onNavigateGym?: () => void;
}

export const LiveCurrentTaskCard: React.FC<LiveCurrentTaskCardProps> = ({
  routines,
  onToggleComplete,
  onNavigateGym,
}) => {
  const [activeTask, setActiveTask] = useState<RoutineItem | null>(null);
  const [nextTask, setNextTask] = useState<RoutineItem | null>(null);
  const [progress, setProgress] = useState<number>(0);

  useEffect(() => {
    const updateCurrentStatus = () => {
      let current: RoutineItem | null = null;
      let next: RoutineItem | null = null;

      for (let i = 0; i < routines.length; i++) {
        const item = routines[i];
        if (isTaskActiveNow(item.startTime, item.endTime)) {
          current = item;
          next = routines[(i + 1) % routines.length];
          break;
        }
      }

      // If no task is strictly active right now, pick the closest upcoming task
      if (!current && routines.length > 0) {
        current = routines[0];
        next = routines[1] || null;
      }

      setActiveTask(current);
      setNextTask(next);

      if (current) {
        setProgress(calculateTaskProgress(current.startTime, current.endTime));
      }
    };

    updateCurrentStatus();
    const interval = setInterval(updateCurrentStatus, 15000); // refresh every 15s
    return () => clearInterval(interval);
  }, [routines]);

  if (!activeTask) return null;

  const getCategoryBadge = (cat: string) => {
    switch (cat) {
      case 'fitness':
        return { text: 'Gym & Workout', color: 'text-green-400 bg-green-500/10 border-green-500/30', icon: Dumbbell };
      case 'college':
        return { text: 'College Lecture', color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30', icon: GraduationCap };
      case 'meal':
        return { text: 'Meal & Refreshment', color: 'text-amber-400 bg-amber-500/10 border-amber-500/30', icon: UtensilsCrossed };
      case 'morning':
        return { text: 'Morning Routine', color: 'text-rose-400 bg-rose-500/10 border-rose-500/30', icon: Sun };
      case 'night':
        return { text: 'Night & Recovery', color: 'text-purple-400 bg-purple-500/10 border-purple-500/30', icon: Moon };
      default:
        return { text: 'Schedule Task', color: 'text-zinc-300 bg-zinc-800 border-zinc-700', icon: Clock };
    }
  };

  const badge = getCategoryBadge(activeTask.category);
  const CategoryIcon = badge.icon;

  return (
    <div className="fitness-card p-5 relative overflow-hidden border border-white/10 bg-[#141416]">
      {/* Live Badge Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E5FF00] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-[#E5FF00]"></span>
          </span>
          <span className="text-xs font-extrabold tracking-wider text-[#E5FF00] uppercase font-mono">
            ACTIVE SCHEDULE NOW
          </span>
        </div>

        <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${badge.color} flex items-center gap-1`}>
          <CategoryIcon className="w-3 h-3" /> {badge.text}
        </span>
      </div>

      {/* Task Details */}
      <div className="mb-4">
        <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-2 font-sans">
          {activeTask.title}
        </h3>

        <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-zinc-300">
          <div className="flex items-center gap-1.5 font-mono text-zinc-200 bg-zinc-900 px-2.5 py-1 rounded-lg border border-zinc-800">
            <Clock className="w-3.5 h-3.5 text-[#E5FF00]" />
            <span>{formatTime12h(activeTask.startTime)} – {formatTime12h(activeTask.endTime)}</span>
          </div>

          {activeTask.location && (
            <div className="flex items-center gap-1 text-zinc-400 bg-zinc-900 px-2.5 py-1 rounded-lg border border-zinc-800">
              <MapPin className="w-3.5 h-3.5 text-rose-400" />
              <span>{activeTask.location}</span>
            </div>
          )}
        </div>

        {activeTask.details && (
          <p className="mt-2.5 text-xs text-zinc-400 leading-relaxed bg-[#0b0b0c] p-2.5 rounded-xl border border-white/5 font-sans">
            {activeTask.details}
          </p>
        )}
      </div>

      {/* Progress Bar for Active Time */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-[11px] text-zinc-400 font-mono mb-1">
          <span>Progress</span>
          <span className="text-[#E5FF00] font-bold">{progress}% elapsed</span>
        </div>
        <div className="w-full h-2 bg-zinc-800/80 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#E5FF00] rounded-full transition-all duration-500"
            style={{ width: `${Math.max(5, progress)}%` }}
          />
        </div>
      </div>

      {/* Quick Action Bar */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => onToggleComplete(activeTask.id)}
          className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
            activeTask.completed
              ? 'bg-zinc-800 text-zinc-400 border border-zinc-700'
              : 'bg-[#E5FF00] text-black font-extrabold hover:opacity-95'
          }`}
        >
          <CheckCircle className={`w-4 h-4 ${activeTask.completed ? 'text-[#E5FF00]' : 'text-black'}`} />
          <span>{activeTask.completed ? 'Completed ✓' : 'Mark Task Completed'}</span>
        </button>

        {activeTask.category === 'fitness' && onNavigateGym && (
          <button
            onClick={onNavigateGym}
            className="py-2.5 px-3.5 rounded-xl bg-[#E5FF00]/15 border border-[#E5FF00]/30 text-[#E5FF00] font-semibold text-xs flex items-center gap-1.5 hover:bg-[#E5FF00]/25 transition"
          >
            <Dumbbell className="w-4 h-4 text-[#E5FF00]" />
            <span>Open Gym Log</span>
          </button>
        )}
      </div>

      {/* Next Task Indicator */}
      {nextTask && (
        <div className="mt-3.5 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-zinc-400">
          <span className="text-zinc-500 text-[11px] uppercase font-mono tracking-wider">UP NEXT</span>
          <div className="flex items-center gap-1.5 font-medium text-zinc-300">
            <span>{nextTask.title}</span>
            <span className="text-zinc-500">({formatTime12h(nextTask.startTime)})</span>
            <ArrowRight className="w-3.5 h-3.5 text-zinc-500" />
          </div>
        </div>
      )}
    </div>
  );
};
