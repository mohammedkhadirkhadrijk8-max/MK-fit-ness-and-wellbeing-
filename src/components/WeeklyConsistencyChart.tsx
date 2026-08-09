import React, { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { TrendingUp, Award, Calendar, RefreshCw } from 'lucide-react';

interface WeeklyConsistencyChartProps {
  currentRoutinePercent: number;
  currentGymPercent: number;
  currentWaterPercent: number;
}

interface DayData {
  day: string;
  fullDay: string;
  routine: number; // percentage 0-100
  gym: number; // percentage 0-100
  hydration: number; // percentage 0-100
  isToday?: boolean;
}

export const WeeklyConsistencyChart: React.FC<WeeklyConsistencyChartProps> = ({
  currentRoutinePercent,
  currentGymPercent,
  currentWaterPercent,
}) => {
  // Determine current day of week (0 = Sun, 1 = Mon, ..., 6 = Sat)
  const todayIdx = new Date().getDay(); 
  // Map JS day (0=Sun) to Mon-indexed week
  // Mon=0, Tue=1, Wed=2, Thu=3, Fri=4, Sat=5, Sun=6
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

  // Past day benchmark baseline data
  const defaultPastScores = [
    { routine: 85, gym: 100, hydration: 90 }, // Mon
    { routine: 92, gym: 80, hydration: 100 }, // Tue
    { routine: 78, gym: 100, hydration: 85 }, // Wed
    { routine: 95, gym: 90, hydration: 95 },  // Thu
    { routine: 88, gym: 70, hydration: 100 }, // Fri
    { routine: 100, gym: 100, hydration: 90 },// Sat
    { routine: 80, gym: 85, hydration: 80 },  // Sun
  ];

  const chartData: DayData[] = daysOfWeek.map((d, idx) => {
    const isToday = idx === currentMonIndex;
    if (isToday) {
      return {
        day: d.short,
        fullDay: d.full,
        routine: Math.round(currentRoutinePercent),
        gym: Math.round(currentGymPercent),
        hydration: Math.round(currentWaterPercent),
        isToday: true,
      };
    } else if (idx < currentMonIndex) {
      // Past day in current week
      return {
        day: d.short,
        fullDay: d.full,
        routine: defaultPastScores[idx].routine,
        gym: defaultPastScores[idx].gym,
        hydration: defaultPastScores[idx].hydration,
      };
    } else {
      // Future day projection target
      return {
        day: d.short,
        fullDay: d.full,
        routine: defaultPastScores[idx].routine,
        gym: defaultPastScores[idx].gym,
        hydration: defaultPastScores[idx].hydration,
      };
    }
  });

  const [visibleSeries, setVisibleSeries] = useState({
    routine: true,
    gym: true,
    hydration: true,
  });

  const toggleSeries = (key: 'routine' | 'gym' | 'hydration') => {
    setVisibleSeries((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Calculate averages
  const avgRoutine = Math.round(
    chartData.reduce((acc, curr) => acc + curr.routine, 0) / chartData.length
  );
  const avgGym = Math.round(
    chartData.reduce((acc, curr) => acc + curr.gym, 0) / chartData.length
  );
  const avgHydration = Math.round(
    chartData.reduce((acc, curr) => acc + curr.hydration, 0) / chartData.length
  );
  const overallAvg = Math.round((avgRoutine + avgGym + avgHydration) / 3);

  // Custom Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const dayInfo = chartData.find((d) => d.day === label);
      return (
        <div className="bg-zinc-900/95 border border-zinc-700/80 p-3 rounded-xl shadow-xl backdrop-blur-md font-sans text-xs space-y-2 min-w-[170px]">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-1.5 font-extrabold text-white">
            <span>{dayInfo?.fullDay || label}</span>
            {dayInfo?.isToday && (
              <span className="text-[10px] px-2 py-0.5 rounded bg-green-500/20 text-green-300 font-mono border border-green-500/40">
                TODAY
              </span>
            )}
          </div>
          <div className="space-y-1">
            {payload.map((entry: any, index: number) => (
              <div key={index} className="flex items-center justify-between font-mono">
                <span className="flex items-center gap-1.5" style={{ color: entry.color }}>
                  <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: entry.color }} />
                  <span className="font-bold">{entry.name}:</span>
                </span>
                <span className="font-black text-white">{entry.value}%</span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="fitness-card p-5 border border-white/10 relative overflow-hidden bg-[#141416]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-[#E5FF00]/10 border border-[#E5FF00]/30 flex items-center justify-center text-[#E5FF00]">
            <TrendingUp className="w-5 h-5 text-[#E5FF00]" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-white tracking-tight flex items-center gap-2 font-sans">
              <span>Weekly Consistency Trends</span>
            </h3>
            <p className="text-xs text-zinc-400 font-medium">Daily completion rates across routine, gym & hydration</p>
          </div>
        </div>

        {/* Overall Score Badge */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E5FF00]/10 border border-[#E5FF00]/30">
          <Award className="w-4 h-4 text-[#E5FF00]" />
          <span className="text-xs font-mono font-black text-[#E5FF00]">
            {overallAvg}% Weekly Avg
          </span>
        </div>
      </div>

      {/* Interactive Legend / Toggles */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <button
          onClick={() => toggleSeries('routine')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
            visibleSeries.routine
              ? 'bg-[#E5FF00]/15 border-[#E5FF00]/40 text-[#E5FF00]'
              : 'bg-zinc-900/80 border-zinc-800 text-zinc-500 line-through'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-[#E5FF00]" />
          <span>Routine ({avgRoutine}%)</span>
        </button>

        <button
          onClick={() => toggleSeries('gym')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
            visibleSeries.gym
              ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
              : 'bg-zinc-900/80 border-zinc-800 text-zinc-500 line-through'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-[#00F0FF]" />
          <span>Gym ({avgGym}%)</span>
        </button>

        <button
          onClick={() => toggleSeries('hydration')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
            visibleSeries.hydration
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              : 'bg-zinc-900/80 border-zinc-800 text-zinc-500 line-through'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
          <span>Hydration ({avgHydration}%)</span>
        </button>
      </div>

      {/* Recharts Line Chart Container */}
      <div className="h-60 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
              tickFormatter={(val) => `${val}%`}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip />} />

            {visibleSeries.routine && (
              <Line
                type="monotone"
                dataKey="routine"
                name="Routine"
                stroke="#E5FF00"
                strokeWidth={3}
                dot={{ fill: '#E5FF00', r: 4, strokeWidth: 2, stroke: '#000' }}
                activeDot={{ r: 7, fill: '#E5FF00', stroke: '#fff', strokeWidth: 2 }}
              />
            )}

            {visibleSeries.gym && (
              <Line
                type="monotone"
                dataKey="gym"
                name="Gym"
                stroke="#00F0FF"
                strokeWidth={3}
                dot={{ fill: '#00F0FF', r: 4, strokeWidth: 2, stroke: '#000' }}
                activeDot={{ r: 7, fill: '#00F0FF', stroke: '#fff', strokeWidth: 2 }}
              />
            )}

            {visibleSeries.hydration && (
              <Line
                type="monotone"
                dataKey="hydration"
                name="Hydration"
                stroke="#10B981"
                strokeWidth={3}
                dot={{ fill: '#10B981', r: 4, strokeWidth: 2, stroke: '#000' }}
                activeDot={{ r: 7, fill: '#10B981', stroke: '#fff', strokeWidth: 2 }}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Footer Info */}
      <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-sans text-zinc-400">
        <span className="flex items-center gap-1 font-black text-[#E5FF00] tracking-widest uppercase">
          HARD WORK BEATS TALENT
        </span>
        <span className="font-mono text-zinc-500">7-Day Consistency Monitor</span>
      </div>
    </div>
  );
};
