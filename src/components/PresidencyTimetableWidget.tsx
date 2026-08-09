import React, { useState } from 'react';
import { GraduationCap, Clock, MapPin, UserCheck, CalendarDays, CheckCircle2, BookOpen, Layers } from 'lucide-react';
import { PRESIDENCY_TIMETABLE } from '../data/defaultData';
import { CollegeClassSlot } from '../types';
import { formatTime12h } from '../utils/timeHelpers';

export const PresidencyTimetableWidget: React.FC = () => {
  const days: ('Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri')[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  
  // Default to current weekday or Mon if weekend
  const getTodayCode = (): 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' => {
    const dayNum = new Date().getDay();
    switch (dayNum) {
      case 1: return 'Mon';
      case 2: return 'Tue';
      case 3: return 'Wed';
      case 4: return 'Thu';
      case 5: return 'Fri';
      default: return 'Mon';
    }
  };

  const [activeDay, setActiveDay] = useState<'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri'>(getTodayCode());
  const [completedClasses, setCompletedClasses] = useState<Record<string, boolean>>({});

  const daySchedule = PRESIDENCY_TIMETABLE.filter((slot) => slot.day === activeDay);

  const toggleClassDone = (id: string) => {
    setCompletedClasses((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="fitness-card p-5 relative overflow-hidden border-2 border-cyan-500/30 glow-cyan">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-36 h-36 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
            <GraduationCap className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-white tracking-tight flex flex-wrap items-center gap-2 font-sans">
              <span>College Class Timetable</span>
              <span className="text-[11px] font-black text-yellow-400 tracking-widest uppercase text-glow-yellow font-sans">
                HARD WORK BEATS TALENT
              </span>
            </h3>
            <p className="text-xs text-zinc-400 font-medium">Mohammed's Daily Academic Schedule</p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-xs font-mono font-bold text-cyan-400">08:50 – 16:15</span>
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">Campus Hours</p>
        </div>
      </div>

      {/* Day Selector Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-zinc-900 rounded-2xl border border-zinc-800 mb-4">
        {days.map((day) => {
          const isSelected = activeDay === day;
          return (
            <button
              key={day}
              onClick={() => setActiveDay(day)}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                isSelected
                  ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-black shadow-md shadow-cyan-500/20 scale-100'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-800/80'
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>

      {/* Class Schedule Cards List */}
      <div className="space-y-3">
        {daySchedule.length === 0 ? (
          <div className="p-4 text-center text-xs text-zinc-500 bg-zinc-900/50 rounded-2xl border border-zinc-800">
            No lectures scheduled for {activeDay}. Enjoy your study/rest time!
          </div>
        ) : (
          daySchedule.map((slot) => {
            const isDone = completedClasses[slot.id];
            return (
              <div
                key={slot.id}
                className={`p-3.5 rounded-2xl border transition-all ${
                  isDone
                    ? 'bg-zinc-900/40 border-zinc-800 opacity-60'
                    : 'bg-zinc-900/90 border-cyan-500/20 hover:border-cyan-500/50'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-300 font-bold border border-cyan-500/20">
                        Slot {slot.slotNumber}
                      </span>
                      <span className="text-xs font-mono font-semibold text-zinc-300 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-cyan-400" />
                        {formatTime12h(slot.startTime)} – {formatTime12h(slot.endTime)}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                      <span>{slot.subjectCode}: {slot.subjectName}</span>
                    </h4>

                    <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-zinc-400 font-medium">
                      <span className="flex items-center gap-1 text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-md border border-rose-500/20">
                        <MapPin className="w-3 h-3" />
                        {slot.roomNo}
                      </span>
                      <span className="flex items-center gap-1 text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                        <UserCheck className="w-3 h-3" />
                        {slot.faculty}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleClassDone(slot.id)}
                    className={`p-2 rounded-xl transition ${
                      isDone
                        ? 'bg-green-500/20 text-green-400 border border-green-500/40'
                        : 'bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700'
                    }`}
                    title={isDone ? 'Marked Attended' : 'Mark Attended'}
                  >
                    <CheckCircle2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-sans">
        <span className="text-yellow-400 font-black tracking-widest text-glow-yellow uppercase">
          HARD WORK BEATS TALENT
        </span>
        <span className="text-zinc-500 font-mono">College Schedule</span>
      </div>
    </div>
  );
};
