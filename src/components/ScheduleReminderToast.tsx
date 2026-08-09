import React, { useState, useEffect } from 'react';
import { Clock, Bell, Dumbbell, GraduationCap, UtensilsCrossed, CheckCircle2, ArrowRight } from 'lucide-react';
import { RoutineItem } from '../types';
import { isTaskActiveNow, formatTime12h } from '../utils/timeHelpers';
import { playWaterChime } from './WaterReminderBanner';

interface ScheduleReminderToastProps {
  routines: RoutineItem[];
  onToggleComplete: (id: string) => void;
}

export const ScheduleReminderToast: React.FC<ScheduleReminderToastProps> = ({
  routines,
  onToggleComplete,
}) => {
  const [currentAlertTask, setCurrentAlertTask] = useState<RoutineItem | null>(null);
  const [dismissedTaskIds, setDismissedTaskIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const checkUpcomingAndActiveTasks = () => {
      const active = routines.find((item) => isTaskActiveNow(item.startTime, item.endTime));

      if (active && !dismissedTaskIds[active.id] && !active.completed) {
        setCurrentAlertTask(active);
        // Play notification sound
        playWaterChime();
      } else {
        setCurrentAlertTask(null);
      }
    };

    checkUpcomingAndActiveTasks();
    const interval = setInterval(checkUpcomingAndActiveTasks, 30000); // Check every 30s
    return () => clearInterval(interval);
  }, [routines, dismissedTaskIds]);

  if (!currentAlertTask) return null;

  const handleDismiss = () => {
    setDismissedTaskIds((prev) => ({ ...prev, [currentAlertTask.id]: true }));
    setCurrentAlertTask(null);
  };

  const handleComplete = () => {
    onToggleComplete(currentAlertTask.id);
    handleDismiss();
  };

  return (
    <div className="fitness-card p-4 border-2 border-green-500/40 glow-green relative overflow-hidden bg-gradient-to-r from-zinc-900 via-zinc-900/95 to-zinc-900">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-green-400">
          <Bell className="w-5 h-5 text-green-400 animate-bounce" />
          <span className="text-xs font-extrabold uppercase tracking-wider font-mono">
            SCHEDULE REMINDER ALERT
          </span>
        </div>

        <span className="text-[10px] font-mono font-bold text-green-300 bg-green-500/20 px-2.5 py-0.5 rounded-full border border-green-500/30">
          {formatTime12h(currentAlertTask.startTime)} – {formatTime12h(currentAlertTask.endTime)}
        </span>
      </div>

      <h4 className="text-base font-bold text-white tracking-tight mb-1">
        {currentAlertTask.title}
      </h4>

      {currentAlertTask.details && (
        <p className="text-xs text-zinc-300 mb-3 bg-black/40 p-2 rounded-xl border border-white/5">
          {currentAlertTask.details}
        </p>
      )}

      <div className="flex items-center gap-2">
        <button
          onClick={handleComplete}
          className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-black font-extrabold text-xs flex items-center justify-center gap-1.5 hover:opacity-90 transition"
        >
          <CheckCircle2 className="w-4 h-4 text-black" />
          <span>Complete Now</span>
        </button>

        <button
          onClick={handleDismiss}
          className="px-3 py-2 rounded-xl bg-zinc-800 text-zinc-400 text-xs font-semibold hover:text-white transition"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
};
