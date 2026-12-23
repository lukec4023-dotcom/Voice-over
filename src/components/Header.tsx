import React from 'react';
import { Moon, Sparkles, Volume2, Clock, Repeat, Eye, EyeOff, FolderHeart } from 'lucide-react';

interface HeaderProps {
  ambientActiveCount: number;
  isLooping: boolean;
  sleepTimerMinutes: number | null;
  sleepTimerSecondsRemaining: number | null;
  isSleepMode: boolean;
  onToggleSleepMode: () => void;
  libraryCount: number;
  isLibraryOpen: boolean;
  onToggleLibrary: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  ambientActiveCount,
  isLooping,
  sleepTimerMinutes,
  sleepTimerSecondsRemaining,
  isSleepMode,
  onToggleSleepMode,
  libraryCount,
  isLibraryOpen,
  onToggleLibrary,
}) => {
  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <header className="border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-xl sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo and Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 p-0.5 shadow-lg shadow-indigo-950/50">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <Moon className="w-5 h-5 text-indigo-400 fill-indigo-400/20" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-white font-sans">
                Sleep ASMR <span className="text-slate-400 font-normal">& Voice Over</span>
              </h1>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                TTS Studio
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Calming Audio Loops • 40 Emotion Bursts • Gemini 3.8 Flash
            </p>
          </div>
        </div>

        {/* Live Status Indicators & Sleep Mode Button */}
        <div className="flex items-center gap-2.5">
          {/* Library Button */}
          <button
            onClick={onToggleLibrary}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
              isLibraryOpen
                ? 'bg-purple-600 text-white border-purple-400 shadow-md shadow-purple-950/50'
                : 'bg-slate-900 hover:bg-slate-800 text-purple-300 border-purple-500/30 hover:border-purple-500/50'
            }`}
          >
            <FolderHeart className="w-3.5 h-3.5 text-purple-300" />
            <span>Library</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
              isLibraryOpen ? 'bg-purple-800 text-purple-100' : 'bg-purple-500/20 text-purple-300'
            }`}>
              {libraryCount}
            </span>
          </button>

          {/* Loop Indicator */}
          {isLooping && (
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
              <Repeat className="w-3 h-3 text-emerald-400 animate-spin-slow" />
              <span>Audio Loop Active</span>
            </div>
          )}

          {/* Ambient Tracks Active */}
          {ambientActiveCount > 0 && (
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs">
              <Volume2 className="w-3 h-3 text-teal-400" />
              <span>{ambientActiveCount} Loops</span>
            </div>
          )}

          {/* Sleep Timer Indicator */}
          {sleepTimerSecondsRemaining !== null && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono">
              <Clock className="w-3 h-3 text-amber-400 animate-pulse" />
              <span>{formatTimer(sleepTimerSecondsRemaining)}</span>
            </div>
          )}

          {/* Sleep Sanctuary Dim Mode Toggle */}
          <button
            onClick={onToggleSleepMode}
            title={isSleepMode ? 'Exit Sleep Mode' : 'Enter Ultra-Dark Sleep Mode'}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
              isSleepMode
                ? 'bg-indigo-600 text-white border-indigo-400 shadow-md shadow-indigo-950/60'
                : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700/80 hover:text-white'
            }`}
          >
            {isSleepMode ? (
              <>
                <EyeOff className="w-3.5 h-3.5 text-indigo-200" />
                <span>Exit Sleep Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-indigo-400" />
                <span>Sleep Mode</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

