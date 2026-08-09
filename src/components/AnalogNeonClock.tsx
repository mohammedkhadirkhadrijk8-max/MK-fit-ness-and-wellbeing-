import React, { useState, useEffect } from 'react';
import { triggerHapticFeedback } from './ActivityRings';

export const AnalogNeonClock: React.FC = () => {
  const [now, setNow] = useState<Date>(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const seconds = now.getSeconds();
  const minutes = now.getMinutes();
  const hours = now.getHours();

  // Angle calculations for 12-hour analog clock
  const secDeg = (seconds / 60) * 360;
  const minDeg = ((minutes + seconds / 60) / 60) * 360;
  const hourDeg = (((hours % 12) + minutes / 60) / 12) * 360;

  // 12h Digital Readout format
  const h12 = hours % 12 === 0 ? 12 : hours % 12;
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const timeStr12 = `${h12 < 10 ? '0' : ''}${h12}:${minutes < 10 ? '0' : ''}${minutes}:${seconds < 10 ? '0' : ''}${seconds} ${ampm}`;

  // 12 Equal Dots around the clock face
  const hourTicks = Array.from({ length: 12 }, (_, i) => i + 1);

  return (
    <div
      onClick={() => triggerHapticFeedback([20, 30])}
      className="p-5 bg-black/95 rounded-3xl border border-[#E5FF00]/30 shadow-[0_0_20px_rgba(229,255,0,0.1)] relative flex flex-col items-center justify-center cursor-pointer transition-all hover:border-[#E5FF00]/50"
    >
      {/* Black Dial Clock Face with Soft Neon Rim */}
      <div className="relative w-56 h-56 rounded-full border-2 border-[#E5FF00]/50 bg-black flex items-center justify-center shadow-[inset_0_0_20px_rgba(0,0,0,0.9)]">
        {/* Inner Subtle Ring */}
        <div className="absolute inset-2 rounded-full border border-[#E5FF00]/20 pointer-events-none" />

        {/* 12 ALL EQUAL Soft Neon Dots */}
        {hourTicks.map((num) => {
          const angle = (num / 12) * 360 - 90;
          const rad = (angle * Math.PI) / 180;
          const radiusPercent = 41; // distance from center
          const x = 50 + radiusPercent * Math.cos(rad);
          const y = 50 + radiusPercent * Math.sin(rad);

          return (
            <span
              key={num}
              className="absolute w-2 h-2 bg-[#E5FF00] rounded-full transform -translate-x-1/2 -translate-y-1/2 shadow-[0_0_4px_#E5FF00]"
              style={{ left: `${x}%`, top: `${y}%` }}
            />
          );
        })}

        {/* Center Black & Neon Pivot Hub */}
        <div className="absolute w-3.5 h-3.5 rounded-full bg-black border-2 border-[#E5FF00] z-30 shadow-[0_0_6px_#E5FF00]" />

        {/* Hour Hand (Black Hand with Neon Outline) */}
        <div
          className="absolute w-2 bg-black border border-[#E5FF00] rounded-full origin-bottom z-10 transition-transform duration-300 shadow-[0_0_5px_rgba(229,255,0,0.3)]"
          style={{
            height: '52px',
            bottom: '50%',
            left: 'calc(50% - 4px)',
            transform: `rotate(${hourDeg}deg)`,
          }}
        >
          {/* Neon Tip accent */}
          <div className="absolute top-0.5 left-1/2 -translate-x-1/2 w-1 h-2 bg-[#E5FF00] rounded-full" />
        </div>

        {/* Minute Hand (Black Hand with Neon Outline) */}
        <div
          className="absolute w-1.5 bg-black border border-[#E5FF00] rounded-full origin-bottom z-15 transition-transform duration-300 shadow-[0_0_5px_rgba(229,255,0,0.3)]"
          style={{
            height: '74px',
            bottom: '50%',
            left: 'calc(50% - 3px)',
            transform: `rotate(${minDeg}deg)`,
          }}
        >
          {/* Neon Tip accent */}
          <div className="absolute top-0.5 left-1/2 -translate-x-1/2 w-1 h-3 bg-[#E5FF00] rounded-full" />
        </div>

        {/* Sweeping Second Hand (Black Needle with Neon Yellow Tip) */}
        <div
          className="absolute w-0.5 bg-black border-x border-[#E5FF00] rounded-full origin-bottom z-20 transition-transform duration-150 shadow-[0_0_6px_rgba(229,255,0,0.4)]"
          style={{
            height: '86px',
            bottom: '50%',
            left: 'calc(50% - 1px)',
            transform: `rotate(${secDeg}deg)`,
          }}
        >
          {/* Neon Pointer Tip */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1 h-4 bg-[#E5FF00] rounded-full shadow-[0_0_6px_#E5FF00]" />
          {/* Counterweight Tail */}
          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-1.5 h-3 bg-black border border-[#E5FF00] rounded-full" />
        </div>
      </div>

      {/* Clean Softened Digital Time Below */}
      <div className="mt-3.5 text-center">
        <div className="text-2xl font-black font-mono tracking-wider text-[#E5FF00]/90">
          {timeStr12}
        </div>
      </div>
    </div>
  );
};

