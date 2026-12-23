import React, { useState, useEffect } from 'react';
import { Moon, Play, Pause, Volume2, VolumeX, X, Clock } from 'lucide-react';

interface SleepModeOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  audioUrl: string | null;
  voiceName: string;
  sleepTimerSecondsRemaining: number | null;
}

export const SleepModeOverlay: React.FC<SleepModeOverlayProps> = ({
  isOpen,
  onClose,
  audioUrl,
  voiceName,
  sleepTimerSecondsRemaining,
}) => {
  const [timeStr, setTimeStr] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!isOpen) return null;

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s < 10 ? '0' : ''}${s}s`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#030712] flex flex-col items-center justify-between p-8 text-slate-100 select-none animate-in fade-in duration-700">
      {/* Top Bar */}
      <div className="w-full max-w-xl flex items-center justify-between">
        <div className="flex items-center gap-2 text-indigo-400/80 text-xs font-mono">
          <Moon className="w-4 h-4 fill-indigo-400/20" />
          <span>Sleep Sanctuary Active</span>
        </div>

        <button
          onClick={onClose}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/60 border border-slate-800 text-xs text-slate-400 hover:text-slate-100 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
          <span>Exit</span>
        </button>
      </div>

      {/* Center Breathing Orb & Clock */}
      <div className="flex flex-col items-center justify-center my-auto text-center">
        {/* Hypnotic Glowing Sleep Breathing Orb */}
        <div className="relative mb-8 flex items-center justify-center">
          <div className="w-56 h-56 rounded-full bg-indigo-600/10 blur-2xl animate-pulse" />
          <div
            className="w-40 h-40 rounded-full border border-indigo-400/20 bg-gradient-to-br from-indigo-900/20 via-purple-900/10 to-transparent flex items-center justify-center backdrop-blur-md shadow-2xl shadow-indigo-950/80 transition-all duration-[4000ms] ease-in-out"
            style={{
              animation: 'sleepBreathe 10s ease-in-out infinite',
            }}
          >
            <div className="w-20 h-20 rounded-full bg-indigo-500/10 border border-indigo-300/20 flex items-center justify-center">
              <Moon className="w-8 h-8 text-indigo-300/70" />
            </div>
          </div>
        </div>

        <div className="text-4xl font-extralight tracking-widest text-slate-200 font-mono mb-2">
          {timeStr}
        </div>
        <p className="text-xs text-indigo-300/70 tracking-widest uppercase">
          Breathe in for 4 • Hold for 7 • Exhale for 8
        </p>

        {sleepTimerSecondsRemaining !== null && (
          <div className="mt-4 flex items-center gap-1.5 text-xs text-amber-300/80 font-mono bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
            <Clock className="w-3.5 h-3.5" />
            <span>Fading out in {formatTimer(sleepTimerSecondsRemaining)}</span>
          </div>
        )}
      </div>

      {/* Bottom Subtitle / Tip */}
      <div className="text-center text-xs text-slate-600 max-w-sm">
        Calming audio loop is softly playing. You may safely dim or lock your device.
      </div>

      <style>{`
        @keyframes sleepBreathe {
          0%, 100% { transform: scale(0.92); opacity: 0.6; }
          40% { transform: scale(1.15); opacity: 1; }
          60% { transform: scale(1.15); opacity: 0.95; }
        }
      `}</style>
    </div>
  );
};
