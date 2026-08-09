import React from 'react';
import { Calendar, Flame, Trophy, Award, TrendingUp } from 'lucide-react';

interface DayRingData {
  dayName: string;
  dateStr: string;
  routineDone: number;
  routineTotal: number;
  gymMins: number;
  gymTarget: number;
  waterMl: number;
  waterTarget: number;
}

export const WeeklyHistoryRings: React.FC = () => {
  // Generate sample weekly history data ending today
  const days: DayRingData[] = [
    { dayName: 'MON', dateStr: 'Aug 4', routineDone: 11, routineTotal: 11, gymMins: 60, gymTarget: 60, waterMl: 3500, waterTarget: 3500 },
    { dayName: 'TUE', dateStr: 'Aug 5', routineDone: 10, routineTotal: 11, gymMins: 60, gymTarget: 60, waterMl: 3200, waterTarget: 3500 },
    { dayName: 'WED', dateStr: 'Aug 6', routineDone: 11, routineTotal: 11, gymMins: 75, gymTarget: 60, waterMl: 3500, waterTarget: 3500 },
    { dayName: 'THU', dateStr: 'Aug 7', routineDone: 9, routineTotal: 11, gymMins: 60, gymTarget: 60, waterMl: 3000, waterTarget: 3500 },
    { dayName: 'FRI', dateStr: 'Aug 8', routineDone: 11, routineTotal: 11, gymMins: 90, gymTarget: 60, waterMl: 3500, waterTarget: 3500 },
    { dayName: 'SAT', dateStr: 'Aug 9', routineDone: 10, routineTotal: 11, gymMins: 60, gymTarget: 60, waterMl: 3500, waterTarget: 3500 },
    { dayName: 'SUN', dateStr: 'Today', routineDone: 8, routineTotal: 11, gymMins: 65, gymTarget: 60, waterMl: 2250, waterTarget: 3500 },
  ];

  const renderMiniRings = (day: DayRingData) => {
    const p1 = Math.min(100, (day.routineDone / day.routineTotal) * 100);
    const p2 = Math.min(100, (day.gymMins / day.gymTarget) * 100);
    const p3 = Math.min(100, (day.waterMl / day.waterTarget) * 100);

    const size = 52;
    const stroke = 5;
    const center = size / 2;

    const r1 = 20;
    const c1 = 2 * Math.PI * r1;
    const o1 = c1 - (p1 / 100) * c1;

    const r2 = 14;
    const c2 = 2 * Math.PI * r2;
    const o2 = c2 - (p2 / 100) * c2;

    const r3 = 8;
    const c3 = 2 * Math.PI * r3;
    const o3 = c3 - (p3 / 100) * c3;

    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="transform -rotate-90">
        <circle cx={center} cy={center} r={r1} stroke="#33101e" strokeWidth={stroke} fill="none" />
        <circle cx={center} cy={center} r={r2} stroke="#0e3310" strokeWidth={stroke} fill="none" />
        <circle cx={center} cy={center} r={r3} stroke="#0e2f33" strokeWidth={stroke} fill="none" />

        <circle
          cx={center}
          cy={center}
          r={r1}
          stroke="#FF0055"
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={c1}
          strokeDashoffset={o1}
          strokeLinecap="round"
        />
        <circle
          cx={center}
          cy={center}
          r={r2}
          stroke="#39FF14"
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={c2}
          strokeDashoffset={o2}
          strokeLinecap="round"
        />
        <circle
          cx={center}
          cy={center}
          r={r3}
          stroke="#00F0FF"
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={c3}
          strokeDashoffset={o3}
          strokeLinecap="round"
        />
      </svg>
    );
  };

  return (
    <div className="fitness-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
            <Calendar className="w-4 h-4 text-green-400" />
            <span>Weekly Consistency</span>
          </h3>
          <p className="text-xs text-zinc-400">Ring closures over the last 7 days</p>
        </div>

        <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold">
          <Trophy className="w-3.5 h-3.5" /> 5 Rings Closed
        </div>
      </div>

      {/* 7 Day Grid */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2 text-center pt-2">
        {days.map((d, i) => (
          <div
            key={i}
            className="p-2 rounded-xl bg-zinc-900/80 border border-zinc-800 flex flex-col items-center justify-between gap-2 hover:border-zinc-700 transition"
          >
            <span className="text-[10px] font-mono font-bold text-zinc-400">{d.dayName}</span>
            {renderMiniRings(d)}
            <span className="text-[9px] font-mono text-zinc-500">{d.dateStr}</span>
          </div>
        ))}
      </div>

      {/* Streak Achievement Banner */}
      <div className="p-3.5 rounded-2xl bg-gradient-to-r from-green-500/10 via-cyan-500/10 to-rose-500/10 border border-white/10 flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold">
            🔥
          </div>
          <div>
            <div className="font-bold text-white">5-Day Active Streak!</div>
            <div className="text-zinc-400 text-[11px]">Consistent college routine & gym workouts</div>
          </div>
        </div>

        <div className="text-right font-mono font-extrabold text-green-400 text-sm">
          92% Avg
        </div>
      </div>
    </div>
  );
};
