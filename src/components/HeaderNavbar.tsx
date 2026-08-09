import React, { useState, useEffect } from 'react';
import { Flame, Sparkles, User, Settings, CheckCircle2 } from 'lucide-react';
import { UserProfile } from '../types';

interface HeaderNavbarProps {
  profile: UserProfile;
  onOpenProfile: () => void;
  activeTaskTitle?: string;
}

export const HeaderNavbar: React.FC<HeaderNavbarProps> = ({
  profile,
  onOpenProfile,
  activeTaskTitle,
}) => {
  const [timeString, setTimeString] = useState<string>('');
  const [dateString, setDateString] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeString(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
      );
      setDateString(
        now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-[#0d0d0e]/95 backdrop-blur-md border-b border-white/10 px-4 py-3">
      <div className="max-w-lg mx-auto flex items-center justify-between">
        {/* MK Logo & Name */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={onOpenProfile}>
          <div className="relative group">
            <div className="w-11 h-11 rounded-full bg-zinc-900 border-2 border-[#E5FF00] p-[2px] transition-transform duration-200 group-hover:scale-105 shadow-sm">
              <div className="w-full h-full bg-[#121214] rounded-full flex items-center justify-center font-extrabold text-[#E5FF00] tracking-wider text-base font-sans">
                {profile.logoText}
              </div>
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-[#E5FF00] rounded-full border-2 border-black flex items-center justify-center">
              <CheckCircle2 className="w-2.5 h-2.5 text-black stroke-[3]" />
            </div>
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <h1 className="font-extrabold text-white text-base tracking-tight leading-tight line-clamp-1 font-sans">
                {profile.fullName}
              </h1>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Sparkles className="w-3 h-3 text-[#E5FF00]" />
              <span className="text-[11px] font-black text-[#E5FF00] tracking-widest uppercase font-sans">
                {profile.subTitle || 'HARD WORK BEATS TALENT'}
              </span>
            </div>
          </div>
        </div>

        {/* Live Clock & Streak */}
        <div className="flex items-center space-x-2">
          {/* Streak pill */}
          <div className="flex items-center space-x-1 px-2.5 py-1 rounded-full bg-[#E5FF00]/10 border border-[#E5FF00]/30 text-[#E5FF00] text-xs font-bold">
            <Flame className="w-3.5 h-3.5 fill-[#E5FF00] text-[#E5FF00]" />
            <span>{profile.streakDays}d</span>
          </div>

          {/* Profile/Settings button */}
          <button
            onClick={onOpenProfile}
            className="w-9 h-9 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300 hover:text-white hover:border-zinc-700 transition"
            title="Profile & Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Realtime Sub-header info */}
      <div className="max-w-lg mx-auto mt-2 pt-2 border-t border-zinc-900 flex items-center justify-between text-xs text-zinc-400 font-mono">
        <div className="flex items-center space-x-1.5 text-[#E5FF00] font-semibold">
          <span className="w-2 h-2 rounded-full bg-[#E5FF00] animate-pulse" />
          <span>{timeString}</span>
        </div>
        <div className="text-zinc-500 font-medium">{dateString}</div>
      </div>
    </header>
  );
};
