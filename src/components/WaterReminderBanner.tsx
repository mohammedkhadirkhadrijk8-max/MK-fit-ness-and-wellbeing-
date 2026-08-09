import React, { useState, useEffect } from 'react';
import { Bell, BellOff, Droplets, Volume2, CheckCircle2, Clock, VolumeX } from 'lucide-react';
import { HydrationLog } from '../types';

interface WaterReminderBannerProps {
  hydration: HydrationLog;
  onUpdateReminderInterval: (intervalMins: number, enabled: boolean) => void;
  onLogWater: (amountMl: number) => void;
}

// Synthetic chime generator using Web Audio API
export const playWaterChime = () => {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    
    const now = ctx.currentTime;
    
    // Tone 1: High crisp chime
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(587.33, now); // D5
    osc1.frequency.exponentialRampToValueAtTime(880, now + 0.15); // A5
    gain1.gain.setValueAtTime(0.15, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.5);

    // Tone 2: Soft water droplet reverberation
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1046.50, now + 0.15); // C6
    gain2.gain.setValueAtTime(0.12, now + 0.15);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.15);
    osc2.stop(now + 0.6);
  } catch (e) {
    console.log('Audio playback unavailable:', e);
  }
};

export const WaterReminderBanner: React.FC<WaterReminderBannerProps> = ({
  hydration,
  onUpdateReminderInterval,
  onLogWater,
}) => {
  const [activeAlert, setActiveAlert] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Interval timer for water reminder
  useEffect(() => {
    if (!hydration.reminderEnabled || hydration.reminderIntervalMins <= 0) return;

    const intervalMs = hydration.reminderIntervalMins * 60 * 1000;
    
    const timer = setInterval(() => {
      setActiveAlert(true);
      if (soundEnabled) {
        playWaterChime();
      }
    }, intervalMs);

    return () => clearInterval(timer);
  }, [hydration.reminderEnabled, hydration.reminderIntervalMins, soundEnabled]);

  const handleTestTrigger = () => {
    setActiveAlert(true);
    playWaterChime();
  };

  const handleDrinkClick = (amount: number) => {
    onLogWater(amount);
    setActiveAlert(false);
  };

  return (
    <div className="space-y-3">
      {/* Active High-Priority Pop-up Alert when Water Reminder fires */}
      {activeAlert && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-cyan-600 via-teal-600 to-sky-600 text-white shadow-xl border-2 border-cyan-300 animate-bounce transition-all">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Droplets className="w-6 h-6 text-cyan-200 animate-pulse" />
              <h4 className="font-extrabold text-base tracking-tight">Time to Drink Water, Mohammed! 💧</h4>
            </div>
            <span className="text-[10px] font-mono uppercase bg-black/30 px-2 py-0.5 rounded-full border border-white/20">
              Reminder Active
            </span>
          </div>

          <p className="text-xs text-cyan-100 mb-3">
            Stay hydrated for peak college concentration and gym recovery! Reach your {(hydration.targetMl / 1000).toFixed(1)}L goal.
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleDrinkClick(250)}
              className="flex-1 py-2 rounded-xl bg-white text-cyan-900 font-extrabold text-xs hover:bg-cyan-50 transition"
            >
              +250ml Glass
            </button>
            <button
              onClick={() => handleDrinkClick(500)}
              className="flex-1 py-2 rounded-xl bg-cyan-950 text-white font-extrabold text-xs border border-cyan-400 hover:bg-cyan-900 transition"
            >
              +500ml Bottle
            </button>
            <button
              onClick={() => setActiveAlert(false)}
              className="px-3 py-2 rounded-xl bg-black/40 text-cyan-200 text-xs font-semibold hover:bg-black/60 transition"
            >
              Snooze
            </button>
          </div>
        </div>
      )}

      {/* Reminder Config Control Bar */}
      <div className="p-3.5 rounded-2xl bg-[#141416] border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() => onUpdateReminderInterval(hydration.reminderIntervalMins, !hydration.reminderEnabled)}
            className={`p-2.5 rounded-xl transition ${
              hydration.reminderEnabled
                ? 'bg-[#E5FF00]/15 text-[#E5FF00] border border-[#E5FF00]/30'
                : 'bg-zinc-800 text-zinc-500 border border-zinc-700'
            }`}
          >
            {hydration.reminderEnabled ? <Bell className="w-5 h-5 text-[#E5FF00]" /> : <BellOff className="w-5 h-5" />}
          </button>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white font-sans">Water Reminders</span>
              <span className="text-[10px] font-mono text-[#E5FF00] bg-[#E5FF00]/10 px-2 py-0.5 rounded-md border border-[#E5FF00]/20">
                {hydration.reminderEnabled ? `Every ${hydration.reminderIntervalMins}m` : 'Disabled'}
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 font-sans">Automated hydration ping every {hydration.reminderIntervalMins} minutes</p>
          </div>
        </div>

        {/* Interval Selector Buttons */}
        <div className="flex items-center gap-1.5 w-full sm:w-auto justify-end">
          {[30, 60, 90, 120].map((mins) => (
            <button
              key={mins}
              onClick={() => onUpdateReminderInterval(mins, true)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold transition ${
                hydration.reminderEnabled && hydration.reminderIntervalMins === mins
                  ? 'bg-[#E5FF00] text-black font-extrabold shadow-sm'
                  : 'bg-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              {mins === 30 ? '30m' : mins === 60 ? '1h' : mins === 90 ? '1.5h' : '2h'}
            </button>
          ))}

          <button
            onClick={handleTestTrigger}
            className="p-1.5 rounded-lg bg-zinc-800 text-zinc-300 hover:text-[#E5FF00] transition"
            title="Test Chime Sound & Alert"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
