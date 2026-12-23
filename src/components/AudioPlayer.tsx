import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Repeat,
  Download,
  Sparkles,
  FastForward,
  Rewind,
  Moon,
  Trash2,
  FolderPlus,
  Check,
} from 'lucide-react';
import { AudioVisualizer } from './AudioVisualizer';

interface AudioPlayerProps {
  audioUrl: string | null;
  audioBase64: string | null;
  voiceName: string;
  isGenerating: boolean;
  onLoopChange?: (isLooping: boolean) => void;
  onDeleteActiveVoice?: () => void;
  onSaveToLibrary?: () => void;
  isSavedInLibrary?: boolean;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({
  audioUrl,
  audioBase64,
  voiceName,
  isGenerating,
  onLoopChange,
  onDeleteActiveVoice,
  onSaveToLibrary,
  isSavedInLibrary = false,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [volume, setVolume] = useState<number>(0.9);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isLooping, setIsLooping] = useState<boolean>(true); // Default ON for Calming Sleep ASMR loops
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);

  // Initialize Web Audio source for visualizer when audioUrl changes
  useEffect(() => {
    if (!audioRef.current || !audioUrl) return;

    const audio = audioRef.current;
    audio.loop = isLooping;
    audio.playbackRate = playbackRate;

    try {
      if (!audioContextRef.current) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioContextRef.current = new AudioCtx();
      }

      if (!sourceNodeRef.current && audioContextRef.current) {
        const ctx = audioContextRef.current;
        const node = ctx.createMediaElementSource(audio);
        const anal = ctx.createAnalyser();
        anal.fftSize = 128;
        node.connect(anal);
        anal.connect(ctx.destination);
        sourceNodeRef.current = node;
        setAnalyser(anal);
      }
    } catch (e) {
      // Audio element might already be connected
      console.warn('AudioContext node setup:', e);
    }

    // Auto-play newly generated audio
    audio.play().then(() => {
      setIsPlaying(true);
    }).catch(() => {
      setIsPlaying(false);
    });
  }, [audioUrl]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.loop = isLooping;
    }
    if (onLoopChange) {
      onLoopChange(isLooping);
    }
  }, [isLooping, onLoopChange]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const togglePlay = () => {
    if (!audioRef.current || !audioUrl) return;
    if (audioContextRef.current?.state === 'suspended') {
      audioContextRef.current.resume();
    }
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(console.error);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const skipTime = (delta: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.max(0, Math.min(duration, audioRef.current.currentTime + delta));
    }
  };

  const restartAudio = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const downloadWav = () => {
    if (!audioUrl) return;
    const a = document.createElement('a');
    a.href = audioUrl;
    a.download = `sleep-asmr-${voiceName.toLowerCase()}-${Date.now()}.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const formatTime = (secs: number) => {
    if (isNaN(secs)) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 backdrop-blur-xl rounded-2xl p-5 shadow-2xl relative overflow-hidden">
      {/* Background ambient glow */}
      <div className={`absolute top-0 right-0 w-80 h-80 rounded-full blur-3xl pointer-events-none transition-opacity duration-1000 ${
        isPlaying ? 'bg-indigo-600/15 opacity-100' : 'bg-indigo-900/5 opacity-40'
      }`} />

      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={() => {
            if (!isLooping) setIsPlaying(false);
          }}
        />
      )}

      {/* Top bar: Voice Info & Calming Loop Badge */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Moon className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-100">
                {voiceName ? `${voiceName} Voice` : 'Sleep ASMR Voice'}
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-mono">
                Gemini 3.8 Flash TTS
              </span>
            </div>
            <p className="text-xs text-slate-400">24kHz 16-bit Studio Master</p>
          </div>
        </div>

        {/* Calming Loop & Download Buttons */}
        <div className="flex items-center gap-2">
          {/* Calming Audio Loop Toggle */}
          <button
            onClick={() => setIsLooping(!isLooping)}
            title="Toggle Continuous Calming Audio Loop"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
              isLooping
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm shadow-emerald-950/40 ring-1 ring-emerald-400/20'
                : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 border border-slate-700/60'
            }`}
          >
            <Repeat className={`w-3.5 h-3.5 ${isLooping ? 'animate-spin-slow' : ''}`} />
            <span>Calming Audio Loop</span>
            {isLooping && (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping ml-0.5" />
            )}
          </button>

          {audioUrl && (
            <>
              {onSaveToLibrary && (
                <button
                  onClick={onSaveToLibrary}
                  disabled={isSavedInLibrary}
                  title={isSavedInLibrary ? 'Saved in Voice Library' : 'Save Voice to Library'}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                    isSavedInLibrary
                      ? 'bg-purple-500/20 text-purple-300 border-purple-500/40 cursor-default'
                      : 'bg-slate-800/80 hover:bg-slate-700/80 text-purple-300 border-purple-500/30 hover:border-purple-500/50'
                  }`}
                >
                  {isSavedInLibrary ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-purple-400" />
                      <span>Saved</span>
                    </>
                  ) : (
                    <>
                      <FolderPlus className="w-3.5 h-3.5 text-purple-400" />
                      <span>Save to Library</span>
                    </>
                  )}
                </button>
              )}

              <button
                onClick={downloadWav}
                title="Download Master Audio (.wav)"
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 border border-slate-700/70 transition-all hover:text-slate-100"
              >
                <Download className="w-3.5 h-3.5 text-indigo-400" />
                <span className="hidden sm:inline">Export WAV</span>
              </button>

              {onDeleteActiveVoice && (
                <button
                  onClick={onDeleteActiveVoice}
                  title="Delete this voice recording and clear player"
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium text-rose-300 hover:text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 hover:border-rose-500/50 transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                  <span>Delete Voice</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Visualizer Area */}
      <div className="mb-4 bg-slate-950/60 border border-slate-800/80 rounded-xl p-3 relative overflow-hidden flex flex-col justify-end min-h-[90px]">
        {audioUrl ? (
          <AudioVisualizer
            analyser={analyser}
            isPlaying={isPlaying}
            color={isLooping ? '#34d399' : '#818cf8'}
            variant="waves"
          />
        ) : (
          <div className="flex flex-col items-center justify-center py-4 text-center">
            {isGenerating ? (
              <div className="flex items-center gap-2 text-indigo-400">
                <Sparkles className="w-4 h-4 animate-spin" />
                <span className="text-xs font-medium tracking-wide">
                  Gemini 3.8 Flash TTS synthesising vocal bursts & gentle cadence...
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1 text-slate-500">
                <Moon className="w-5 h-5 text-slate-600 mb-1" />
                <span className="text-xs">
                  Generate your Sleep ASMR script or pick a preset above to begin
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Scrubber Progress Bar */}
      <div className="space-y-1.5 mb-4">
        <input
          type="range"
          min={0}
          max={duration || 100}
          value={currentTime}
          onChange={handleSeek}
          disabled={!audioUrl}
          className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 disabled:opacity-30 disabled:cursor-not-allowed"
        />
        <div className="flex justify-between text-[11px] font-mono text-slate-400">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Audio Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Playback Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => skipTime(-5)}
            disabled={!audioUrl}
            title="Rewind 5 seconds"
            className="p-2 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors disabled:opacity-30"
          >
            <Rewind className="w-4 h-4" />
          </button>

          <button
            onClick={togglePlay}
            disabled={!audioUrl}
            title={isPlaying ? 'Pause' : 'Play'}
            className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-700 hover:from-indigo-400 hover:to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30 transition-all active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" />
            )}
          </button>

          <button
            onClick={() => skipTime(5)}
            disabled={!audioUrl}
            title="Fast forward 5 seconds"
            className="p-2 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors disabled:opacity-30"
          >
            <FastForward className="w-4 h-4" />
          </button>

          <button
            onClick={restartAudio}
            disabled={!audioUrl}
            title="Restart from beginning"
            className="p-2 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors disabled:opacity-30"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Speed & Volume */}
        <div className="flex items-center gap-4">
          {/* Speed Presets */}
          <div className="flex items-center gap-1 bg-slate-950/70 p-1 rounded-xl border border-slate-800 text-xs">
            <span className="text-[10px] text-slate-500 px-1 font-medium hidden sm:inline">Pacing:</span>
            {[0.75, 0.85, 1.0, 1.25].map((rate) => (
              <button
                key={rate}
                onClick={() => setPlaybackRate(rate)}
                disabled={!audioUrl}
                className={`px-2 py-0.5 rounded-lg font-mono transition-colors ${
                  playbackRate === rate
                    ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title={rate === 0.85 ? 'Slow Bedtime Pace' : `${rate}x speed`}
              >
                {rate}x
              </button>
            ))}
          </div>

          {/* Volume Control */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsMuted(!isMuted)}
              disabled={!audioUrl}
              className="text-slate-400 hover:text-slate-200 transition-colors disabled:opacity-30"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4 text-rose-400" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                setVolume(parseFloat(e.target.value));
                if (isMuted) setIsMuted(false);
              }}
              disabled={!audioUrl}
              className="w-20 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 disabled:opacity-30"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
