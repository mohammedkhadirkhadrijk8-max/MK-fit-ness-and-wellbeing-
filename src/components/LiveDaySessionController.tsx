import React, { useState, useEffect } from 'react';
import { Play, Pause, Square, Flame, Sparkles, CheckCircle2, Clock, Trophy, Zap, AlertCircle } from 'lucide-react';
import { RoutineItem } from '../types';
import { isTaskActiveNow, formatTime12h } from '../utils/timeHelpers';
import { playWaterChime } from './WaterReminderBanner';

interface LiveDaySessionControllerProps {
  routines: RoutineItem[];
  onToggleComplete: (id: string) => void;
  gymPercent: number;
  routinePercent: number;
  waterPercent: number;
}

export const LiveDaySessionController: React.FC<LiveDaySessionControllerProps> = ({
  routines,
  onToggleComplete,
  gymPercent,
  routinePercent,
  waterPercent,
}) => {
  const [isDayRunning, setIsDayRunning] = useState<boolean>(() => {
    const saved = localStorage.getItem('mk_fitness_day_running');
    return saved === 'true';
  });

  const [isDayPaused, setIsDayPaused] = useState<boolean>(false);
  const [sessionSeconds, setSessionSeconds] = useState<number>(() => {
    const saved = localStorage.getItem('mk_fitness_session_secs');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [countdown, setCountdown] = useState<number | null>(null);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('mk_fitness_day_running', String(isDayRunning));
  }, [isDayRunning]);

  useEffect(() => {
    localStorage.setItem('mk_fitness_session_secs', String(sessionSeconds));
  }, [sessionSeconds]);

  // Session Ticker
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isDayRunning && !isDayPaused) {
      interval = setInterval(() => {
        setSessionSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isDayRunning, isDayPaused]);

  // Handle GO Button Countdown
  const handleStartGo = () => {
    setCountdown(3);
    playWaterChime();

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          clearInterval(timer);
          setIsDayRunning(true);
          setIsDayPaused(false);
          playWaterChime();
          return null;
        }
        playWaterChime();
        return prev - 1;
      });
    }, 800);
  };

  const handlePauseDay = () => {
    setIsDayPaused(!isDayPaused);
  };

  const handleFinishDay = () => {
    if (confirm('Finish today\'s active session and review summary?')) {
      setIsDayRunning(false);
      setIsDayPaused(false);
      setSessionSeconds(0);
      localStorage.removeItem('mk_fitness_session_secs');
    }
  };

  const formatSessionTime = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Find active or upcoming schedule task
  const activeTask = routines.find((r) => isTaskActiveNow(r.startTime, r.endTime)) || routines.find((r) => !r.completed);

  return (
    <div className="space-y-3">
      {/* 3.. 2.. 1.. GO Overlay */}
      {countdown !== null && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-lg flex items-center justify-center p-4">
          <div className="text-center space-y-4">
            <div className="text-8xl font-black text-green-400 text-glow-green animate-bounce font-mono">
              {countdown}
            </div>
            <div className="text-xl font-extrabold text-white tracking-widest uppercase">
              GET READY • LAUNCHING DAY!
            </div>
          </div>
        </div>
      )}

      {/* BEFORE START: Setup Ready Box with BIG "GO" BUTTON */}
      {!isDayRunning && (
        <div className="fitness-card p-5 border border-white/10 relative overflow-hidden bg-[#141416]">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-[10px] font-black tracking-widest uppercase text-[#E5FF00] block mb-0.5">
                HARD WORK BEATS TALENT
              </span>
              <h3 className="text-lg font-black text-white tracking-tight flex items-center gap-2 font-sans">
                <span>Setup Ready • Launch Active Day</span>
              </h3>
            </div>

            <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-[#E5FF00]/15 text-[#E5FF00] border border-[#E5FF00]/30 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-[#E5FF00]" />
              <span>Ready</span>
            </span>
          </div>

          <p className="text-xs text-zinc-300 mb-4 leading-relaxed font-medium">
            Your custom routines, water reminders, gym plan, and timetable are loaded. Tap <strong className="text-[#E5FF00] font-extrabold">GO</strong> to start real-time tracking!
          </p>

          <div className="flex items-center gap-3">
            <button
              onClick={handleStartGo}
              className="flex-1 py-3.5 px-6 rounded-2xl bg-[#E5FF00] text-black font-black text-base tracking-wider uppercase flex items-center justify-center gap-3 shadow-sm hover:opacity-95 active:scale-95 transition-all"
            >
              <div className="w-8 h-8 rounded-full bg-black text-[#E5FF00] flex items-center justify-center font-black text-sm">
                GO
              </div>
              <span>START DAY NOW</span>
            </button>
          </div>
        </div>
      )}

      {/* ACTIVE DAY RUNNING STATE BANNER */}
      {isDayRunning && (
        <div className="fitness-card p-4 border border-[#E5FF00]/40 relative overflow-hidden bg-[#141416]">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E5FF00] opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-[#E5FF00]" />
              </span>
              <span className="text-xs font-black tracking-widest text-[#E5FF00] uppercase font-mono">
                {isDayPaused ? 'DAY TRACKING PAUSED' : 'LIVE DAY RUNNING'}
              </span>
            </div>

            <div className="text-right">
              <div className="text-xl font-black font-mono text-[#E5FF00]">
                {formatSessionTime(sessionSeconds)}
              </div>
              <span className="text-[9px] text-zinc-500 uppercase tracking-widest font-mono font-bold">
                Elapsed Active Time
              </span>
            </div>
          </div>

          {/* Current Active Routine Slot preview */}
          {activeTask && (
            <div className="p-3 bg-[#0d0d0e] border border-white/10 rounded-xl mb-3 flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <span className="text-[10px] text-zinc-400 font-mono flex items-center gap-1 font-bold">
                  <Clock className="w-3 h-3 text-[#E5FF00]" />
                  <span>Current Schedule Slot ({formatTime12h(activeTask.startTime)} – {formatTime12h(activeTask.endTime)})</span>
                </span>
                <h4 className="text-sm font-bold text-white tracking-tight font-sans">
                  {activeTask.title}
                </h4>
              </div>

              <button
                onClick={() => onToggleComplete(activeTask.id)}
                className={`py-1.5 px-3 rounded-lg text-xs font-extrabold transition ${
                  activeTask.completed
                    ? 'bg-[#E5FF00]/20 text-[#E5FF00] border border-[#E5FF00]/40'
                    : 'bg-[#E5FF00] text-black hover:opacity-90'
                }`}
              >
                {activeTask.completed ? 'Done ✓' : 'Complete'}
              </button>
            </div>
          )}

          {/* Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={handlePauseDay}
              className={`flex-1 py-2 px-3 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 transition border ${
                isDayPaused
                  ? 'bg-[#E5FF00] text-black border-[#E5FF00]'
                  : 'bg-zinc-800 text-amber-300 border-zinc-700 hover:bg-zinc-700'
              }`}
            >
              {isDayPaused ? <Play className="w-4 h-4 fill-black" /> : <Pause className="w-4 h-4 fill-amber-300" />}
              <span>{isDayPaused ? 'Resume Day' : 'Pause Day'}</span>
            </button>

            <button
              onClick={handleFinishDay}
              className="py-2 px-4 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 font-extrabold text-xs hover:bg-rose-500/30 transition flex items-center gap-1"
            >
              <Square className="w-3.5 h-3.5 fill-rose-300" />
              <span>Finish Day</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
