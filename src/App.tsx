import React, { useState, useRef, useEffect } from 'react';
import { Header } from './components/Header';
import { VoiceSelector } from './components/VoiceSelector';
import { ScriptEditor } from './components/ScriptEditor';
import { EmotionPalette } from './components/EmotionPalette';
import { AmbientMixer } from './components/AmbientMixer';
import { AudioPlayer } from './components/AudioPlayer';
import { VoiceLibrary } from './components/VoiceLibrary';
import { SleepModeOverlay } from './components/SleepModeOverlay';
import { MultiCharacterStudio } from './components/MultiCharacterStudio';
import { PRESET_SCRIPTS } from './constants/presets';
import { VoiceOverPreset, SavedVoiceItem } from './types';
import { ambientEngine } from './audio/ambientEngine';
import { AlertCircle, Moon, Sparkles, Sliders, Music, Mic, FolderHeart, Users } from 'lucide-react';

const STORAGE_KEY = 'sleep_asmr_library_v1';

export default function App() {
  // Voice and Style state: Defaults to exact 'sleep asmr. male' (Deep slow gentle whisper)
  const [selectedVoice, setSelectedVoice] = useState<string>('Charon');
  const [stylePrompt, setStylePrompt] = useState<string>(
    'Deep, low-pitched gentle whisper, very slow and unhurried pacing, soft breathy close-mic ASMR whispers, warm velvety baritone, hypnotic bedtime cadence, profoundly calming and deeply relaxing'
  );

  // Script text state (defaulting to the Aragorn Watchtower Middle-Earth Bedtime Story)
  const [scriptText, setScriptText] = useState<string>(PRESET_SCRIPTS[0].text);
  const cursorPosRef = useRef<number>(PRESET_SCRIPTS[0].text.length);

  // Audio generation state
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeVoiceName, setActiveVoiceName] = useState<string>('sleep asmr. male');
  const [activeVoiceId, setActiveVoiceId] = useState<string | null>(null);

  // Calming Loop & Ambient state
  const [isLooping, setIsLooping] = useState<boolean>(true);
  const [ambientActiveCount, setAmbientActiveCount] = useState<number>(0);
  const [isSleepMode, setIsSleepMode] = useState<boolean>(false);

  // Voice Library State
  const [isLibraryOpen, setIsLibraryOpen] = useState<boolean>(false);
  const [library, setLibrary] = useState<SavedVoiceItem[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed.map((item) => {
            if (item.audioBase64 && !item.audioUrl) {
              const byteCharacters = atob(item.audioBase64);
              const byteNumbers = new Array(byteCharacters.length);
              for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
              }
              const byteArray = new Uint8Array(byteNumbers);
              const blob = new Blob([byteArray], { type: 'audio/wav' });
              return { ...item, audioUrl: URL.createObjectURL(blob) };
            }
            return item;
          });
        }
      }
    } catch (e) {
      console.warn('Failed to load library from localStorage:', e);
    }
    return [];
  });

  // Primary studio mode: Multi-character video cast vs single-voice ASMR
  const [studioMode, setStudioMode] = useState<'cast' | 'single'>('cast');

  // Active view tab for responsive layouts
  const [activeTab, setActiveTab] = useState<'editor' | 'emotions' | 'ambient' | 'library'>('editor');

  // Sleep Timer state
  const [sleepTimerMinutes, setSleepTimerMinutes] = useState<number | null>(null);
  const [sleepTimerSecondsRemaining, setSleepTimerSecondsRemaining] = useState<number | null>(null);

  // Save library to localStorage whenever items change
  useEffect(() => {
    try {
      // Store without blob URLs to preserve JSON format
      const serializable = library.map(({ audioUrl, ...rest }) => rest);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    } catch (e) {
      console.warn('Failed to save library to localStorage:', e);
    }
  }, [library]);

  // Sleep timer ticker
  useEffect(() => {
    if (sleepTimerSecondsRemaining === null) return;

    if (sleepTimerSecondsRemaining <= 0) {
      // Timer finished: Stop all ambient sounds and audio
      ambientEngine.stopAll();
      setSleepTimerMinutes(null);
      setSleepTimerSecondsRemaining(null);
      return;
    }

    const timer = setInterval(() => {
      setSleepTimerSecondsRemaining((prev) => {
        if (prev === null || prev <= 1) {
          ambientEngine.stopAll();
          setSleepTimerMinutes(null);
          return null;
        }

        // Gradual fade-out over last 60 seconds
        if (prev <= 60) {
          const fadeRatio = prev / 60;
          ambientEngine.setMasterVolume(Math.max(0.01, fadeRatio * 0.75));
        }

        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [sleepTimerSecondsRemaining]);

  const handleSetSleepTimer = (minutes: number | null) => {
    setSleepTimerMinutes(minutes);
    if (minutes === null) {
      setSleepTimerSecondsRemaining(null);
      ambientEngine.setMasterVolume(0.75);
    } else {
      setSleepTimerSecondsRemaining(minutes * 60);
    }
  };

  // Insert tag at caret
  const handleInsertTag = (tag: string) => {
    const pos = cursorPosRef.current;
    const textBefore = scriptText.substring(0, pos);
    const textAfter = scriptText.substring(pos);

    // Add gentle spaces around the tag if needed
    const needsPrefixSpace = textBefore.length > 0 && !textBefore.endsWith(' ');
    const needsSuffixSpace = textAfter.length > 0 && !textAfter.startsWith(' ');

    const inserted = `${needsPrefixSpace ? ' ' : ''}${tag}${needsSuffixSpace ? ' ' : ' '}`;
    const newText = textBefore + inserted + textAfter;
    setScriptText(newText);

    // Update cursor pos
    cursorPosRef.current = pos + inserted.length;
  };

  // Preset script selection
  const handleSelectPreset = (preset: VoiceOverPreset) => {
    setScriptText(preset.text);
    setSelectedVoice(preset.voice);
    setStylePrompt(preset.style);
    cursorPosRef.current = preset.text.length;
  };

  // Helper to extract clean title from script
  const extractTitleFromScript = (text: string) => {
    const clean = text.replace(/<[^>]+>/g, '').trim();
    if (!clean) return 'Untitled Voice Recording';
    const firstSentence = clean.split(/[.?!]/)[0];
    if (firstSentence.length <= 40) return firstSentence;
    return clean.slice(0, 36) + '...';
  };

  // Generate TTS audio
  const handleGenerateAudio = async () => {
    if (!scriptText.trim()) return;

    setIsGenerating(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/tts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: scriptText,
          voice: selectedVoice,
          style: stylePrompt,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to synthesize ASMR voice.');
      }

      const data = await response.json();
      if (!data.audioBase64) {
        throw new Error('No audio data received from server.');
      }

      // Convert base64 WAV into a playable Blob URL
      const byteCharacters = atob(data.audioBase64);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: data.mimeType || 'audio/wav' });
      const newAudioUrl = URL.createObjectURL(blob);

      // Clean up previous blob if needed
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }

      const voiceLabel = selectedVoice === 'Charon' ? 'sleep asmr. male' : selectedVoice;
      setAudioUrl(newAudioUrl);
      setAudioBase64(data.audioBase64);
      setActiveVoiceName(voiceLabel);

      // Save to Voice Library
      const newId = `voice-${Date.now()}`;
      setActiveVoiceId(newId);

      const newLibraryItem: SavedVoiceItem = {
        id: newId,
        title: extractTitleFromScript(scriptText),
        voice: voiceLabel,
        style: stylePrompt,
        scriptText: scriptText,
        audioBase64: data.audioBase64,
        audioUrl: newAudioUrl,
        createdAt: Date.now(),
        isFavorite: false,
      };

      setLibrary((prev) => [newLibraryItem, ...prev]);
    } catch (err: any) {
      console.error('Audio generation failed:', err);
      setErrorMsg(err.message || 'An error occurred while generating speech.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Delete Voice Handlers
  const handleDeleteVoice = (id: string) => {
    setLibrary((prev) => prev.filter((item) => item.id !== id));
    if (activeVoiceId === id) {
      setActiveVoiceId(null);
    }
  };

  const handleDeleteActiveVoice = () => {
    if (activeVoiceId) {
      setLibrary((prev) => prev.filter((item) => item.id !== activeVoiceId));
      setActiveVoiceId(null);
    }
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioUrl(null);
    setAudioBase64(null);
  };

  const handleClearLibrary = () => {
    setLibrary([]);
    setActiveVoiceId(null);
  };

  const handleLoadVoiceToStudio = (item: SavedVoiceItem) => {
    setScriptText(item.scriptText);
    cursorPosRef.current = item.scriptText.length;
    setSelectedVoice(item.voice === 'sleep asmr. male' ? 'Charon' : item.voice);
    setStylePrompt(item.style);
    setActiveVoiceName(item.voice);
    setActiveVoiceId(item.id);

    if (item.audioUrl) {
      setAudioUrl(item.audioUrl);
      setAudioBase64(item.audioBase64);
    } else if (item.audioBase64) {
      const byteCharacters = atob(item.audioBase64);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'audio/wav' });
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
      setAudioBase64(item.audioBase64);
    }

    // Scroll to player
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavorite = (id: string) => {
    setLibrary((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
      )
    );
  };

  const handleSceneStitched = (payload: {
    title: string;
    audioBase64: string;
    audioUrl: string;
    voiceLabel: string;
    scriptSummary: string;
    styleSummary: string;
    durationSec: number;
  }) => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioUrl(payload.audioUrl);
    setAudioBase64(payload.audioBase64);
    setActiveVoiceName(`${payload.title} · ${payload.voiceLabel}`);
    setIsLooping(false);

    const newId = `scene-${Date.now()}`;
    setActiveVoiceId(newId);

    const newLibraryItem: SavedVoiceItem = {
      id: newId,
      title: payload.title,
      voice: payload.voiceLabel,
      style: payload.styleSummary,
      scriptText: payload.scriptSummary,
      audioBase64: payload.audioBase64,
      audioUrl: payload.audioUrl,
      duration: payload.durationSec,
      createdAt: Date.now(),
      isFavorite: false,
    };

    setLibrary((prev) => [newLibraryItem, ...prev]);
  };

  const isCurrentVoiceSaved = activeVoiceId !== null && library.some((i) => i.id === activeVoiceId);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Navigation Header */}
      <Header
        ambientActiveCount={ambientActiveCount}
        isLooping={isLooping}
        sleepTimerMinutes={sleepTimerMinutes}
        sleepTimerSecondsRemaining={sleepTimerSecondsRemaining}
        isSleepMode={isSleepMode}
        onToggleSleepMode={() => setIsSleepMode(!isSleepMode)}
        libraryCount={library.length}
        isLibraryOpen={isLibraryOpen}
        onToggleLibrary={() => setIsLibraryOpen(!isLibraryOpen)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Error notification banner if needed */}
        {errorMsg && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between gap-3 animate-in fade-in">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
            <button
              onClick={() => setErrorMsg(null)}
              className="text-rose-400 hover:text-rose-200 text-xs font-semibold px-2 py-0.5 rounded"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Studio Player Showcase (Includes prominent Delete Voice button) */}
        <section aria-label="Audio Player">
          <AudioPlayer
            audioUrl={audioUrl}
            audioBase64={audioBase64}
            voiceName={activeVoiceName}
            isGenerating={isGenerating}
            onLoopChange={setIsLooping}
            onDeleteActiveVoice={handleDeleteActiveVoice}
            isSavedInLibrary={isCurrentVoiceSaved}
          />
        </section>

        {/* Voice Library Section (shown when open or toggled) */}
        {isLibraryOpen && (
          <section aria-label="Voice Library" className="animate-in fade-in slide-in-from-top-4">
            <VoiceLibrary
              library={library}
              onDeleteVoice={handleDeleteVoice}
              onClearLibrary={handleClearLibrary}
              onLoadVoiceToStudio={handleLoadVoiceToStudio}
              onToggleFavorite={handleToggleFavorite}
              activeAudioUrl={audioUrl}
            />
          </section>
        )}

        {/* Studio Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
          <div className="inline-flex items-center p-1 bg-slate-900 border border-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => setStudioMode('cast')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                studioMode === 'cast'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Multi-Character Cast</span>
            </button>
            <button
              type="button"
              onClick={() => setStudioMode('single')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                studioMode === 'single'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Single Voice & Sleep ASMR</span>
            </button>
          </div>
          <p className="text-xs text-slate-400">
            {studioMode === 'cast'
              ? 'Voice men, women, boys, girls, and elders with line-by-line emotion & full scene stitching'
              : 'Single-narrator ASMR whispers, 40 emotion tags, and calming ambient loops'}
          </p>
        </div>

        {studioMode === 'cast' ? (
          <section aria-label="Multi-Character Voice Studio">
            <MultiCharacterStudio onSceneStitched={handleSceneStitched} />
          </section>
        ) : (
          <>
            {/* Calming Soundscape Loops Mixer */}
            <section aria-label="Calming Ambient Loops">
              <AmbientMixer
                onActiveTracksCountChange={setAmbientActiveCount}
                sleepTimerMinutes={sleepTimerMinutes}
                onSetSleepTimer={handleSetSleepTimer}
                sleepTimerSecondsRemaining={sleepTimerSecondsRemaining}
              />
            </section>

            {/* Voice & Delivery Style Configuration */}
            <section aria-label="Voice & Style Selector">
              <VoiceSelector
                selectedVoice={selectedVoice}
                onSelectVoice={setSelectedVoice}
                stylePrompt={stylePrompt}
                onStylePromptChange={setStylePrompt}
              />
            </section>

            {/* Tab navigation for mobile/tablet */}
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto">
              <button
                onClick={() => {
                  setActiveTab('editor');
                  setIsLibraryOpen(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap ${
                  activeTab === 'editor' && !isLibraryOpen
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-900 text-slate-400'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                <span>Script Editor</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('emotions');
                  setIsLibraryOpen(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap ${
                  activeTab === 'emotions' && !isLibraryOpen
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-900 text-slate-400'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                <span>40 Emotion Tags</span>
              </button>

              <button
                onClick={() => {
                  setIsLibraryOpen(true);
                  setActiveTab('library');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap ${
                  isLibraryOpen
                    ? 'bg-purple-600 text-white'
                    : 'bg-slate-900 text-slate-400'
                }`}
              >
                <FolderHeart className="w-3.5 h-3.5 text-purple-400" />
                <span>Library ({library.length})</span>
              </button>
            </div>

            {/* Dual Layout: Script Editor & Emotion Palette */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Script Editor Column */}
              <div
                className={`lg:col-span-7 ${
                  activeTab === 'editor' || (!isLibraryOpen && activeTab !== 'emotions')
                    ? 'block'
                    : 'hidden lg:block'
                }`}
              >
                <ScriptEditor
                  scriptText={scriptText}
                  onScriptTextChange={setScriptText}
                  onInsertTag={handleInsertTag}
                  onSelectPreset={handleSelectPreset}
                  isGeneratingAudio={isGenerating}
                  onGenerateAudio={handleGenerateAudio}
                  cursorPosRef={cursorPosRef}
                  selectedVoice={selectedVoice}
                />
              </div>

              {/* 40 Emotions & Vocal Bursts Palette Column */}
              <div
                className={`lg:col-span-5 ${
                  activeTab === 'emotions' || (!isLibraryOpen && activeTab !== 'editor')
                    ? 'block'
                    : 'hidden lg:block'
                }`}
              >
                <EmotionPalette
                  onInsertTag={handleInsertTag}
                  currentScriptText={scriptText}
                />
              </div>
            </div>
          </>
        )}
      </main>

      {/* Sleep Mode Night Sanctuary Overlay */}
      <SleepModeOverlay
        isOpen={isSleepMode}
        onClose={() => setIsSleepMode(false)}
        audioUrl={audioUrl}
        voiceName={activeVoiceName}
        sleepTimerSecondsRemaining={sleepTimerSecondsRemaining}
      />
    </div>
  );
}
