import React, { useState, useRef } from 'react';
import { Target, GraduationCap, Calendar, Dumbbell, Timer as TimerIcon, Droplets, Sparkles } from 'lucide-react';
import { triggerHapticFeedback } from './ActivityRings';

export type TabType = 'rings' | 'timetable' | 'schedule' | 'gym' | 'timer' | 'water_steps';

interface BottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  gymActive?: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onTabChange,
  gymActive,
}) => {
  const tabs = [
    { id: 'rings' as TabType, label: 'Rings', icon: Target },
    { id: 'timetable' as TabType, label: 'Timetable', icon: GraduationCap },
    { id: 'schedule' as TabType, label: 'Schedule', icon: Calendar },
    { id: 'gym' as TabType, label: 'Gym', icon: Dumbbell, highlight: gymActive },
    { id: 'timer' as TabType, label: 'Timer', icon: TimerIcon },
    { id: 'water_steps' as TabType, label: 'Hydration', icon: Droplets },
  ];

  const [hoverX, setHoverX] = useState<number | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    setHoverX(x);

    // Estimate index under cursor/finger
    const itemWidth = rect.width / tabs.length;
    const idx = Math.min(tabs.length - 1, Math.max(0, Math.floor(x / itemWidth)));
    if (hoverIndex !== idx) {
      setHoverIndex(idx);
      triggerHapticFeedback(12); // Subtle haptic pulse as finger slides over tabs
    }
  };

  const handlePointerLeave = () => {
    setHoverX(null);
    setHoverIndex(null);
  };

  return (
    <nav className="fixed bottom-3 left-0 right-0 z-50 px-3 pointer-events-none flex justify-center">
      <div
        ref={containerRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="pointer-events-auto max-w-lg w-full bg-black/60 backdrop-blur-3xl border border-white/20 rounded-3xl p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.4)] relative overflow-hidden transition-all duration-300"
      >
        {/* Liquid Glass Top Edge Highlight */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent pointer-events-none" />

        {/* Dynamic Liquid Glass Cursor Lens Highlight (Sliding spotlight) */}
        {hoverX !== null && (
          <div
            className="absolute top-0 bottom-0 w-16 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#E5FF00]/20 to-transparent rounded-2xl pointer-events-none blur-md transition-all duration-75 ease-out"
            style={{ left: `${hoverX}px` }}
          />
        )}

        <div className="flex items-center justify-between relative z-10">
          {tabs.map((tab, idx) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const isHovered = hoverIndex === idx;

            return (
              <button
                key={tab.id}
                onClick={() => {
                  triggerHapticFeedback([25, 30]);
                  onTabChange(tab.id);
                }}
                className={`flex-1 flex flex-col items-center justify-center py-2 px-1 rounded-2xl transition-all duration-300 relative group ${
                  isActive
                    ? 'text-black font-black'
                    : isHovered
                    ? 'text-white scale-110'
                    : 'text-zinc-400 hover:text-zinc-200 font-semibold'
                }`}
              >
                {/* Active Liquid Glass Pill Background */}
                {isActive && (
                  <div className="absolute inset-0 bg-gradient-to-b from-[#E5FF00] via-[#d4ee00] to-[#b8d200] rounded-2xl shadow-[0_4px_20px_rgba(229,255,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.8)] z-0 transform transition-transform duration-300 scale-100" />
                )}

                {/* Content */}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="relative">
                    <Icon
                      className={`w-5 h-5 transition-transform duration-200 ${
                        isActive
                          ? 'text-black scale-110'
                          : isHovered
                          ? 'text-[#E5FF00] scale-110'
                          : 'text-zinc-400'
                      }`}
                    />
                    {tab.highlight && !isActive && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#E5FF00] animate-ping border border-black" />
                    )}
                  </div>
                  <span
                    className={`text-[10px] tracking-tight mt-0.5 font-mono ${
                      isActive ? 'text-black font-bold' : ''
                    }`}
                  >
                    {tab.label}
                  </span>
                </div>

                {/* Micro Glass Sheen on Active Tab */}
                {isActive && (
                  <div className="absolute top-0 left-2 right-2 h-2 rounded-t-2xl bg-white/40 pointer-events-none" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
