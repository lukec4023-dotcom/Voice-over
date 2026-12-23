import React, { useState, useEffect } from 'react';
import {
  CloudRain,
  Moon,
  Waves,
  Sparkles,
  Flame,
  Radio,
  Volume2,
  VolumeX,
  Clock,
  Sliders,
  Check,
} from 'lucide-react';
import { ambientEngine, AMBIENT_TRACK_CONFIGS, SoundTrackConfig } from '../audio/ambientEngine';

interface AmbientMixerProps {
  onActiveTracksCountChange?: (count: number) => void;
  sleepTimerMinutes: number | null;
  onSetSleepTimer: (minutes: number | null) => void;
  sleepTimerSecondsRemaining: number | null;
}

export const AmbientMixer: React.FC<AmbientMixerProps> = ({
  onActiveTracksCountChange,
  sleepTimerMinutes,
  onSetSleepTimer,
  sleepTimerSecondsRemaining,
}) => {
  const [trackStates, setTrackStates] = useState<Record<string, { isPlaying: boolean; volume: number }>>(() => {
    const initial: Record<string, { isPlaying: boolean; volume: number }> = {};
    AMBIENT_TRACK_CONFIGS.forEach((track) => {
      initial[track.id] = { isPlaying: false, volume: track.defaultVolume };
    });
    return initial;
  });

  const [masterVolume, setMasterVolume] = useState<number>(0.75);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isTimerDropdownOpen, setIsTimerDropdownOpen] = useState<boolean>(false);

  const activeCount = Object.values(trackStates).filter((s) => s.isPlaying).length;

  useEffect(() => {
    if (onActiveTracksCountChange) {
      onActiveTracksCountChange(activeCount);
    }
  }, [activeCount, onActiveTracksCountChange]);

  const handleToggleTrack = (id: string) => {
    const currentState = trackStates[id];
    const willPlay = !currentState.isPlaying;

    if (willPlay) {
      ambientEngine.startTrack(id, currentState.volume);
    } else {
      ambientEngine.stopTrack(id);
    }

    setTrackStates((prev) => ({
      ...prev,
      [id]: { ...prev[id], isPlaying: willPlay },
    }));
  };

  const handleVolumeChange = (id: string, newVolume: number) => {
    ambientEngine.setTrackVolume(id, newVolume);
    setTrackStates((prev) => ({
      ...prev,
      [id]: { ...prev[id], volume: newVolume },
    }));
  };

  const handleMasterVolumeChange = (val: number) => {
    setMasterVolume(val);
    ambientEngine.setMasterVolume(val);
    if (isMuted) setIsMuted(false);
  };

  const handleToggleMasterMute = () => {
    const muted = ambientEngine.toggleMute();
    setIsMuted(muted);
  };

  const handleStopAll = () => {
    ambientEngine.stopAll();
    setTrackStates((prev) => {
      const reset: Record<string, { isPlaying: boolean; volume: number }> = {};
      Object.keys(prev).forEach((k) => {
        reset[k] = { ...prev[k], isPlaying: false };
      });
      return reset;
    });
  };

  // Helper to get corresponding Lucide icon
  const renderIcon = (iconName: string, active: boolean) => {
    const baseClass = `w-4 h-4 transition-colors ${active ? 'text-indigo-400' : 'text-slate-400'}`;
    switch (iconName) {
      case 'CloudRain':
        return <CloudRain className={baseClass} />;
      case 'Moon':
        return <Moon className={baseClass} />;
      case 'Waves':
        return <Waves className={baseClass} />;
      case 'Sparkles':
        return <Sparkles className={baseClass} />;
      case 'Flame':
        return <Flame className={baseClass} />;
      case 'Radio':
        return <Radio className={baseClass} />;
      default:
        return <CloudRain className={baseClass} />;
    }
  };

  const formatRemainingTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s < 10 ? '0' : ''}${s}s`;
  };

  return (
    <div className="bg-slate-900/70 border border-slate-800/80 backdrop-blur-xl rounded-2xl p-5 shadow-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-800/70">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-400">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-slate-100">
                Calming Soundscape Loops
              </h3>
              {activeCount > 0 && (
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30 font-medium">
                  {activeCount} active
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              High-fidelity ambient loops playing beneath your ASMR voice
            </p>
          </div>
        </div>

        {/* Action Controls & Sleep Timer */}
        <div className="flex items-center gap-3">
          {/* Sleep Timer Selector */}
          <div className="relative">
            <button
              onClick={() => setIsTimerDropdownOpen(!isTimerDropdownOpen)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                sleepTimerMinutes
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 ring-1 ring-amber-500/30'
                  : 'bg-slate-800/80 text-slate-300 border-slate-700/60 hover:bg-slate-800'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>
                {sleepTimerSecondsRemaining !== null
                  ? formatRemainingTimer(sleepTimerSecondsRemaining)
                  : sleepTimerMinutes
                  ? `${sleepTimerMinutes}m Timer`
                  : 'Sleep Timer'}
              </span>
            </button>

            {isTimerDropdownOpen && (
              <div className="absolute right-0 mt-2 w-44 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl py-1 z-30 animate-in fade-in zoom-in-95">
                <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Fade Out Timer
                </div>
                {[null, 15, 30, 45, 60, 90].map((minutes) => (
                  <button
                    key={minutes ?? 'off'}
                    onClick={() => {
                      onSetSleepTimer(minutes);
                      setIsTimerDropdownOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800/80 transition-colors"
                  >
                    <span>{minutes === null ? 'Timer Off' : `${minutes} minutes`}</span>
                    {sleepTimerMinutes === minutes && (
                      <Check className="w-3.5 h-3.5 text-amber-400" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {activeCount > 0 && (
            <button
              onClick={handleStopAll}
              className="text-xs text-slate-400 hover:text-slate-200 px-2 py-1 rounded-lg hover:bg-slate-800/60 transition-colors"
            >
              Mute All
            </button>
          )}

          {/* Master Volume */}
          <div className="flex items-center gap-1.5 bg-slate-950/50 px-2.5 py-1.5 rounded-xl border border-slate-800">
            <button
              onClick={handleToggleMasterMute}
              className="text-slate-400 hover:text-slate-200 transition-colors"
            >
              {isMuted ? (
                <VolumeX className="w-3.5 h-3.5 text-rose-400" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={isMuted ? 0 : masterVolume}
              onChange={(e) => handleMasterVolumeChange(parseFloat(e.target.value))}
              className="w-16 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-teal-500"
            />
          </div>
        </div>
      </div>

      {/* Grid of 6 Calming Loops */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {AMBIENT_TRACK_CONFIGS.map((track) => {
          const state = trackStates[track.id];
          const isPlaying = state?.isPlaying ?? false;
          const vol = state?.volume ?? track.defaultVolume;

          return (
            <div
              key={track.id}
              className={`p-3.5 rounded-xl border transition-all ${
                isPlaying
                  ? 'bg-slate-800/90 border-teal-500/40 shadow-sm shadow-teal-950/30 ring-1 ring-teal-500/20'
                  : 'bg-slate-950/40 border-slate-800/70 hover:border-slate-700/80'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                      isPlaying ? 'bg-teal-500/20 text-teal-300' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {renderIcon(track.icon, isPlaying)}
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-200 block">
                      {track.name}
                    </span>
                    <span className="text-[10px] text-slate-400 line-clamp-1">
                      {track.description}
                    </span>
                  </div>
                </div>

                {/* On / Off Button */}
                <button
                  onClick={() => handleToggleTrack(track.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                    isPlaying
                      ? 'bg-teal-500 text-slate-950 shadow-sm hover:bg-teal-400'
                      : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300'
                  }`}
                >
                  {isPlaying ? 'Active' : 'Play'}
                </button>
              </div>

              {/* Volume Slider */}
              <div className="flex items-center gap-2 pt-1">
                <span className="text-[10px] font-mono text-slate-400 w-6">
                  {Math.round(vol * 100)}%
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={vol}
                  onChange={(e) => handleVolumeChange(track.id, parseFloat(e.target.value))}
                  disabled={!isPlaying}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-teal-400 disabled:opacity-30 disabled:cursor-not-allowed"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
