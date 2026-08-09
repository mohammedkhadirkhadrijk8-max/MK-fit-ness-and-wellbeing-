/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { HeaderNavbar } from './components/HeaderNavbar';
import { ActivityRings } from './components/ActivityRings';
import { LiveCurrentTaskCard } from './components/LiveCurrentTaskCard';
import { DailyRoutineList } from './components/DailyRoutineList';
import { GymTrackerView } from './components/GymTrackerView';
import { HydrationWidget } from './components/HydrationWidget';
import { StepCalorieWidget } from './components/StepCalorieWidget';
import { PresidencyTimetableWidget } from './components/PresidencyTimetableWidget';
import { WaterReminderBanner } from './components/WaterReminderBanner';
import { ScheduleReminderToast } from './components/ScheduleReminderToast';
import { LiveDaySessionController } from './components/LiveDaySessionController';
import { WorkoutTimerStopwatch } from './components/WorkoutTimerStopwatch';
import { WeeklyConsistencyChart } from './components/WeeklyConsistencyChart';
import { AnalogNeonClock } from './components/AnalogNeonClock';
import { BottomNav, TabType } from './components/BottomNav';
import { EditTaskModal } from './components/EditTaskModal';
import { ProfileSettingsModal } from './components/ProfileSettingsModal';

import { RoutineItem, UserProfile, WorkoutSession, HydrationLog, ActivityStepsLog, SleepLog } from './types';
import { DEFAULT_USER_PROFILE, INITIAL_ROUTINE, INITIAL_WORKOUT_TODAY, INITIAL_HYDRATION, INITIAL_STEPS } from './data/defaultData';
import { isTaskActiveNow } from './utils/timeHelpers';
import { calculateSleepIndex } from './components/ActivityRings';

const INITIAL_SLEEP: SleepLog = {
  plannedWakeTime: '07:00',
  actualWakeTime: '07:00',
  bedTime: '23:00',
  qualityIndex: 100,
  sleepDurationHours: 8.0,
  history: [],
};

export default function App() {
  // LocalStorage state management
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('mk_fitness_profile');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (!parsed.subTitle || parsed.subTitle.includes('Presidency') || parsed.subTitle.includes('Fitness Hub') || parsed.subTitle.includes('5CAI01')) {
          parsed.subTitle = 'HARD WORK BEATS TALENT';
        }
        return parsed;
      } catch {
        return DEFAULT_USER_PROFILE;
      }
    }
    return DEFAULT_USER_PROFILE;
  });

  const [routines, setRoutines] = useState<RoutineItem[]>(() => {
    const saved = localStorage.getItem('mk_fitness_routines');
    return saved ? JSON.parse(saved) : INITIAL_ROUTINE;
  });

  const [workout, setWorkout] = useState<WorkoutSession>(() => {
    const saved = localStorage.getItem('mk_fitness_workout');
    return saved ? JSON.parse(saved) : INITIAL_WORKOUT_TODAY;
  });

  const [hydration, setHydration] = useState<HydrationLog>(() => {
    const saved = localStorage.getItem('mk_fitness_hydration');
    return saved ? JSON.parse(saved) : INITIAL_HYDRATION;
  });

  const [stepsLog, setStepsLog] = useState<ActivityStepsLog>(() => {
    const saved = localStorage.getItem('mk_fitness_steps');
    return saved ? JSON.parse(saved) : INITIAL_STEPS;
  });

  const [sleepLog, setSleepLog] = useState<SleepLog>(() => {
    const saved = localStorage.getItem('mk_fitness_sleep');
    return saved ? JSON.parse(saved) : INITIAL_SLEEP;
  });


  const [activeTab, setActiveTab] = useState<TabType>('rings');

  // Modal States
  const [showEditTaskModal, setShowEditTaskModal] = useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<RoutineItem | null>(null);
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('mk_fitness_profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('mk_fitness_routines', JSON.stringify(routines));
  }, [routines]);

  useEffect(() => {
    localStorage.setItem('mk_fitness_workout', JSON.stringify(workout));
  }, [workout]);

  useEffect(() => {
    localStorage.setItem('mk_fitness_hydration', JSON.stringify(hydration));
  }, [hydration]);

  useEffect(() => {
    localStorage.setItem('mk_fitness_steps', JSON.stringify(stepsLog));
  }, [stepsLog]);

  useEffect(() => {
    localStorage.setItem('mk_fitness_sleep', JSON.stringify(sleepLog));
  }, [sleepLog]);

  const handleUpdateActualWakeTime = (actualTime: string) => {
    const calc = calculateSleepIndex(sleepLog.plannedWakeTime, actualTime);
    setSleepLog((prev) => ({
      ...prev,
      actualWakeTime: actualTime,
      qualityIndex: calc.index,
    }));
  };


  // Routine Handlers
  const handleToggleRoutineComplete = (id: string) => {
    setRoutines((prev) =>
      prev.map((r) => (r.id === id ? { ...r, completed: !r.completed } : r))
    );
  };

  const handleSaveRoutineTask = (task: RoutineItem) => {
    setRoutines((prev) => {
      const exists = prev.some((r) => r.id === task.id);
      if (exists) {
        return prev.map((r) => (r.id === task.id ? task : r));
      }
      return [...prev, task];
    });
  };

  const handleDeleteRoutineTask = (id: string) => {
    setRoutines((prev) => prev.filter((r) => r.id !== id));
  };

  const handleOpenAddTask = () => {
    setEditingTask(null);
    setShowEditTaskModal(true);
  };

  const handleOpenEditTask = (task: RoutineItem) => {
    setEditingTask(task);
    setShowEditTaskModal(true);
  };

  // Water Handlers
  const handleAddWater = (amountMl: number) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    setHydration((prev) => ({
      ...prev,
      consumedMl: prev.consumedMl + amountMl,
      history: [...prev.history, { time: timeStr, amountMl }],
    }));
  };

  const handleResetWater = () => {
    setHydration((prev) => ({
      ...prev,
      consumedMl: 0,
      history: [],
    }));
  };

  const handleUpdateWaterReminder = (intervalMins: number, enabled: boolean) => {
    setHydration((prev) => ({
      ...prev,
      reminderIntervalMins: intervalMins,
      reminderEnabled: enabled,
    }));
  };

  // Steps Handlers
  const handleUpdateSteps = (newStepsCount: number) => {
    // Approx 0.04 calories burned per step, 0.0008 km per step
    const addedKcal = Math.round(newStepsCount * 0.04);
    const addedKm = parseFloat((newStepsCount * 0.0008).toFixed(2));
    setStepsLog((prev) => ({
      ...prev,
      currentSteps: newStepsCount,
      activeCaloriesBurned: addedKcal,
      distanceKm: addedKm,
    }));
  };

  const handleResetDefaults = () => {
    setProfile(DEFAULT_USER_PROFILE);
    setRoutines(INITIAL_ROUTINE);
    setWorkout(INITIAL_WORKOUT_TODAY);
    setHydration(INITIAL_HYDRATION);
    setStepsLog(INITIAL_STEPS);
    localStorage.clear();
  };

  // Calculate Ring Percentages
  const routineCompletedCount = routines.filter((r) => r.completed).length;
  const routineTotalCount = routines.length;
  const routinePercent = routineTotalCount > 0 ? (routineCompletedCount / routineTotalCount) * 100 : 0;

  // Gym Minutes
  const completedSetsCount = workout.exercises.flatMap((e) => e.sets).filter((s) => s.completed).length;
  const totalSetsCount = workout.exercises.flatMap((e) => e.sets).length;
  const gymMinsCalculated = totalSetsCount > 0 ? Math.round((completedSetsCount / totalSetsCount) * profile.gymTargetMinutes) : 0;
  const gymPercent = Math.min(100, (gymMinsCalculated / profile.gymTargetMinutes) * 100);

  // Water Percent
  const waterPercent = Math.min(100, (hydration.consumedMl / profile.waterTargetMl) * 100);

  // Check if gym task is active right now (between 5:00 PM and 7:00 PM)
  const isGymActiveNow = routines.some((r) => r.category === 'fitness' && isTaskActiveNow(r.startTime, r.endTime));

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-green-500 selection:text-black pb-24">
      {/* Top Header Navbar */}
      <HeaderNavbar
        profile={profile}
        onOpenProfile={() => setShowProfileModal(true)}
      />

      {/* Main Container - Optimized Phone Viewport */}
      <main className="max-w-lg mx-auto px-4 pt-4 space-y-5">
        {/* Toast / Schedule Alert Banner */}
        <ScheduleReminderToast
          routines={routines}
          onToggleComplete={handleToggleRoutineComplete}
        />

        {/* Live Day Session Controller with "GO" Launch Button */}
        {(profile.widgets?.showLiveSession ?? true) && (
          <LiveDaySessionController
            routines={routines}
            onToggleComplete={handleToggleRoutineComplete}
            gymPercent={gymPercent}
            routinePercent={routinePercent}
            waterPercent={waterPercent}
          />
        )}

        {activeTab === 'rings' && (
          <>
            {/* Live Current Task Card */}
            {(profile.widgets?.showCurrentTask ?? true) && (
              <LiveCurrentTaskCard
                routines={routines}
                onToggleComplete={handleToggleRoutineComplete}
                onNavigateGym={() => setActiveTab('gym')}
              />
            )}

            {/* Apple Fitness Activity Rings */}
            {(profile.widgets?.showActivityRings ?? true) && (
              <ActivityRings
                routinePercent={routinePercent}
                gymPercent={gymPercent}
                waterPercent={waterPercent}
                sleepLog={sleepLog}
                routineStats={{ done: routineCompletedCount, total: routineTotalCount }}
                gymStats={{ mins: gymMinsCalculated, targetMins: profile.gymTargetMinutes }}
                waterStats={{ ml: hydration.consumedMl, targetMl: profile.waterTargetMl }}
                onUpdateActualWakeTime={handleUpdateActualWakeTime}
                onRingClick={(ring) => {
                  if (ring === 'routine') setActiveTab('schedule');
                  if (ring === 'gym') setActiveTab('gym');
                  if (ring === 'water') setActiveTab('water_steps');
                }}
              />
            )}

            {/* Weekly Consistency Line Chart Section */}
            {(profile.widgets?.showWeeklyChart ?? true) && (
              <WeeklyConsistencyChart
                currentRoutinePercent={routinePercent}
                currentGymPercent={gymPercent}
                currentWaterPercent={waterPercent}
              />
            )}

            {/* Water Reminder Bar */}
            {(profile.widgets?.showHydrationBanner ?? true) && (
              <WaterReminderBanner
                hydration={hydration}
                onUpdateReminderInterval={handleUpdateWaterReminder}
                onLogWater={handleAddWater}
              />
            )}

            {/* Step Counter & Calorie Burn Widget */}
            {(profile.widgets?.showStepsWidget ?? true) && (
              <StepCalorieWidget
                stepsLog={stepsLog}
                onUpdateSteps={handleUpdateSteps}
              />
            )}

            {/* Routine Schedule Overview */}
            {(profile.widgets?.showDailyRoutineList ?? true) && (
              <DailyRoutineList
                routines={routines}
                onToggleComplete={handleToggleRoutineComplete}
                onAddTask={handleOpenAddTask}
                onEditTask={handleOpenEditTask}
                onDeleteTask={handleDeleteRoutineTask}
              />
            )}

            {/* Precision 12-Hour Neon Analog Clock */}
            {(profile.widgets?.showNeonClock ?? true) && (
              <AnalogNeonClock />
            )}
          </>
        )}

        {activeTab === 'timetable' && (
          <PresidencyTimetableWidget />
        )}

        {activeTab === 'schedule' && (
          <DailyRoutineList
            routines={routines}
            onToggleComplete={handleToggleRoutineComplete}
            onAddTask={handleOpenAddTask}
            onEditTask={handleOpenEditTask}
            onDeleteTask={handleDeleteRoutineTask}
          />
        )}

        {activeTab === 'gym' && (
          <div className="space-y-4">
            <GymTrackerView
              workout={workout}
              onUpdateWorkout={setWorkout}
            />
            <WorkoutTimerStopwatch />
          </div>
        )}

        {activeTab === 'timer' && (
          <WorkoutTimerStopwatch />
        )}

        {activeTab === 'water_steps' && (
          <div className="space-y-4">
            <WaterReminderBanner
              hydration={hydration}
              onUpdateReminderInterval={handleUpdateWaterReminder}
              onLogWater={handleAddWater}
            />

            <HydrationWidget
              hydration={hydration}
              onAddWater={handleAddWater}
              onResetWater={handleResetWater}
            />

            <StepCalorieWidget
              stepsLog={stepsLog}
              onUpdateSteps={handleUpdateSteps}
            />

            <div className="fitness-card p-5 space-y-3">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                Today's Water History
              </h4>
              <div className="space-y-2">
                {hydration.history.map((log, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono"
                  >
                    <span className="text-zinc-400">{log.time}</span>
                    <span className="text-cyan-400 font-bold">+{log.amountMl} ml</span>
                  </div>
                ))}
                {hydration.history.length === 0 && (
                  <div className="text-center text-xs text-zinc-500 py-4">
                    No water intake logged yet today. Tap above to log!
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Floating Bottom Nav */}
      <BottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        gymActive={isGymActiveNow}
      />

      {/* Modals */}
      <EditTaskModal
        isOpen={showEditTaskModal}
        task={editingTask}
        onSave={handleSaveRoutineTask}
        onClose={() => setShowEditTaskModal(false)}
      />

      <ProfileSettingsModal
        isOpen={showProfileModal}
        profile={profile}
        onSaveProfile={setProfile}
        onResetDefaults={handleResetDefaults}
        onClose={() => setShowProfileModal(false)}
      />
    </div>
  );
}
