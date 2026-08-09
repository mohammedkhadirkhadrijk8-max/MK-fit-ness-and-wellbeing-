import React, { useState } from 'react';
import { X, User, Shield, RotateCcw, Award, Sparkles, CheckCircle2, Layout, Eye, Clock, Activity, Flame, Droplets, Footprints } from 'lucide-react';
import { UserProfile, WidgetPreferences } from '../types';

interface ProfileSettingsModalProps {
  isOpen: boolean;
  profile: UserProfile;
  onSaveProfile: (updated: UserProfile) => void;
  onResetDefaults: () => void;
  onClose: () => void;
}

export const ProfileSettingsModal: React.FC<ProfileSettingsModalProps> = ({
  isOpen,
  profile,
  onSaveProfile,
  onResetDefaults,
  onClose,
}) => {
  const [fullName, setFullName] = useState<string>(profile.fullName);
  const [logoText, setLogoText] = useState<string>(profile.logoText);
  const [subTitle, setSubTitle] = useState<string>(profile.subTitle || 'HARD WORK BEATS TALENT');
  const [gymTarget, setGymTarget] = useState<number>(profile.gymTargetMinutes);
  const [waterTarget, setWaterTarget] = useState<number>(profile.waterTargetMl);
  const [stepTarget, setStepTarget] = useState<number>(profile.stepTarget || 8000);

  const [widgets, setWidgets] = useState<WidgetPreferences>(() => ({
    showLiveSession: profile.widgets?.showLiveSession ?? true,
    showCurrentTask: profile.widgets?.showCurrentTask ?? true,
    showActivityRings: profile.widgets?.showActivityRings ?? true,
    showWeeklyChart: profile.widgets?.showWeeklyChart ?? true,
    showHydrationBanner: profile.widgets?.showHydrationBanner ?? true,
    showStepsWidget: profile.widgets?.showStepsWidget ?? true,
    showNeonClock: profile.widgets?.showNeonClock ?? true,
    showDailyRoutineList: profile.widgets?.showDailyRoutineList ?? true,
  }));

  if (!isOpen) return null;

  const toggleWidget = (key: keyof WidgetPreferences) => {
    setWidgets((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      ...profile,
      fullName: fullName.trim() || 'Mohammed Khadir Khadri JK',
      logoText: logoText.trim() || 'MK',
      subTitle: subTitle.trim() || 'HARD WORK BEATS TALENT',
      gymTargetMinutes: Number(gymTarget) || 60,
      waterTargetMl: Number(waterTarget) || 3500,
      stepTarget: Number(stepTarget) || 8000,
      widgets,
    });
    onClose();
  };

  const widgetList: { key: keyof WidgetPreferences; label: string; icon: any; color: string }[] = [
    { key: 'showLiveSession', label: 'Live Day Session Controller', icon: Sparkles, color: 'text-[#E5FF00]' },
    { key: 'showCurrentTask', label: 'Current Class / Routine Card', icon: Layout, color: 'text-amber-400' },
    { key: 'showActivityRings', label: '4 Activity & Recovery Rings', icon: Flame, color: 'text-rose-400' },
    { key: 'showWeeklyChart', label: 'Weekly Consistency Chart', icon: Activity, color: 'text-green-400' },
    { key: 'showHydrationBanner', label: 'Water Hydration Reminder Bar', icon: Droplets, color: 'text-cyan-400' },
    { key: 'showStepsWidget', label: 'Steps & Calorie Tracker', icon: Footprints, color: 'text-orange-400' },
    { key: 'showDailyRoutineList', label: 'Daily Routine Schedule List', icon: Eye, color: 'text-purple-400' },
    { key: 'showNeonClock', label: '12H Precision Neon Clock', icon: Clock, color: 'text-[#E5FF00]' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 w-full max-w-md space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-green-500 to-cyan-400 p-[1.5px]">
              <div className="w-full h-full bg-black rounded-full flex items-center justify-center font-bold text-xs text-green-400">
                {logoText}
              </div>
            </div>
            <h3 className="text-base font-bold text-white tracking-tight">Profile & Preferences Settings</h3>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-zinc-400 block mb-1 font-semibold">Full Display Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-green-400 font-medium"
              required
            />
          </div>

          <div>
            <label className="text-xs text-zinc-400 block mb-1 font-semibold font-sans">App Motto / Subtitle</label>
            <input
              type="text"
              value={subTitle}
              onChange={(e) => setSubTitle(e.target.value)}
              className="w-full bg-zinc-800 border border-yellow-500/40 rounded-xl px-3 py-2 text-sm text-yellow-300 font-extrabold uppercase focus:outline-none focus:border-yellow-400 font-sans tracking-wide"
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-xs text-zinc-400 block mb-1 font-semibold">Gym (Mins)</label>
              <input
                type="number"
                value={gymTarget}
                onChange={(e) => setGymTarget(Number(e.target.value))}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-green-400 font-mono"
              />
            </div>

            <div>
              <label className="text-xs text-zinc-400 block mb-1 font-semibold">Water (Ml)</label>
              <input
                type="number"
                step={250}
                value={waterTarget}
                onChange={(e) => setWaterTarget(Number(e.target.value))}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
              />
            </div>

            <div>
              <label className="text-xs text-zinc-400 block mb-1 font-semibold">Steps Goal</label>
              <input
                type="number"
                step={500}
                value={stepTarget}
                onChange={(e) => setStepTarget(Number(e.target.value))}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-orange-400 font-mono"
              />
            </div>
          </div>

          {/* DASHBOARD WIDGET PREFERENCES SECTION */}
          <div className="pt-3 border-t border-zinc-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-extrabold text-white font-sans flex items-center gap-1.5 uppercase tracking-wider">
                <Layout className="w-3.5 h-3.5 text-[#E5FF00]" />
                <span>Dashboard Widget Visibility</span>
              </h4>
              <span className="text-[10px] font-mono text-zinc-400">Toggle on / off</span>
            </div>

            <div className="space-y-1.5 bg-[#0a0a0c] p-2.5 rounded-2xl border border-zinc-800">
              {widgetList.map((item) => {
                const Icon = item.icon;
                const isEnabled = widgets[item.key];

                return (
                  <div
                    key={item.key}
                    onClick={() => toggleWidget(item.key)}
                    className="flex items-center justify-between p-2 rounded-xl hover:bg-zinc-800/60 transition cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <Icon className={`w-3.5 h-3.5 ${item.color}`} />
                      <span className="text-xs font-semibold text-zinc-200">{item.label}</span>
                    </div>

                    {/* iOS-Style Neon Toggle Switch */}
                    <div
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 flex items-center ${
                        isEnabled ? 'bg-[#E5FF00]' : 'bg-zinc-700'
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full bg-black shadow-md transform transition-transform duration-200 ${
                          isEnabled ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-2 border-t border-zinc-800 flex flex-col gap-2">
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-black font-bold text-xs hover:opacity-95 transition font-sans"
            >
              Save Profile & Widget Settings
            </button>

            <button
              type="button"
              onClick={() => {
                if (confirm('Reset schedule & habits back to default routine?')) {
                  onResetDefaults();
                  onClose();
                }
              }}
              className="w-full py-2 rounded-xl bg-zinc-800 text-rose-400 border border-rose-500/20 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-rose-500/10 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Routine to Defaults</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

