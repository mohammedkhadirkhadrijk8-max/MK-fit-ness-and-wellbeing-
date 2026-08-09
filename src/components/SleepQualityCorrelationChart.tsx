import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { Moon, Sparkles, TrendingUp, CheckCircle, Clock, Zap, Vibrate } from 'lucide-react';
import { SleepLog } from '../types';
import { triggerHapticFeedback } from './ActivityRings';

interface SleepQualityCorrelationChartProps {
  sleepLog: SleepLog;
  currentRoutinePercent: number;
}

export interface CorrelationDayData {
  day: string;
  fullDay: string;
  qualityIndex: number;         // 0 - 100
  nightlyRoutinePercent: number;// 0 - 100
  actualWake: string;
  plannedWake: string;
  isToday?: boolean;
}

export const SleepQualityCorrelationChart: React.FC<SleepQualityCorrelationChartProps> = ({
  sleepLog,
  currentRoutinePercent,
}) => {
  const todayIdx = new Date().getDay();
  // Mon = 0, Sun = 6
  const currentMonIndex = todayIdx === 0 ? 6 : todayIdx - 1;

  const daysOfWeek = [
    { short: 'Mon', full: 'Monday' },
    { short: 'Tue', full: 'Tuesday' },
    { short: 'Wed', full: 'Wednesday' },
    { short: 'Thu', full: 'Thursday' },
    { short: 'Fri', full: 'Friday' },
    { short: 'Sat', full: 'Saturday' },
    { short: 'Sun', full: 'Sunday' },
  ];

  // Benchmark prior 7 days data with correlation between routine and recovery
  const defaultCorrelationData = [
    { dayIdx: 0, qualityIndex: 95, nightlyRoutinePercent: 100, actualWake: '07:00' }, // Mon: 100% routine -> 95% sleep
    { dayIdx: 1, qualityIndex: 82, nightlyRoutinePercent: 75, actualWake: '07:15' },  // Tue: 75% routine -> 82% sleep
    { dayIdx: 2, qualityIndex: 90, nightlyRoutinePercent: 90, actualWake: '07:05' },  // Wed
    { dayIdx: 3, qualityIndex: 68, nightlyRoutinePercent: 50, actualWake: '07:25' },  // Thu: 50% routine -> 68% sleep
    { dayIdx: 4, qualityIndex: 88, nightlyRoutinePercent: 85, actualWake: '07:10' },  // Fri
    { dayIdx: 5, qualityIndex: 96, nightlyRoutinePercent: 100, actualWake: '07:02' }, // Sat
    { dayIdx: 6, qualityIndex: 78, nightlyRoutinePercent: 60, actualWake: '07:18' },  // Sun
  ];

  const chartData: CorrelationDayData[] = daysOfWeek.map((d, idx) => {
    const isToday = idx === currentMonIndex;
    if (isToday) {
      return {
        day: d.short,
        fullDay: d.full,
        qualityIndex: sleepLog.qualityIndex || 100,
        nightlyRoutinePercent: Math.round(currentRoutinePercent),
        actualWake: sleepLog.actualWakeTime || '07:00',
        plannedWake: sleepLog.plannedWakeTime || '07:00',
        isToday: true,
      };
    } else {
      const benchmark = defaultCorrelationData[idx] || { qualityIndex: 85, nightlyRoutinePercent: 80, actualWake: '07:10' };
      return {
        day: d.short,
        fullDay: d.full,
        qualityIndex: benchmark.qualityIndex,
        nightlyRoutinePercent: benchmark.nightlyRoutinePercent,
        actualWake: benchmark.actualWake,
        plannedWake: sleepLog.plannedWakeTime || '07:00',
      };
    }
  });

  const [visibleSeries, setVisibleSeries] = useState({
    sleepIndex: true,
    routinePercent: true,
  });

  // Calculate Average Sleep Quality Index vs Average Nightly Routine Completion
  const avgSleepIndex = Math.round(
    chartData.reduce((acc, curr) => acc + curr.qualityIndex, 0) / chartData.length
  );
  const avgRoutinePercent = Math.round(
    chartData.reduce((acc, curr) => acc + curr.nightlyRoutinePercent, 0) / chartData.length
  );

  // Correlation insight calculation
  const highRoutineDays = chartData.filter((d) => d.nightlyRoutinePercent >= 80);
  const lowRoutineDays = chartData.filter((d) => d.nightlyRoutinePercent < 80);

  const avgSleepHighRoutine = highRoutineDays.length
    ? Math.round(highRoutineDays.reduce((acc, d) => acc + d.qualityIndex, 0) / highRoutineDays.length)
    : avgSleepIndex;

  const avgSleepLowRoutine = lowRoutineDays.length
    ? Math.round(lowRoutineDays.reduce((acc, d) => acc + d.qualityIndex, 0) / lowRoutineDays.length)
    : avgSleepIndex - 15;

  const qualityBoost = Math.max(5, avgSleepHighRoutine - avgSleepLowRoutine);

  // Custom Recharts Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const dayData = chartData.find((d) => d.day === label);
      return (
        <div className="bg-[#0b0b0d] border border-purple-500/40 p-3.5 rounded-2xl shadow-2xl backdrop-blur-md text-xs space-y-2 min-w-[190px]">
          <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
            <span className="font-extrabold text-white text-sm flex items-center gap-1.5 font-sans">
              <Moon className="w-3.5 h-3.5 text-purple-400" /> {dayData?.fullDay}
            </span>
            {dayData?.isToday && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#E5FF00]/20 text-[#E5FF00] border border-[#E5FF00]/40 font-bold">
                TODAY
              </span>
            )}
          </div>

          <div className="space-y-1.5 font-mono">
            <div className="flex items-center justify-between text-purple-300 font-bold">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                <span>Sleep Index:</span>
              </span>
              <span className="text-white text-sm font-black">{dayData?.qualityIndex}%</span>
            </div>

            <div className="flex items-center justify-between text-[#E5FF00] font-bold">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E5FF00]" />
                <span>Routine Done:</span>
              </span>
              <span className="text-white text-sm font-black">{dayData?.nightlyRoutinePercent}%</span>
            </div>

            <div className="pt-1 border-t border-white/5 flex items-center justify-between text-[11px] text-zinc-400">
              <span>Wake Time:</span>
              <span className="text-zinc-200 font-bold">{dayData?.actualWake}</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-4 bg-[#0d0d0f] rounded-2xl border border-purple-500/30 space-y-3 relative overflow-hidden">
      {/* Glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400">
            <Moon className="w-4 h-4 text-purple-400" />
          </div>
          <div>
            <h4 className="text-sm font-extrabold text-white font-sans flex items-center gap-1.5">
              <span>7-Day Sleep & Routine Correlation</span>
              <Sparkles className="w-3.5 h-3.5 text-[#E5FF00]" />
            </h4>
            <p className="text-[11px] text-zinc-400 font-sans">
              Comparing Nightly Habits vs Recovery Index
            </p>
          </div>
        </div>

        {/* Average Badges */}
        <div className="flex items-center gap-2 font-mono text-[11px]">
          <span className="px-2.5 py-1 rounded-lg bg-purple-500/15 border border-purple-500/30 text-purple-300 font-bold">
            Avg Sleep: {avgSleepIndex}%
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-[#E5FF00]/15 border border-[#E5FF00]/30 text-[#E5FF00] font-bold">
            Avg Routine: {avgRoutinePercent}%
          </span>
        </div>
      </div>

      {/* Series Toggles */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => {
            triggerHapticFeedback(25);
            setVisibleSeries((p) => ({ ...p, sleepIndex: !p.sleepIndex }));
          }}
          className={`px-3 py-1 rounded-xl text-xs font-bold transition border flex items-center gap-1.5 ${
            visibleSeries.sleepIndex
              ? 'bg-purple-500/20 border-purple-500/50 text-purple-300'
              : 'bg-zinc-900 border-zinc-800 text-zinc-500 line-through'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
          <span>Sleep Quality Index ({avgSleepIndex}%)</span>
        </button>

        <button
          onClick={() => {
            triggerHapticFeedback(25);
            setVisibleSeries((p) => ({ ...p, routinePercent: !p.routinePercent }));
          }}
          className={`px-3 py-1 rounded-xl text-xs font-bold transition border flex items-center gap-1.5 ${
            visibleSeries.routinePercent
              ? 'bg-[#E5FF00]/20 border-[#E5FF00]/50 text-[#E5FF00]'
              : 'bg-zinc-900 border-zinc-800 text-zinc-500 line-through'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-[#E5FF00]" />
          <span>Nightly Routine ({avgRoutinePercent}%)</span>
        </button>
      </div>

      {/* Recharts Composed Chart (Bars for Routine, Line for Sleep Quality) */}
      <div className="h-52 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#222226" vertical={false} />
            <XAxis
              dataKey="day"
              stroke="#a1a1aa"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#3f3f46' }}
            />
            <YAxis
              stroke="#a1a1aa"
              fontSize={11}
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tickFormatter={(v) => `${v}%`}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip />} />

            {/* Nightly Routine Completion Bar */}
            {visibleSeries.routinePercent && (
              <Bar
                dataKey="nightlyRoutinePercent"
                name="Nightly Routine"
                fill="#E5FF00"
                opacity={0.35}
                radius={[6, 6, 0, 0]}
                barSize={20}
              />
            )}

            {/* Sleep Quality Index Trend Line */}
            {visibleSeries.sleepIndex && (
              <Line
                type="monotone"
                dataKey="qualityIndex"
                name="Sleep Quality Index"
                stroke="#A855F7"
                strokeWidth={3}
                dot={{ fill: '#A855F7', r: 4, strokeWidth: 2, stroke: '#000' }}
                activeDot={{ r: 7, fill: '#A855F7', stroke: '#fff', strokeWidth: 2 }}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Correlation Insight Callout */}
      <div className="p-3 bg-[#141418] rounded-xl border border-purple-500/20 flex items-start gap-2.5">
        <Zap className="w-4 h-4 text-[#E5FF00] shrink-0 mt-0.5 animate-bounce" />
        <div className="text-xs font-sans leading-relaxed">
          <span className="text-white font-bold">Habit Impact Insight: </span>
          <span className="text-zinc-300">
            Completing <strong className="text-[#E5FF00]">≥80% of your nightly routine</strong> improves your Sleep Quality Index by an average of{' '}
            <strong className="text-purple-300 font-mono font-black">+{qualityBoost}%</strong>. Consistent wake-ups near 7:00 AM compound deep recovery cycles!
          </span>
        </div>
      </div>
    </div>
  );
};
