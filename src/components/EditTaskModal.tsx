import React, { useState, useEffect } from 'react';
import { X, Clock, MapPin, Tag } from 'lucide-react';
import { RoutineItem, RoutineCategory } from '../types';

interface EditTaskModalProps {
  isOpen: boolean;
  task: RoutineItem | null;
  onSave: (task: RoutineItem) => void;
  onClose: () => void;
}

export const EditTaskModal: React.FC<EditTaskModalProps> = ({
  isOpen,
  task,
  onSave,
  onClose,
}) => {
  const [title, setTitle] = useState<string>('');
  const [startTime, setStartTime] = useState<string>('08:00');
  const [endTime, setEndTime] = useState<string>('09:00');
  const [category, setCategory] = useState<RoutineCategory>('personal');
  const [location, setLocation] = useState<string>('');
  const [details, setDetails] = useState<string>('');

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setStartTime(task.startTime);
      setEndTime(task.endTime);
      setCategory(task.category);
      setLocation(task.location || '');
      setDetails(task.details || '');
    } else {
      setTitle('');
      setStartTime('08:00');
      setEndTime('09:00');
      setCategory('personal');
      setLocation('');
      setDetails('');
    }
  }, [task, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const savedTask: RoutineItem = {
      id: task ? task.id : `task-${Date.now()}`,
      title: title.trim(),
      startTime,
      endTime,
      category,
      location: location.trim() || undefined,
      details: details.trim() || undefined,
      completed: task ? task.completed : false,
      targetMinutes: 60,
      iconName: 'Clock',
    };

    onSave(savedTask);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 w-full max-w-md space-y-4 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <h3 className="text-base font-bold text-white tracking-tight">
            {task ? 'Edit Schedule Task' : 'Add New Schedule Task'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-zinc-400 block mb-1 font-semibold">Task Name</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. College Morning Class, Evening Gym, Study"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-green-400"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-400 block mb-1 font-semibold flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-green-400" /> Start Time
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-green-400 font-mono"
                required
              />
            </div>

            <div>
              <label className="text-xs text-zinc-400 block mb-1 font-semibold flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-rose-400" /> End Time
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-green-400 font-mono"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-400 block mb-1 font-semibold flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-amber-400" /> Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as RoutineCategory)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-green-400"
              >
                <option value="morning">Morning</option>
                <option value="college">College</option>
                <option value="fitness">Gym & Fitness</option>
                <option value="meal">Meal</option>
                <option value="night">Night</option>
                <option value="personal">Personal</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-zinc-400 block mb-1 font-semibold flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" /> Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Hostel, Gym, Class"
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-green-400"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-zinc-400 block mb-1 font-semibold">Notes / Instructions</label>
            <textarea
              rows={2}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="e.g. Pre-workout snack, homework assignments, hydration target..."
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-green-400 resize-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-zinc-800 text-zinc-300 font-semibold text-xs hover:bg-zinc-700 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-black font-bold text-xs hover:opacity-95 transition"
            >
              Save Schedule
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
