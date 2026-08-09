export type RoutineCategory = 'morning' | 'college' | 'meal' | 'fitness' | 'night' | 'personal';

export interface RoutineItem {
  id: string;
  title: string;
  startTime: string; // HH:mm 24-hour format
  endTime: string;   // HH:mm 24-hour format
  category: RoutineCategory;
  location?: string;
  details?: string;
  completed: boolean;
  targetMinutes: number;
  iconName: string;
  isCollegeClass?: boolean;
  subjectCode?: string;
  facultyName?: string;
}

export interface CollegeClassSlot {
  id: string;
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri';
  slotNumber: string;
  startTime: string;
  endTime: string;
  subjectCode: string;
  subjectName: string;
  roomNo: string;
  faculty: string;
}

export interface GymExerciseSet {
  setNumber: number;
  weightKg: number;
  reps: number;
  completed: boolean;
}

export interface GymExercise {
  id: string;
  name: string;
  category: 'Chest' | 'Back' | 'Legs' | 'Shoulders' | 'Arms' | 'Core' | 'Cardio';
  sets: GymExerciseSet[];
  notes?: string;
}

export interface WorkoutSession {
  id: string;
  date: string; // YYYY-MM-DD
  name: string;
  durationMinutes: number;
  exercises: GymExercise[];
  completed: boolean;
}

export interface HydrationLog {
  consumedMl: number;
  targetMl: number;
  reminderIntervalMins: number; // 30, 60, 90, 120 mins
  reminderEnabled: boolean;
  lastRemindedAt?: string;
  history: { time: string; amountMl: number }[];
}

export interface ActivityStepsLog {
  currentSteps: number;
  targetSteps: number;
  activeCaloriesBurned: number;
  targetCalories: number;
  distanceKm: number;
  history: { hour: string; steps: number }[];
}

export interface WidgetPreferences {
  showLiveSession: boolean;
  showCurrentTask: boolean;
  showActivityRings: boolean;
  showWeeklyChart: boolean;
  showHydrationBanner: boolean;
  showStepsWidget: boolean;
  showNeonClock: boolean;
  showDailyRoutineList: boolean;
}

export interface UserProfile {
  fullName: string;
  shortName: string;
  logoText: string;
  subTitle: string;
  gymTargetMinutes: number;
  waterTargetMl: number;
  stepTarget: number;
  streakDays: number;
  widgets?: WidgetPreferences;
}

export interface SleepLog {
  plannedWakeTime: string; // "07:00"
  actualWakeTime: string;  // "07:00"
  bedTime: string;         // "23:00"
  qualityIndex: number;    // 0 - 100
  sleepDurationHours: number;
  history: { date: string; qualityIndex: number; actualWake: string }[];
}
