import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Check,
  Plus,
  Clock,
  MapPin,
  Edit2,
  Trash2,
  Sun,
  GraduationCap,
  UtensilsCrossed,
  Dumbbell,
  Moon,
  Coffee,
  BookOpen,
  Home,
  Sparkles,
  Soup,
  Laptop,
} from 'lucide-react';
import { RoutineItem, RoutineCategory } from '../types';
import { formatTime12h, isTaskActiveNow } from '../utils/timeHelpers';

interface DailyRoutineListProps {
  routines: RoutineItem[];
  onToggleComplete: (id: string) => void;
  onAddTask: () => void;
  onEditTask: (task: RoutineItem) => void;
  onDeleteTask: (id: string) => void;
}

export const DailyRoutineList: React.FC<DailyRoutineListProps> = ({
  routines,
  onToggleComplete,
  onAddTask,
  onEditTask,
  onDeleteTask,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'All Schedule' },
    { id: 'morning', label: 'Morning' },
    { id: 'college', label: 'College' },
    { id: 'fitness', label: 'Gym & Fitness' },
    { id: 'meal', label: 'Meals' },
    { id: 'night', label: 'Night' },
  ];

  const handleToggle = (id: string, currentStatus: boolean) => {
    if (!currentStatus) {
      // Fire festive celebration confetti!
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#39FF14', '#00F0FF', '#FF0055', '#FFB800'],
      });
    }
    onToggleComplete(id);
  };

  const filteredRoutines = routines.filter((r) => {
    if (selectedCategory === 'all') return true;
    return r.category === selectedCategory;
  });

  const getCategoryIcon = (cat: RoutineCategory) => {
    switch (cat) {
      case 'morning':
        return <Sun className="w-4 h-4 text-amber-400" />;
      case 'college':
        return <GraduationCap className="w-4 h-4 text-cyan-400" />;
      case 'fitness':
        return <Dumbbell className="w-4 h-4 text-green-400" />;
      case 'meal':
        return <UtensilsCrossed className="w-4 h-4 text-rose-400" />;
      case 'night':
        return <Moon className="w-4 h-4 text-purple-400" />;
      default:
        return <Clock className="w-4 h-4 text-zinc-400" />;
    }
  };

  return (
    <div className="fitness-card p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <span>Mohammed's Schedule</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300 font-mono">
              {routines.filter((r) => r.completed).length}/{routines.length} Done
            </span>
          </h2>
          <p className="text-xs text-zinc-400">Daily routine tailored for college, hostel & gym</p>
        </div>

        <button
          onClick={onAddTask}
          className="p-2 rounded-xl bg-green-500/20 border border-green-500/40 text-green-400 hover:bg-green-500/30 transition flex items-center gap-1.5 text-xs font-semibold"
        >
          <Plus className="w-4 h-4" />
          <span>Add Task</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              selectedCategory === cat.id
                ? 'bg-zinc-100 text-black shadow-md shadow-white/10'
                : 'bg-zinc-900/80 text-zinc-400 border border-zinc-800 hover:text-white'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Routine Tasks Timeline */}
      <div className="space-y-3 pt-1">
        {filteredRoutines.map((task) => {
          const active = isTaskActiveNow(task.startTime, task.endTime);

          return (
            <div
              key={task.id}
              className={`p-3.5 rounded-2xl transition-all relative overflow-hidden ${
                task.completed
                  ? 'bg-zinc-900/40 border border-zinc-800/80 opacity-75'
                  : active
                  ? 'bg-gradient-to-r from-zinc-900 via-zinc-900/90 to-zinc-900 border-2 border-green-500/50 glow-green-sm'
                  : 'bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                {/* Custom Checkbox */}
                <button
                  onClick={() => handleToggle(task.id, task.completed)}
                  className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                    task.completed
                      ? 'bg-green-500 text-black font-bold shadow-[0_0_8px_#39FF14]'
                      : 'border-2 border-zinc-600 hover:border-green-400'
                  }`}
                >
                  {task.completed && <Check className="w-4 h-4 stroke-[3]" />}
                </button>

                {/* Task Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-sm font-bold tracking-tight ${
                        task.completed ? 'line-through text-zinc-500' : 'text-white'
                      }`}
                    >
                      {task.title}
                    </span>

                    {active && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 border border-green-500/40 font-mono flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                        ACTIVE NOW
                      </span>
                    )}
                  </div>

                  {/* Time & Location */}
                  <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-zinc-400 font-mono">
                    <span className="flex items-center gap-1 text-zinc-300">
                      <Clock className="w-3 h-3 text-green-400" />
                      {formatTime12h(task.startTime)} - {formatTime12h(task.endTime)}
                    </span>

                    {task.location && (
                      <span className="flex items-center gap-1 text-zinc-400">
                        <MapPin className="w-3 h-3 text-rose-400" />
                        {task.location}
                      </span>
                    )}
                  </div>

                  {task.details && (
                    <p className="mt-1.5 text-xs text-zinc-400 leading-normal">
                      {task.details}
                    </p>
                  )}
                </div>

                {/* Action buttons */}
                <div className="flex items-center space-x-1 opacity-80 hover:opacity-100">
                  <button
                    onClick={() => onEditTask(task)}
                    className="p-1.5 text-zinc-500 hover:text-white transition rounded-lg hover:bg-zinc-800"
                    title="Edit task"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteTask(task.id)}
                    className="p-1.5 text-zinc-500 hover:text-rose-400 transition rounded-lg hover:bg-zinc-800"
                    title="Delete task"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {filteredRoutines.length === 0 && (
          <div className="text-center py-8 text-zinc-500 text-xs">
            No routines found in this category. Click "+ Add Task" to create one!
          </div>
        )}
      </div>
    </div>
  );
};
