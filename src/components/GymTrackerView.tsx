import React, { useState, useEffect } from 'react';
import {
  Dumbbell,
  Plus,
  Check,
  Timer,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Flame,
  ChevronDown,
  ChevronUp,
  Trash2,
} from 'lucide-react';
import { WorkoutSession, GymExercise, GymExerciseSet } from '../types';

interface GymTrackerViewProps {
  workout: WorkoutSession;
  onUpdateWorkout: (updated: WorkoutSession) => void;
}

export const GymTrackerView: React.FC<GymTrackerViewProps> = ({
  workout,
  onUpdateWorkout,
}) => {
  // Rest timer state
  const [timerSeconds, setTimerSeconds] = useState<number>(0);
  const [timerActive, setTimerActive] = useState<boolean>(false);
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);

  // New exercise modal state
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newExName, setNewExName] = useState<string>('');
  const [newExCategory, setNewExCategory] = useState<GymExercise['category']>('Chest');

  useEffect(() => {
    let interval: any = null;
    if (timerActive && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0 && timerActive) {
      setTimerActive(false);
    }
    return () => clearInterval(interval);
  }, [timerActive, timerSeconds]);

  const startRestTimer = (seconds: number) => {
    setTimerSeconds(seconds);
    setTimerActive(true);
  };

  const handleToggleSet = (exerciseId: string, setIndex: number) => {
    const updatedExercises = workout.exercises.map((ex) => {
      if (ex.id !== exerciseId) return ex;
      const updatedSets = ex.sets.map((s, idx) => {
        if (idx !== setIndex) return s;
        const newCompleted = !s.completed;
        if (newCompleted) {
          startRestTimer(60); // auto start 60s rest timer on set completion!
        }
        return { ...s, completed: newCompleted };
      });
      return { ...ex, sets: updatedSets };
    });

    // Check if workout is overall complete
    const totalSets = updatedExercises.flatMap((e) => e.sets);
    const completedSets = totalSets.filter((s) => s.completed);
    const isFinished = totalSets.length > 0 && completedSets.length === totalSets.length;

    onUpdateWorkout({
      ...workout,
      exercises: updatedExercises,
      completed: isFinished,
    });
  };

  const handleAddSet = (exerciseId: string) => {
    const updatedExercises = workout.exercises.map((ex) => {
      if (ex.id !== exerciseId) return ex;
      const lastSet = ex.sets[ex.sets.length - 1];
      const newSet: GymExerciseSet = {
        setNumber: ex.sets.length + 1,
        weightKg: lastSet ? lastSet.weightKg : 20,
        reps: lastSet ? lastSet.reps : 10,
        completed: false,
      };
      return { ...ex, sets: [...ex.sets, newSet] };
    });

    onUpdateWorkout({ ...workout, exercises: updatedExercises });
  };

  const handleSetWeightRepChange = (
    exerciseId: string,
    setIndex: number,
    field: 'weightKg' | 'reps',
    val: number
  ) => {
    const updatedExercises = workout.exercises.map((ex) => {
      if (ex.id !== exerciseId) return ex;
      const updatedSets = ex.sets.map((s, idx) => {
        if (idx !== setIndex) return s;
        return { ...s, [field]: Math.max(0, val) };
      });
      return { ...ex, sets: updatedSets };
    });

    onUpdateWorkout({ ...workout, exercises: updatedExercises });
  };

  const handleAddNewExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExName.trim()) return;

    const newExercise: GymExercise = {
      id: `ex-${Date.now()}`,
      name: newExName.trim(),
      category: newExCategory,
      sets: [
        { setNumber: 1, weightKg: 20, reps: 10, completed: false },
        { setNumber: 2, weightKg: 25, reps: 10, completed: false },
        { setNumber: 3, weightKg: 30, reps: 8, completed: false },
      ],
    };

    onUpdateWorkout({
      ...workout,
      exercises: [...workout.exercises, newExercise],
    });

    setNewExName('');
    setShowAddModal(false);
  };

  const handleDeleteExercise = (exerciseId: string) => {
    const updated = workout.exercises.filter((ex) => ex.id !== exerciseId);
    onUpdateWorkout({ ...workout, exercises: updated });
  };

  // Compute Volume & Stats
  const totalVolume = workout.exercises.reduce((acc, ex) => {
    return (
      acc +
      ex.sets.reduce((setAcc, s) => (s.completed ? setAcc + s.weightKg * s.reps : setAcc), 0)
    );
  }, 0);

  const totalSetsCount = workout.exercises.flatMap((e) => e.sets).length;
  const completedSetsCount = workout.exercises.flatMap((e) => e.sets).filter((s) => s.completed).length;

  return (
    <div className="space-y-4">
      {/* Gym Banner Card */}
      <div className="fitness-card p-5 relative overflow-hidden border-2 border-green-500/40 glow-green">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-green-500/20 border border-green-500/40 flex items-center justify-center text-green-400">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">{workout.name}</h2>
              <p className="text-xs text-green-400 font-mono">5:00 PM – 7:00 PM Evening Gym Session</p>
            </div>
          </div>

          <span
            className={`text-xs font-bold px-3 py-1 rounded-full border ${
              workout.completed
                ? 'bg-green-500 text-black border-green-400 shadow-[0_0_10px_#39FF14]'
                : 'bg-zinc-800 text-green-400 border-green-500/30'
            }`}
          >
            {workout.completed ? 'Workout Done ✓' : 'In Progress'}
          </span>
        </div>

        {/* Workout Key Metrics */}
        <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/10 text-center font-mono">
          <div className="p-2 rounded-xl bg-black/50 border border-white/5">
            <div className="text-xs text-zinc-400">VOLUME</div>
            <div className="text-base font-extrabold text-green-400">{totalVolume} kg</div>
          </div>
          <div className="p-2 rounded-xl bg-black/50 border border-white/5">
            <div className="text-xs text-zinc-400">SETS</div>
            <div className="text-base font-extrabold text-white">
              {completedSetsCount}/{totalSetsCount}
            </div>
          </div>
          <div className="p-2 rounded-xl bg-black/50 border border-white/5">
            <div className="text-xs text-zinc-400">TARGET</div>
            <div className="text-base font-extrabold text-cyan-400">{workout.durationMinutes}m</div>
          </div>
        </div>
      </div>

      {/* Rest Timer Floating Widget */}
      <div className="fitness-card p-3 flex items-center justify-between bg-zinc-900/90 border-green-500/30">
        <div className="flex items-center gap-2">
          <Timer className={`w-5 h-5 ${timerActive ? 'text-green-400 animate-pulse' : 'text-zinc-500'}`} />
          <div>
            <span className="text-xs font-bold text-white block">REST TIMER</span>
            <span className="text-xs text-zinc-400 font-mono">
              {timerActive ? `${timerSeconds}s remaining` : 'Select rest interval'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {[30, 60, 90].map((sec) => (
            <button
              key={sec}
              onClick={() => startRestTimer(sec)}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition ${
                timerActive && timerSeconds === sec
                  ? 'bg-green-500 text-black shadow-[0_0_8px_#39FF14]'
                  : 'bg-zinc-800 text-zinc-300 border border-zinc-700 hover:text-white'
              }`}
            >
              {sec}s
            </button>
          ))}
          {timerActive && (
            <button
              onClick={() => setTimerActive(false)}
              className="p-1 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Exercises List Header */}
      <div className="flex items-center justify-between px-1">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
          Exercises ({workout.exercises.length})
        </h3>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-3 py-1.5 rounded-xl bg-green-500/20 border border-green-500/40 text-green-400 hover:bg-green-500/30 transition text-xs font-bold flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Exercise</span>
        </button>
      </div>

      {/* Exercise Cards */}
      <div className="space-y-3">
        {workout.exercises.map((exercise) => (
          <div
            key={exercise.id}
            className="fitness-card p-4 space-y-3 bg-zinc-900/80 border-zinc-800"
          >
            {/* Exercise Title Bar */}
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2">
              <div>
                <span className="text-xs font-bold text-green-400 font-mono uppercase tracking-wider block">
                  {exercise.category}
                </span>
                <h4 className="text-base font-bold text-white">{exercise.name}</h4>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleAddSet(exercise.id)}
                  className="px-2.5 py-1 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-300 hover:text-white text-xs font-semibold flex items-center gap-1"
                >
                  <Plus className="w-3 h-3 text-green-400" /> +Set
                </button>
                <button
                  onClick={() => handleDeleteExercise(exercise.id)}
                  className="p-1 text-zinc-500 hover:text-rose-400 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Sets Table */}
            <div className="space-y-2">
              <div className="grid grid-cols-12 text-[10px] font-mono text-zinc-500 uppercase tracking-wider px-2">
                <span className="col-span-2">SET</span>
                <span className="col-span-4 text-center">WEIGHT (KG)</span>
                <span className="col-span-4 text-center">REPS</span>
                <span className="col-span-2 text-right">DONE</span>
              </div>

              {exercise.sets.map((set, idx) => (
                <div
                  key={idx}
                  className={`grid grid-cols-12 items-center p-2 rounded-xl transition ${
                    set.completed
                      ? 'bg-green-500/10 border border-green-500/30'
                      : 'bg-zinc-800/60 border border-zinc-700/50'
                  }`}
                >
                  <span className="col-span-2 text-xs font-mono font-bold text-zinc-300">
                    #{set.setNumber}
                  </span>

                  {/* Weight input */}
                  <div className="col-span-4 flex items-center justify-center gap-1">
                    <button
                      onClick={() =>
                        handleSetWeightRepChange(exercise.id, idx, 'weightKg', set.weightKg - 2.5)
                      }
                      className="w-5 h-5 rounded bg-zinc-700 text-zinc-200 text-xs flex items-center justify-center font-bold"
                    >
                      -
                    </button>
                    <span className="text-xs font-bold font-mono text-white w-10 text-center">
                      {set.weightKg}
                    </span>
                    <button
                      onClick={() =>
                        handleSetWeightRepChange(exercise.id, idx, 'weightKg', set.weightKg + 2.5)
                      }
                      className="w-5 h-5 rounded bg-zinc-700 text-zinc-200 text-xs flex items-center justify-center font-bold"
                    >
                      +
                    </button>
                  </div>

                  {/* Reps input */}
                  <div className="col-span-4 flex items-center justify-center gap-1">
                    <button
                      onClick={() => handleSetWeightRepChange(exercise.id, idx, 'reps', set.reps - 1)}
                      className="w-5 h-5 rounded bg-zinc-700 text-zinc-200 text-xs flex items-center justify-center font-bold"
                    >
                      -
                    </button>
                    <span className="text-xs font-bold font-mono text-white w-8 text-center">
                      {set.reps}
                    </span>
                    <button
                      onClick={() => handleSetWeightRepChange(exercise.id, idx, 'reps', set.reps + 1)}
                      className="w-5 h-5 rounded bg-zinc-700 text-zinc-200 text-xs flex items-center justify-center font-bold"
                    >
                      +
                    </button>
                  </div>

                  {/* Complete button */}
                  <div className="col-span-2 flex justify-end">
                    <button
                      onClick={() => handleToggleSet(exercise.id, idx)}
                      className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
                        set.completed
                          ? 'bg-green-500 text-black shadow-[0_0_8px_#39FF14]'
                          : 'border-2 border-zinc-600 hover:border-green-400'
                      }`}
                    >
                      {set.completed && <Check className="w-4 h-4 stroke-[3]" />}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {exercise.notes && (
              <div className="text-[11px] text-zinc-400 italic bg-black/40 p-2 rounded-lg border border-white/5">
                💡 {exercise.notes}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Modal Add Exercise */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-700 rounded-2xl p-5 w-full max-w-sm space-y-4">
            <h3 className="text-base font-bold text-white">Add New Exercise</h3>
            <form onSubmit={handleAddNewExercise} className="space-y-3">
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Exercise Name</label>
                <input
                  type="text"
                  value={newExName}
                  onChange={(e) => setNewExName(e.target.value)}
                  placeholder="e.g. Barbell Squat, Dumbbell Bicep Curl"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-green-400"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-zinc-400 block mb-1">Body Part Category</label>
                <select
                  value={newExCategory}
                  onChange={(e) => setNewExCategory(e.target.value as any)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-green-400"
                >
                  <option value="Chest">Chest</option>
                  <option value="Back">Back</option>
                  <option value="Legs">Legs</option>
                  <option value="Shoulders">Shoulders</option>
                  <option value="Arms">Arms</option>
                  <option value="Core">Core</option>
                  <option value="Cardio">Cardio</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2 rounded-xl bg-zinc-800 text-zinc-300 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-xl bg-green-500 text-black font-bold text-xs hover:bg-green-400"
                >
                  Add Exercise
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
