import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Timer as TimerIcon, Watch, Plus, Bell, Volume2, Flag, Sliders, Trash2, Edit3, ChevronUp, ChevronDown, Sparkles } from 'lucide-react';
import { playWaterChime } from './WaterReminderBanner';

interface CustomPreset {
  id: string;
  name: string;
  seconds: number;
}

export const WorkoutTimerStopwatch: React.FC = () => {
  const [mode, setMode] = useState<'stopwatch' | 'timer'>('timer');

  // --- STOPWATCH STATE ---
  const [swTime, setSwTime] = useState<number>(0); // milliseconds
  const [swIsRunning, setSwIsRunning] = useState<boolean>(false);
  const [laps, setLaps] = useState<number[]>([]);
  const swRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (swIsRunning) {
      const startTime = Date.now() - swTime;
      swRef.current = setInterval(() => {
        setSwTime(Date.now() - startTime);
      }, 10);
    } else {
      if (swRef.current) clearInterval(swRef.current);
    }
    return () => {
      if (swRef.current) clearInterval(swRef.current);
    };
  }, [swIsRunning]);

  const handleSwReset = () => {
    setSwIsRunning(false);
    setSwTime(0);
    setLaps([]);
  };

  const handleSwLap = () => {
    if (swIsRunning) {
      setLaps((prev) => [swTime, ...prev]);
    }
  };

  const formatStopwatch = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const hundredths = Math.floor((ms % 1000) / 10);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${hundredths.toString().padStart(2, '0')}`;
  };

  // --- TIMER STATE ---
  const [timerTotalSec, setTimerTotalSec] = useState<number>(60); // default 60s rest
  const [timerRemainingSec, setTimerRemainingSec] = useState<number>(60);
  const [timerIsRunning, setTimerIsRunning] = useState<boolean>(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Customization controls state
  const [isCustomizing, setIsCustomizing] = useState<boolean>(false);
  const [customMinsInput, setCustomMinsInput] = useState<number>(1);
  const [customSecsInput, setCustomSecsInput] = useState<number>(0);
  const [presetLabel, setPresetLabel] = useState<string>('Bench Rest');

  // User Custom Saved Presets
  const [customPresets, setCustomPresets] = useState<CustomPreset[]>(() => {
    const saved = localStorage.getItem('ln4_custom_timer_presets');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return [
      { id: '1', name: 'Quick Rest', seconds: 30 },
      { id: '2', name: 'Hypertrophy', seconds: 60 },
      { id: '3', name: 'Heavy Lift', seconds: 120 },
      { id: '4', name: 'HIIT Sprint', seconds: 45 },
    ];
  });

  useEffect(() => {
    localStorage.setItem('ln4_custom_timer_presets', JSON.stringify(customPresets));
  }, [customPresets]);

  useEffect(() => {
    if (timerIsRunning) {
      timerRef.current = setInterval(() => {
        setTimerRemainingSec((prev) => {
          if (prev <= 1) {
            setTimerIsRunning(false);
            playWaterChime(); // Play completion chime
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerIsRunning]);

  const handleSetTimerPreset = (sec: number) => {
    setTimerIsRunning(false);
    setTimerTotalSec(sec);
    setTimerRemainingSec(sec);
    setCustomMinsInput(Math.floor(sec / 60));
    setCustomSecsInput(sec % 60);
  };

  const handleAdjustSeconds = (delta: number) => {
    const newTotal = Math.max(5, timerTotalSec + delta);
    handleSetTimerPreset(newTotal);
  };

  const handleApplyCustomTime = () => {
    const total = (Math.max(0, customMinsInput) * 60) + Math.max(0, Math.min(59, customSecsInput));
    if (total > 0) {
      handleSetTimerPreset(total);
      setIsCustomizing(false);
    }
  };

  const handleSaveAsPreset = () => {
    const total = (Math.max(0, customMinsInput) * 60) + Math.max(0, Math.min(59, customSecsInput));
    if (total <= 0) return;
    const newPreset: CustomPreset = {
      id: Date.now().toString(),
      name: presetLabel.trim() || 'Custom Rest',
      seconds: total
    };
    setCustomPresets(prev => [...prev, newPreset]);
    handleSetTimerPreset(total);
    setIsCustomizing(false);
  };

  const handleDeletePreset = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCustomPresets(prev => prev.filter(p => p.id !== id));
  };

  const handleTimerReset = () => {
    setTimerIsRunning(false);
    setTimerRemainingSec(timerTotalSec);
  };

  const formatTimerDisplay = (sec: number) => {
    const minutes = Math.floor(sec / 60);
    const seconds = sec % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const timerPercent = timerTotalSec > 0 ? Math.round((timerRemainingSec / timerTotalSec) * 100) : 0;

  return (
    <div className="fitness-card p-5 border border-white/10 relative overflow-hidden bg-[#141416]">
      {/* Header & Mode Switcher */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-[#E5FF00]/10 border border-[#E5FF00]/30 flex items-center justify-center text-[#E5FF00]">
            {mode === 'timer' ? <TimerIcon className="w-5 h-5 text-[#E5FF00]" /> : <Watch className="w-5 h-5 text-[#E5FF00]" />}
          </div>
          <div>
            <h3 className="text-base font-extrabold text-white tracking-tight flex items-center gap-2 font-sans">
              <span>{mode === 'timer' ? 'Gym Rest & Customizable Timer' : 'Workout Precision Stopwatch'}</span>
            </h3>
            <p className="text-xs text-zinc-400 font-medium">Track set rests, custom intervals & sprint speeds</p>
          </div>
        </div>

        {/* Mode Toggle */}
        <div className="flex items-center gap-1 bg-[#0b0b0c] p-1 rounded-xl border border-zinc-800">
          <button
            onClick={() => setMode('timer')}
            className={`px-3 py-1.5 rounded-lg text-xs font-black transition ${
              mode === 'timer'
                ? 'bg-[#E5FF00] text-black shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Timer
          </button>
          <button
            onClick={() => setMode('stopwatch')}
            className={`px-3 py-1.5 rounded-lg text-xs font-black transition ${
              mode === 'stopwatch'
                ? 'bg-[#E5FF00] text-black shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Stopwatch
          </button>
        </div>
      </div>

      {/* TIMER MODE */}
      {mode === 'timer' && (
        <div className="space-y-4">
          {/* Watch Frame Case for Display */}
          <div className="watch-case-frame my-1">
            <div className="watch-screen p-5 flex flex-col items-center justify-center text-center">
              <div className="w-full flex items-center justify-between text-[11px] font-mono text-zinc-400 mb-1">
                <span className="flex items-center gap-1 text-[#E5FF00] font-bold">
                  <Sparkles className="w-3 h-3" /> LN4 SPORT
                </span>
                <span>TARGET: {formatTimerDisplay(timerTotalSec)}</span>
              </div>

              {/* Large Timer Digits */}
              <div className="text-6xl font-black font-mono tracking-wider text-[#E5FF00] my-1">
                {formatTimerDisplay(timerRemainingSec)}
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2.5 bg-zinc-900 rounded-full overflow-hidden border border-white/10 my-2">
                <div
                  className="h-full bg-[#E5FF00] transition-all duration-300"
                  style={{ width: `${timerPercent}%` }}
                />
              </div>

              {/* Incremental Quick Adjusters */}
              <div className="flex items-center gap-2 mt-1">
                <button
                  onClick={() => handleAdjustSeconds(-15)}
                  className="px-2.5 py-1 bg-zinc-800/90 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded-lg text-xs font-mono font-bold transition border border-white/5"
                  title="Subtract 15s"
                >
                  -15s
                </button>
                <button
                  onClick={() => handleAdjustSeconds(-5)}
                  className="px-2.5 py-1 bg-zinc-800/90 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded-lg text-xs font-mono font-bold transition border border-white/5"
                  title="Subtract 5s"
                >
                  -5s
                </button>
                <button
                  onClick={() => setIsCustomizing(!isCustomizing)}
                  className="px-3 py-1 bg-[#E5FF00]/15 hover:bg-[#E5FF00]/25 text-[#E5FF00] border border-[#E5FF00]/30 rounded-lg text-xs font-bold transition flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Customize</span>
                </button>
                <button
                  onClick={() => handleAdjustSeconds(5)}
                  className="px-2.5 py-1 bg-zinc-800/90 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded-lg text-xs font-mono font-bold transition border border-white/5"
                  title="Add 5s"
                >
                  +5s
                </button>
                <button
                  onClick={() => handleAdjustSeconds(15)}
                  className="px-2.5 py-1 bg-zinc-800/90 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded-lg text-xs font-mono font-bold transition border border-white/5"
                  title="Add 15s"
                >
                  +15s
                </button>
              </div>
            </div>
          </div>

          {/* CUSTOM TIMER EDITOR PANEL (Toggled via Customize button) */}
          {isCustomizing && (
            <div className="p-4 bg-[#0d0d0e] rounded-2xl border border-[#E5FF00]/30 space-y-3 animate-fadeIn">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#E5FF00] flex items-center gap-1.5 uppercase font-mono">
                  <Sliders className="w-3.5 h-3.5" /> Set Custom Time & Preset
                </span>
                <button
                  onClick={() => setIsCustomizing(false)}
                  className="text-xs text-zinc-400 hover:text-white font-mono"
                >
                  Close
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Minutes Input */}
                <div>
                  <label className="text-[10px] text-zinc-400 font-mono block mb-1">Minutes (MM)</label>
                  <div className="flex items-center bg-zinc-900 border border-zinc-700 rounded-xl overflow-hidden">
                    <input
                      type="number"
                      min="0"
                      max="99"
                      value={customMinsInput}
                      onChange={(e) => setCustomMinsInput(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full bg-transparent px-3 py-2 text-white font-mono font-bold text-center focus:outline-none"
                    />
                    <div className="flex flex-col border-l border-zinc-800">
                      <button
                        type="button"
                        onClick={() => setCustomMinsInput(prev => prev + 1)}
                        className="px-2 py-0.5 hover:bg-zinc-800 text-zinc-400 hover:text-white"
                      >
                        <ChevronUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setCustomMinsInput(prev => Math.max(0, prev - 1))}
                        className="px-2 py-0.5 hover:bg-zinc-800 text-zinc-400 hover:text-white border-t border-zinc-800"
                      >
                        <ChevronDown className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Seconds Input */}
                <div>
                  <label className="text-[10px] text-zinc-400 font-mono block mb-1">Seconds (SS)</label>
                  <div className="flex items-center bg-zinc-900 border border-zinc-700 rounded-xl overflow-hidden">
                    <input
                      type="number"
                      min="0"
                      max="59"
                      value={customSecsInput}
                      onChange={(e) => setCustomSecsInput(Math.max(0, Math.min(59, parseInt(e.target.value) || 0)))}
                      className="w-full bg-transparent px-3 py-2 text-white font-mono font-bold text-center focus:outline-none"
                    />
                    <div className="flex flex-col border-l border-zinc-800">
                      <button
                        type="button"
                        onClick={() => setCustomSecsInput(prev => (prev + 5) % 60)}
                        className="px-2 py-0.5 hover:bg-zinc-800 text-zinc-400 hover:text-white"
                      >
                        <ChevronUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setCustomSecsInput(prev => (prev - 5 + 60) % 60)}
                        className="px-2 py-0.5 hover:bg-zinc-800 text-zinc-400 hover:text-white border-t border-zinc-800"
                      >
                        <ChevronDown className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Preset Label Input */}
              <div>
                <label className="text-[10px] text-zinc-400 font-mono block mb-1">Preset Label (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Squat Rest, HIIT Sprint"
                  value={presetLabel}
                  onChange={(e) => setPresetLabel(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5FF00]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleApplyCustomTime}
                  className="flex-1 py-2 rounded-xl bg-[#E5FF00] text-black font-extrabold text-xs hover:opacity-90 transition"
                >
                  Set Timer Target ({customMinsInput}m {customSecsInput}s)
                </button>
                <button
                  type="button"
                  onClick={handleSaveAsPreset}
                  className="py-2 px-3 rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-200 hover:text-white text-xs font-bold transition flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5 text-[#E5FF00]" />
                  <span>Save Preset</span>
                </button>
              </div>
            </div>
          )}

          {/* CUSTOM & PRESET BUTTONS */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 font-bold block">
              Saved Rest Presets:
            </span>
            <div className="flex flex-wrap gap-2">
              {customPresets.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handleSetTimerPreset(preset.seconds)}
                  className={`group px-3 py-2 rounded-xl text-xs font-bold transition border flex items-center gap-2 ${
                    timerTotalSec === preset.seconds
                      ? 'bg-[#E5FF00]/15 border-[#E5FF00]/60 text-[#E5FF00]'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700'
                  }`}
                >
                  <span>{preset.name}</span>
                  <span className="font-mono text-[10px] opacity-75">
                    ({preset.seconds < 60 ? `${preset.seconds}s` : `${Math.floor(preset.seconds/60)}m${preset.seconds%60?preset.seconds%60+'s':''}`})
                  </span>
                  {customPresets.length > 2 && (
                    <span
                      onClick={(e) => handleDeletePreset(preset.id, e)}
                      className="opacity-0 group-hover:opacity-100 hover:text-rose-400 p-0.5 transition"
                      title="Delete Preset"
                    >
                      <Trash2 className="w-3 h-3" />
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* MAIN CONTROLS WITH CUSTOM ADVANCED BUTTONS */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {/* Animated Arrow Circle Button (gharsh11032000 style) */}
            <button
              onClick={() => setTimerIsRunning(!timerIsRunning)}
              className="animated-button flex-1 min-w-[180px]"
            >
              <span className="circle" />
              <svg className="btn-svg arr-2" viewBox="0 0 24 24">
                <path d="M16.172 11l-5.364-5.364 1.414-1.414L20 12l-7.778 7.778-1.414-1.414L16.172 13H4v-2z" />
              </svg>
              <span className="text">
                {timerIsRunning ? 'PAUSE TIMER' : 'START REST TIMER'}
              </span>
              <svg className="btn-svg arr-1" viewBox="0 0 24 24">
                <path d="M16.172 11l-5.364-5.364 1.414-1.414L20 12l-7.778 7.778-1.414-1.414L16.172 13H4v-2z" />
              </svg>
            </button>

            {/* Rotating Bell Chime Test Button (vinodjangid07 style) */}
            <button
              onClick={() => playWaterChime()}
              className="bell-button"
              title="Test Chime Sound"
            >
              <svg className="svgIcon bell" viewBox="0 0 448 512">
                <path d="M224 0c-17.7 0-32 14.3-32 32V51.2C119 66 64 130.6 64 208v18.8c0 47-17.3 92.4-48.5 127.6l-7.4 8.3c-8.4 9.4-10.4 22.9-5.3 34.4S19.4 416 32 416H416c12.6 0 24-7.4 29.2-18.9s3.1-25-5.3-34.4l-7.4-8.3C401.3 319.2 384 273.9 384 226.8V208c0-77.4-55-142-128-156.8V32c0-17.7-14.3-32-32-32zm45.3 448c-8.9 20.3-29.2 32-53.3 32s-44.4-11.7-53.3-32h106.6z" />
              </svg>
              <span className="text-xs">Sound Test</span>
            </button>

            {/* Reset Button */}
            <button
              onClick={handleTimerReset}
              className="p-3 bg-zinc-800 border border-zinc-700 rounded-full text-zinc-300 hover:text-white transition"
              title="Reset Timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STOPWATCH MODE */}
      {mode === 'stopwatch' && (
        <div className="space-y-4">
          <div className="watch-case-frame my-1">
            <div className="watch-screen p-5 flex flex-col items-center justify-center text-center">
              <div className="w-full flex items-center justify-between text-[11px] font-mono text-zinc-400 mb-1">
                <span className="text-[#E5FF00] font-bold">STOPWATCH</span>
                <span>LAPS: {laps.length}</span>
              </div>
              <div className="text-5xl font-black font-mono tracking-wider text-[#E5FF00] my-2">
                {formatStopwatch(swTime)}
              </div>
              <div className="text-[11px] font-mono text-zinc-500">
                Precise Session Millisecond Tracker
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setSwIsRunning(!swIsRunning)}
              className="animated-button flex-1"
            >
              <span className="circle" />
              <svg className="btn-svg arr-2" viewBox="0 0 24 24">
                <path d="M16.172 11l-5.364-5.364 1.414-1.414L20 12l-7.778 7.778-1.414-1.414L16.172 13H4v-2z" />
              </svg>
              <span className="text">
                {swIsRunning ? 'PAUSE STOPWATCH' : 'START STOPWATCH'}
              </span>
              <svg className="btn-svg arr-1" viewBox="0 0 24 24">
                <path d="M16.172 11l-5.364-5.364 1.414-1.414L20 12l-7.778 7.778-1.414-1.414L16.172 13H4v-2z" />
              </svg>
            </button>

            {swIsRunning && (
              <button
                onClick={handleSwLap}
                className="py-3 px-4 bg-[#E5FF00]/15 border border-[#E5FF00]/40 text-[#E5FF00] rounded-full font-black text-xs flex items-center gap-1 hover:bg-[#E5FF00]/25 transition"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>Lap</span>
              </button>
            )}

            <button
              onClick={handleSwReset}
              className="p-3 bg-zinc-800 border border-zinc-700 rounded-full text-zinc-300 hover:text-white transition"
              title="Reset Stopwatch"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Laps List */}
          {laps.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-white/10 max-h-36 overflow-y-auto">
              <span className="text-[10px] font-mono uppercase text-zinc-500 font-bold block mb-1">
                Lap History ({laps.length})
              </span>
              {laps.map((lapMs, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono"
                >
                  <span className="text-zinc-500">Lap #{laps.length - index}</span>
                  <span className="text-[#E5FF00] font-extrabold">{formatStopwatch(lapMs)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
