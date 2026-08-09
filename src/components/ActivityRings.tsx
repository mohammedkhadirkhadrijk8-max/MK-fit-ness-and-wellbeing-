import React, { useState } from 'react';
import { Flame, Dumbbell, Droplets, Trophy, Moon, Clock, Vibrate, ChevronUp, ChevronDown, Sparkles } from 'lucide-react';
import { SleepLog } from '../types';
import { SleepQualityCorrelationChart } from './SleepQualityCorrelationChart';

export const triggerHapticFeedback = (pattern: number | number[] = [30, 40, 30]) => {
  if (typeof window !== 'undefined' && 'navigator' in window && 'vibrate' in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch (e) {
      // safe fallback
    }
  }
};

export const calculateSleepIndex = (planned: string = '07:00', actual: string = '07:00') => {
  const [pH, pM] = planned.split(':').map(Number);
  const [aH, aM] = actual.split(':').map(Number);

  const plannedMins = (pH || 0) * 60 + (pM || 0);
  const actualMins = (aH || 0) * 60 + (aM || 0);

  const diffMins = Math.abs(actualMins - plannedMins);

  // Exact time = 100%. -1.25% per minute deviation
  const index = Math.max(10, Math.min(100, Math.round(100 - (diffMins * 1.25))));
  return {
    index,
    diffMins,
    isEarly: actualMins < plannedMins,
    isLate: actualMins > plannedMins,
    isOnTime: diffMins === 0,
  };
};

const formatTime12h = (time24: string) => {
  if (!time24) return '07:00 AM';
  const [h, m] = time24.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const mStr = (m || 0) < 10 ? `0${m}` : m;
  return `${h12}:${mStr} ${period}`;
};

interface ActivityRingsProps {
  routinePercent: number;    // 0 - 100+
  gymPercent: number;        // 0 - 100+
  waterPercent: number;      // 0 - 100+
  sleepLog?: SleepLog;
  routineStats: { done: number; total: number };
  gymStats: { mins: number; targetMins: number };
  waterStats: { ml: number; targetMl: number };
  onUpdateActualWakeTime?: (actualTime: string) => void;
  onRingClick?: (ringType: 'routine' | 'gym' | 'water' | 'sleep') => void;
}

export const ActivityRings: React.FC<ActivityRingsProps> = ({
  routinePercent,
  gymPercent,
  waterPercent,
  sleepLog = {
    plannedWakeTime: '07:00',
    actualWakeTime: '07:00',
    bedTime: '23:00',
    qualityIndex: 100,
    sleepDurationHours: 8.0,
    history: [],
  },
  routineStats,
  gymStats,
  waterStats,
  onUpdateActualWakeTime,
  onRingClick,
}) => {
  const [showSleepEditor, setShowSleepEditor] = useState<boolean>(false);
  const [hapticStatus, setHapticStatus] = useState<string>('');

  const plannedTime = sleepLog.plannedWakeTime || '07:00';
  const actualTime = sleepLog.actualWakeTime || '07:00';

  const sleepCalc = calculateSleepIndex(plannedTime, actualTime);
  const sleepPercent = sleepCalc.index;

  // SVG Ring Radii and Circumferences for 4 Concentric Rings
  const size = 230;
  const strokeWidth = 12;
  const center = size / 2;

  // Outer Ring (Red/Pink - Routine Schedule)
  const rOuter = 92;
  const cOuter = 2 * Math.PI * rOuter;
  const pOuter = Math.min(100, Math.max(0, routinePercent));
  const offsetOuter = cOuter - (pOuter / 100) * cOuter;

  // Middle 1 Ring (Neon Green - Gym Fitness)
  const rMiddle1 = 76;
  const cMiddle1 = 2 * Math.PI * rMiddle1;
  const pMiddle1 = Math.min(100, Math.max(0, gymPercent));
  const offsetMiddle1 = cMiddle1 - (pMiddle1 / 100) * cMiddle1;

  // Middle 2 Ring (Electric Cyan - Water Hydration)
  const rMiddle2 = 60;
  const cMiddle2 = 2 * Math.PI * rMiddle2;
  const pMiddle2 = Math.min(100, Math.max(0, waterPercent));
  const offsetMiddle2 = cMiddle2 - (pMiddle2 / 100) * cMiddle2;

  // Innermost Sub-ring (Purple - Nighttime Sleep Recovery)
  const rSub = 44;
  const cSub = 2 * Math.PI * rSub;
  const pSub = Math.min(100, Math.max(0, sleepPercent));
  const offsetSub = cSub - (pSub / 100) * cSub;

  const totalOverallAvg = Math.round((routinePercent + gymPercent + waterPercent + sleepPercent) / 4);
  const allCompleted = routinePercent >= 100 && gymPercent >= 100 && waterPercent >= 100 && sleepPercent >= 90;

  const handleAdjustWakeTimeMins = (deltaMins: number) => {
    triggerHapticFeedback([30, 40, 30]);
    const [h, m] = actualTime.split(':').map(Number);
    let totalM = (h || 0) * 60 + (m || 0) + deltaMins;
    if (totalM < 0) totalM += 1440;
    totalM %= 1440;
    const newH = Math.floor(totalM / 60);
    const newM = totalM % 60;
    const formatted = `${newH < 10 ? '0' : ''}${newH}:${newM < 10 ? '0' : ''}${newM}`;
    onUpdateActualWakeTime?.(formatted);
  };

  const handleTestHaptic = () => {
    triggerHapticFeedback([80, 50, 80, 50, 120]);
    setHapticStatus('Haptic Pulse Sent!');
    setTimeout(() => setHapticStatus(''), 2500);
  };

  return (
    <div className="fitness-card p-5 relative overflow-hidden bg-[#141416] border border-white/10">
      {/* Background Accent glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 bg-gradient-to-br from-rose-600/10 via-[#E5FF00]/10 to-purple-600/10 blur-3xl pointer-events-none rounded-full" />

      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2 font-sans">
            <span>Activity & Recovery Rings</span>
            {allCompleted && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#E5FF00]/20 text-[#E5FF00] border border-[#E5FF00]/30 flex items-center gap-1 font-mono">
                <Trophy className="w-3 h-3 text-[#E5FF00]" /> Closed!
              </span>
            )}
          </h2>
          <p className="text-xs text-zinc-400 font-sans">Mohammed's 4-Ring Daily Performance</p>
        </div>

        <div className="text-right">
          <span className="text-2xl font-black text-[#E5FF00] font-mono">
            {totalOverallAvg}%
          </span>
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold font-mono">Total Goal</p>
        </div>
      </div>

      {/* SVG 4-Ring Display & Metrics Grid */}
      <div className="flex flex-col sm:flex-row items-center justify-around gap-6">
        <div className="relative flex items-center justify-center cursor-pointer" onClick={() => triggerHapticFeedback(40)}>
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="transform -rotate-90 filter drop-shadow-[0_0_12px_rgba(0,0,0,0.8)]"
          >
            {/* Background Track Rings */}
            <circle cx={center} cy={center} r={rOuter} stroke="rgba(255, 0, 85, 0.15)" strokeWidth={strokeWidth} fill="none" />
            <circle cx={center} cy={center} r={rMiddle1} stroke="rgba(57, 255, 20, 0.15)" strokeWidth={strokeWidth} fill="none" />
            <circle cx={center} cy={center} r={rMiddle2} stroke="rgba(0, 240, 255, 0.15)" strokeWidth={strokeWidth} fill="none" />
            <circle cx={center} cy={center} r={rSub} stroke="rgba(168, 85, 247, 0.15)" strokeWidth={strokeWidth} fill="none" />

            {/* Active Outer Ring - Routine (Rose) */}
            <circle
              cx={center}
              cy={center}
              r={rOuter}
              stroke="#FF0055"
              strokeWidth={strokeWidth}
              fill="none"
              strokeDasharray={cOuter}
              strokeDashoffset={offsetOuter}
              strokeLinecap="round"
              className="transition-all duration-700 ease-out"
            />

            {/* Active Middle 1 Ring - Gym (Neon Green) */}
            <circle
              cx={center}
              cy={center}
              r={rMiddle1}
              stroke="#39FF14"
              strokeWidth={strokeWidth}
              fill="none"
              strokeDasharray={cMiddle1}
              strokeDashoffset={offsetMiddle1}
              strokeLinecap="round"
              className="transition-all duration-700 ease-out"
            />

            {/* Active Middle 2 Ring - Water (Cyan) */}
            <circle
              cx={center}
              cy={center}
              r={rMiddle2}
              stroke="#00F0FF"
              strokeWidth={strokeWidth}
              fill="none"
              strokeDasharray={cMiddle2}
              strokeDashoffset={offsetMiddle2}
              strokeLinecap="round"
              className="transition-all duration-700 ease-out"
            />

            {/* Active Sub-ring - Nighttime Sleep Recovery (Purple) */}
            <circle
              cx={center}
              cy={center}
              r={rSub}
              stroke="#A855F7"
              strokeWidth={strokeWidth}
              fill="none"
              strokeDasharray={cSub}
              strokeDashoffset={offsetSub}
              strokeLinecap="round"
              className="transition-all duration-700 ease-out"
            />
          </svg>

          {/* Center Logo Badge */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
            <span className="font-extrabold text-xl tracking-tighter text-[#E5FF00] font-sans">
              LN4
            </span>
            <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest font-bold">
              RECOVERY
            </span>
          </div>
        </div>

        {/* Ring Metrics List */}
        <div className="w-full sm:w-auto flex flex-col gap-2">
          {/* Routine Ring Stat */}
          <div
            onClick={() => { triggerHapticFeedback(30); onRingClick?.('routine'); }}
            className="p-2.5 rounded-xl bg-[#0d0d0e] border border-rose-500/20 hover:border-rose-500/50 transition cursor-pointer flex items-center justify-between gap-4 group"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 group-hover:scale-105 transition">
                <Flame className="w-3.5 h-3.5 fill-rose-500/30 text-rose-500" />
              </div>
              <div>
                <div className="text-[11px] font-bold text-rose-400 font-sans">ROUTINE</div>
                <div className="text-[11px] text-zinc-400 font-mono">
                  <span className="font-bold text-white">{routineStats.done}</span> / {routineStats.total} done
                </div>
              </div>
            </div>
            <span className="text-xs font-bold text-rose-400 font-mono">{Math.round(routinePercent)}%</span>
          </div>

          {/* Gym Ring Stat */}
          <div
            onClick={() => { triggerHapticFeedback(30); onRingClick?.('gym'); }}
            className="p-2.5 rounded-xl bg-[#0d0d0e] border border-green-500/20 hover:border-green-500/50 transition cursor-pointer flex items-center justify-between gap-4 group"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-green-500/20 border border-green-500/40 flex items-center justify-center text-green-400 group-hover:scale-105 transition">
                <Dumbbell className="w-3.5 h-3.5 text-green-400" />
              </div>
              <div>
                <div className="text-[11px] font-bold text-green-400 font-sans">GYM WORKOUT</div>
                <div className="text-[11px] text-zinc-400 font-mono">
                  <span className="font-bold text-white">{gymStats.mins}</span> / {gymStats.targetMins} mins
                </div>
              </div>
            </div>
            <span className="text-xs font-bold text-green-400 font-mono">{Math.round(gymPercent)}%</span>
          </div>

          {/* Water Ring Stat */}
          <div
            onClick={() => { triggerHapticFeedback(30); onRingClick?.('water'); }}
            className="p-2.5 rounded-xl bg-[#0d0d0e] border border-cyan-500/20 hover:border-cyan-500/50 transition cursor-pointer flex items-center justify-between gap-4 group"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition">
                <Droplets className="w-3.5 h-3.5 fill-cyan-500/30 text-cyan-400" />
              </div>
              <div>
                <div className="text-[11px] font-bold text-cyan-400 font-sans">HYDRATION</div>
                <div className="text-[11px] text-zinc-400 font-mono">
                  <span className="font-bold text-white">{(waterStats.ml / 1000).toFixed(1)}</span> / {(waterStats.targetMl / 1000).toFixed(1)} L
                </div>
              </div>
            </div>
            <span className="text-xs font-bold text-cyan-400 font-mono">{Math.round(waterPercent)}%</span>
          </div>

          {/* SLEEP QUALITY SUB-RING STAT */}
          <div
            onClick={() => {
              triggerHapticFeedback([40, 30, 40]);
              setShowSleepEditor(!showSleepEditor);
              onRingClick?.('sleep');
            }}
            className="p-2.5 rounded-xl bg-[#0d0d0e] border border-purple-500/30 hover:border-purple-500/60 transition cursor-pointer flex items-center justify-between gap-4 group"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400 group-hover:scale-105 transition">
                <Moon className="w-3.5 h-3.5 fill-purple-400/30 text-purple-400" />
              </div>
              <div>
                <div className="text-[11px] font-bold text-purple-400 font-sans flex items-center gap-1">
                  <span>SLEEP INDEX</span>
                  <Vibrate className="w-3 h-3 text-purple-400 animate-pulse" />
                </div>
                <div className="text-[11px] text-zinc-400 font-mono">
                  Wake: <span className="font-bold text-white">{formatTime12h(actualTime)}</span>
                </div>
              </div>
            </div>
            <span className="text-xs font-bold text-purple-400 font-mono">{sleepPercent}%</span>
          </div>
        </div>
      </div>

      {/* SLEEP QUALITY INDEX CONTROLLER & HAPTIC FEEDBACK CARD */}
      <div className="mt-4 pt-3.5 border-t border-white/10 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400">
              <Moon className="w-4 h-4 text-purple-400" />
            </div>
            <div>
              <h3 className="text-xs font-extrabold text-white font-sans flex items-center gap-1.5">
                <span>Sleep Quality Index Calculation</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  {sleepPercent}% Score
                </span>
              </h3>
              <p className="text-[11px] text-zinc-400 font-sans">
                Planned Wake Target: <strong className="text-white">{formatTime12h(plannedTime)}</strong> (7:00 AM)
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              triggerHapticFeedback([40, 30, 40]);
              setShowSleepEditor(!showSleepEditor);
            }}
            className="px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-700 text-xs font-mono font-bold"
          >
            {showSleepEditor ? 'Hide' : 'Log Wake Time'}
          </button>
        </div>

        {/* Realtime Deviation & Rating Indicator */}
        <div className="p-3 bg-[#0d0d0e] rounded-xl border border-purple-500/20 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-purple-400" />
            <span className="text-xs font-mono text-zinc-300">
              Actual Wake: <strong className="text-white font-bold">{formatTime12h(actualTime)}</strong>
            </span>
          </div>

          <div className="text-xs font-mono">
            {sleepCalc.isOnTime && (
              <span className="text-[#39FF14] font-bold">★ Perfect On-Time Wake! (100% Score)</span>
            )}
            {sleepCalc.isLate && (
              <span className="text-amber-400 font-bold">
                +{sleepCalc.diffMins} mins late (-{Math.round(sleepCalc.diffMins * 1.25)}% index penalty)
              </span>
            )}
            {sleepCalc.isEarly && (
              <span className="text-cyan-400 font-bold">
                -{sleepCalc.diffMins} mins early (-{Math.round(sleepCalc.diffMins * 1.25)}% index penalty)
              </span>
            )}
          </div>
        </div>

        {/* EXPANDED ADJUSTMENT CONTROLS WITH HAPTIC FEEDBACK */}
        {showSleepEditor && (
          <div className="p-3.5 bg-[#08080a] rounded-2xl border border-purple-500/30 space-y-3 animate-fadeIn">
            <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
              <span className="text-purple-300 font-bold flex items-center gap-1">
                <Vibrate className="w-3.5 h-3.5 text-purple-400" /> Quick Wake-Time Adjusters (Haptic Enabled):
              </span>
              <span>Planned: 07:00 AM</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => handleAdjustWakeTimeMins(-30)}
                className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-purple-300 border border-purple-500/30 rounded-xl text-xs font-mono font-bold transition"
              >
                -30m
              </button>
              <button
                onClick={() => handleAdjustWakeTimeMins(-15)}
                className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-purple-300 border border-purple-500/30 rounded-xl text-xs font-mono font-bold transition"
              >
                -15m
              </button>
              <button
                onClick={() => handleAdjustWakeTimeMins(-5)}
                className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-purple-300 border border-purple-500/30 rounded-xl text-xs font-mono font-bold transition"
              >
                -5m
              </button>
              <button
                onClick={() => {
                  triggerHapticFeedback([50, 50, 50]);
                  onUpdateActualWakeTime?.(plannedTime);
                }}
                className="px-3.5 py-1.5 bg-[#E5FF00] text-black font-extrabold rounded-xl text-xs transition"
              >
                Reset to 7:00 AM (Target)
              </button>
              <button
                onClick={() => handleAdjustWakeTimeMins(5)}
                className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-purple-300 border border-purple-500/30 rounded-xl text-xs font-mono font-bold transition"
              >
                +5m
              </button>
              <button
                onClick={() => handleAdjustWakeTimeMins(15)}
                className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-purple-300 border border-purple-500/30 rounded-xl text-xs font-mono font-bold transition"
              >
                +15m
              </button>
              <button
                onClick={() => handleAdjustWakeTimeMins(30)}
                className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-purple-300 border border-purple-500/30 rounded-xl text-xs font-mono font-bold transition"
              >
                +30m
              </button>
            </div>

            {/* Haptic Pulse Test Button */}
            <div className="pt-2 border-t border-zinc-800 flex items-center justify-between">
              <button
                onClick={handleTestHaptic}
                className="px-3.5 py-1.5 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/40 hover:bg-purple-500/30 font-bold text-xs flex items-center gap-1.5 transition"
              >
                <Vibrate className="w-4 h-4 text-purple-400" />
                <span>Test Recovery Haptic Feedback</span>
              </button>

              {hapticStatus && (
                <span className="text-xs font-mono text-[#39FF14] font-bold animate-pulse">
                  {hapticStatus}
                </span>
              )}
            </div>
          </div>
        )}

        {/* 7-DAY SLEEP QUALITY & NIGHTLY ROUTINE CORRELATION GRAPH */}
        <div className="pt-2">
          <SleepQualityCorrelationChart
            sleepLog={sleepLog}
            currentRoutinePercent={routinePercent}
          />
        </div>
      </div>
    </div>
  );
};

