import React, { useState, useRef, useEffect } from 'react';
import {
  Users,
  Plus,
  Trash2,
  Play,
  Square,
  Download,
  RefreshCw,
  Wand2,
  ChevronUp,
  ChevronDown,
  Volume2,
  Film,
  BookOpen,
  Sliders,
  AlertCircle,
  Copy,
  Check,
} from 'lucide-react';
import {
  CastCharacter,
  CharacterArchetypeId,
  DialogueLine,
  EmotionIntensity,
  ScenePreset,
} from '../types';
import {
  CHARACTER_ARCHETYPES,
  CHARACTER_COLOR_STYLES,
  CHARACTER_EMOTIONS,
  INTENSITY_OPTIONS,
  BASE_VOICE_OPTIONS,
  QUICK_EXPRESSION_TAGS,
  SCENE_PRESETS,
} from '../constants/characters';

interface MultiCharacterStudioProps {
  onSceneStitched: (payload: {
    title: string;
    audioBase64: string;
    audioUrl: string;
    voiceLabel: string;
    scriptSummary: string;
    styleSummary: string;
    durationSec: number;
  }) => void;
}

const COLOR_KEYS = Object.keys(CHARACTER_COLOR_STYLES);

function base64ToBlobUrl(base64: string, mimeType = 'audio/wav'): string {
  const byteCharacters = atob(base64);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: mimeType });
  return URL.createObjectURL(blob);
}

function downloadWav(base64: string, filename: string) {
  const url = base64ToBlobUrl(base64, 'audio/wav');
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function buildStylePrompt(
  character: CastCharacter,
  emotionId: string,
  intensity: EmotionIntensity,
  customDirection?: string
): string {
  const emotion = CHARACTER_EMOTIONS.find((e) => e.id === emotionId) || CHARACTER_EMOTIONS[0];
  const level = INTENSITY_OPTIONS.find((i) => i.id === intensity) || INTENSITY_OPTIONS[1];
  const parts = [
    `Voice persona: ${character.personaPrompt}.`,
    `Emotion & acting: ${emotion.direction}.`,
    `Performance level: ${level.direction}`,
  ];
  if (customDirection && customDirection.trim()) {
    parts.push(`Extra direction: ${customDirection.trim()}.`);
  }
  return parts.join(' ');
}

function safeSlug(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 36) || 'character'
  );
}

export const MultiCharacterStudio: React.FC<MultiCharacterStudioProps> = ({
  onSceneStitched,
}) => {
  const initialPreset = SCENE_PRESETS[0];

  const [sceneTitle, setSceneTitle] = useState<string>(initialPreset.title);
  const [characters, setCharacters] = useState<CastCharacter[]>(initialPreset.characters);
  const [lines, setLines] = useState<DialogueLine[]>(initialPreset.lines);

  // Expanded persona editor state
  const [editingCharId, setEditingCharId] = useState<string | null>(null);
  const [isAddCharOpen, setIsAddCharOpen] = useState<boolean>(false);
  const [newCharName, setNewCharName] = useState<string>('');
  const [newCharArchetype, setNewCharArchetype] = useState<CharacterArchetypeId>('child-boy');

  // Expanded acting note state per line
  const [activeNoteLineId, setActiveNoteLineId] = useState<string | null>(null);
  const [activeTagLineId, setActiveTagLineId] = useState<string | null>(null);

  // Presets menu
  const [isPresetMenuOpen, setIsPresetMenuOpen] = useState<boolean>(false);

  // AI Director modal
  const [isDirectorOpen, setIsDirectorOpen] = useState<boolean>(false);
  const [directorPrompt, setDirectorPrompt] = useState<string>('');
  const [isDirecting, setIsDirecting] = useState<boolean>(false);
  const [directorError, setDirectorError] = useState<string | null>(null);

  // Synthesis state
  const [generatingLineId, setGeneratingLineId] = useState<string | null>(null);
  const [testingCharId, setTestingCharId] = useState<string | null>(null);
  const [sceneProgress, setSceneProgress] = useState<{ current: number; total: number } | null>(
    null
  );
  const [isStitching, setIsStitching] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [stitchedNotice, setStitchedNotice] = useState<string | null>(null);

  // Inline audio playback state (for single line or voice preview)
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const textareaRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const stopPlayback = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setPlayingId(null);
  };

  const playBase64 = (id: string, base64: string) => {
    if (playingId === id) {
      stopPlayback();
      return;
    }
    stopPlayback();
    const url = base64ToBlobUrl(base64, 'audio/wav');
    const audio = new Audio(url);
    audioRef.current = audio;
    setPlayingId(id);
    audio.onended = () => {
      setPlayingId(null);
      URL.revokeObjectURL(url);
    };
    audio.onerror = () => {
      setPlayingId(null);
      URL.revokeObjectURL(url);
    };
    audio.play().catch(() => {
      setPlayingId(null);
      URL.revokeObjectURL(url);
    });
  };

  const handleLoadPreset = (preset: ScenePreset) => {
    stopPlayback();
    setSceneTitle(preset.title);
    setCharacters(preset.characters.map((c) => ({ ...c })));
    setLines(preset.lines.map((l) => ({ ...l })));
    setIsPresetMenuOpen(false);
    setErrorMsg(null);
    setStitchedNotice(null);
  };

  const handleAddCharacter = () => {
    const archetype =
      CHARACTER_ARCHETYPES.find((a) => a.id === newCharArchetype) || CHARACTER_ARCHETYPES[0];
    const cleanName = newCharName.trim() || archetype.label.split(' (')[0];
    const usedColors = new Set(characters.map((c) => c.colorKey));
    const availableColor =
      (!usedColors.has(archetype.colorKey) && archetype.colorKey) ||
      COLOR_KEYS.find((k) => !usedColors.has(k)) ||
      COLOR_KEYS[characters.length % COLOR_KEYS.length];

    const newChar: CastCharacter = {
      id: `char-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      archetypeId: archetype.id,
      group: archetype.group,
      baseVoice: archetype.defaultBaseVoice,
      personaPrompt: archetype.personaPrompt,
      colorKey: availableColor,
      defaultEmotionId: 'neutral',
    };

    setCharacters((prev) => [...prev, newChar]);
    setNewCharName('');
    setIsAddCharOpen(false);
  };

  const handleUpdateCharacter = (id: string, patch: Partial<CastCharacter>) => {
    setCharacters((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    // Invalidate cached line audio for this character when their voice/persona changes
    if (patch.baseVoice !== undefined || patch.personaPrompt !== undefined || patch.archetypeId !== undefined) {
      setLines((prev) =>
        prev.map((l) =>
          l.characterId === id
            ? { ...l, audioBase64: undefined, audioUrl: undefined, durationSec: undefined }
            : l
        )
      );
    }
  };

  const handleApplyArchetype = (charId: string, archetypeId: CharacterArchetypeId) => {
    const archetype = CHARACTER_ARCHETYPES.find((a) => a.id === archetypeId);
    if (!archetype) return;
    handleUpdateCharacter(charId, {
      archetypeId: archetype.id,
      group: archetype.group,
      baseVoice: archetype.defaultBaseVoice,
      personaPrompt: archetype.personaPrompt,
    });
  };

  const handleRemoveCharacter = (id: string) => {
    if (characters.length <= 1) return;
    const remaining = characters.filter((c) => c.id !== id);
    setCharacters(remaining);
    setLines((prev) =>
      prev.map((l) =>
        l.characterId === id
          ? {
              ...l,
              characterId: remaining[0].id,
              audioBase64: undefined,
              audioUrl: undefined,
              durationSec: undefined,
            }
          : l
      )
    );
    if (editingCharId === id) setEditingCharId(null);
  };

  const handleTestCharacterVoice = async (character: CastCharacter) => {
    setErrorMsg(null);
    setTestingCharId(character.id);
    try {
      const sampleLine =
        character.group === 'Child'
          ? `<giggle> Hey! Look over here—I just had the best idea ever!`
          : character.group === 'Elder'
          ? `<chuckle> Come sit close, my dear. <short pause> Let me tell you a story.`
          : character.group === 'Female'
          ? `<sigh> I can’t believe we actually made it here. <short pause> Listen closely.`
          : `<breath> Stay right behind me. <short pause> Everything is about to change.`;

      const style = buildStylePrompt(character, character.defaultEmotionId, 'expressive');
      const res = await fetch('/api/tts/line', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: sampleLine,
          voice: character.baseVoice,
          style,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.audioBase64) {
        throw new Error(data.error || 'Could not preview voice.');
      }
      playBase64(`preview-${character.id}`, data.audioBase64);
    } catch (err: any) {
      setErrorMsg(err.message || 'Voice preview failed.');
    } finally {
      setTestingCharId(null);
    }
  };

  const handleAddLine = (characterId?: string) => {
    const targetChar =
      characters.find((c) => c.id === characterId) || characters[0];
    const newLine: DialogueLine = {
      id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      characterId: targetChar.id,
      text: '',
      emotionId: targetChar.defaultEmotionId || 'neutral',
      intensity: 'expressive',
      pauseAfterMs: 400,
    };
    setLines((prev) => [...prev, newLine]);
  };

  const handleUpdateLine = (id: string, patch: Partial<DialogueLine>, clearAudio = true) => {
    setLines((prev) =>
      prev.map((l) => {
        if (l.id !== id) return l;
        return {
          ...l,
          ...patch,
          ...(clearAudio
            ? { audioBase64: undefined, audioUrl: undefined, durationSec: undefined }
            : {}),
        };
      })
    );
  };

  const handleMoveLine = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= lines.length) return;
    setLines((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next;
    });
  };

  const handleDuplicateLine = (index: number) => {
    const src = lines[index];
    const copy: DialogueLine = {
      ...src,
      id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      audioBase64: undefined,
      audioUrl: undefined,
      durationSec: undefined,
    };
    setLines((prev) => {
      const next = [...prev];
      next.splice(index + 1, 0, copy);
      return next;
    });
  };

  const handleDeleteLine = (id: string) => {
    if (lines.length <= 1) return;
    setLines((prev) => prev.filter((l) => l.id !== id));
  };

  const handleInsertTagIntoLine = (lineId: string, tag: string) => {
    const el = textareaRefs.current[lineId];
    const line = lines.find((l) => l.id === lineId);
    if (!line) return;

    const start = el ? el.selectionStart : line.text.length;
    const end = el ? el.selectionEnd : line.text.length;
    const before = line.text.slice(0, start);
    const after = line.text.slice(end);
    const padBefore = before.length > 0 && !before.endsWith(' ') ? ' ' : '';
    const padAfter = after.length > 0 && !after.startsWith(' ') ? ' ' : ' ';
    const updated = `${before}${padBefore}${tag}${padAfter}${after}`;
    handleUpdateLine(lineId, { text: updated });

    setTimeout(() => {
      if (el) {
        const cursor = start + padBefore.length + tag.length + padAfter.length;
        el.focus();
        el.setSelectionRange(cursor, cursor);
      }
    }, 0);
  };

  const synthesizeSingleLine = async (line: DialogueLine): Promise<{ audioBase64: string; durationSec: number }> => {
    const character = characters.find((c) => c.id === line.characterId) || characters[0];
    const style = buildStylePrompt(
      character,
      line.emotionId,
      line.intensity,
      line.customDirection
    );

    const res = await fetch('/api/tts/line', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: line.text,
        voice: character.baseVoice,
        style,
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.audioBase64) {
      throw new Error(data.error || `Failed to generate line for ${character.name}.`);
    }

    return {
      audioBase64: data.audioBase64,
      durationSec: Number(data.durationSec) || 0,
    };
  };

  const handleGenerateLine = async (line: DialogueLine) => {
    if (!line.text.trim()) {
      setErrorMsg('Add dialogue text before generating this line.');
      return;
    }
    setErrorMsg(null);
    setStitchedNotice(null);
    setGeneratingLineId(line.id);

    try {
      const result = await synthesizeSingleLine(line);
      handleUpdateLine(
        line.id,
        {
          audioBase64: result.audioBase64,
          durationSec: result.durationSec,
        },
        false
      );
      playBase64(line.id, result.audioBase64);
    } catch (err: any) {
      setErrorMsg(err.message || 'Line generation failed.');
    } finally {
      setGeneratingLineId(null);
    }
  };

  const handleGenerateAndStitchScene = async () => {
    const validLines = lines.filter((l) => l.text.trim().length > 0);
    if (validLines.length === 0) {
      setErrorMsg('Write at least one dialogue line before generating the scene.');
      return;
    }

    setErrorMsg(null);
    setStitchedNotice(null);
    stopPlayback();

    const segmentsForStitch: { audioBase64: string; pauseAfterMs: number }[] = [];
    setSceneProgress({ current: 0, total: validLines.length });

    try {
      for (let i = 0; i < validLines.length; i++) {
        const line = validLines[i];
        setSceneProgress({ current: i + 1, total: validLines.length });

        let audioBase64 = line.audioBase64;
        if (!audioBase64) {
          setGeneratingLineId(line.id);
          const result = await synthesizeSingleLine(line);
          audioBase64 = result.audioBase64;
          setLines((prev) =>
            prev.map((item) =>
              item.id === line.id
                ? { ...item, audioBase64: result.audioBase64, durationSec: result.durationSec }
                : item
            )
          );
        }

        segmentsForStitch.push({
          audioBase64,
          pauseAfterMs: line.pauseAfterMs,
        });
      }

      setGeneratingLineId(null);
      setIsStitching(true);

      const stitchRes = await fetch('/api/tts/stitch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ segments: segmentsForStitch }),
      });

      const stitchData = await stitchRes.json();
      if (!stitchRes.ok || !stitchData.audioBase64) {
        throw new Error(stitchData.error || 'Could not stitch scene audio.');
      }

      const sceneUrl = base64ToBlobUrl(stitchData.audioBase64, 'audio/wav');
      const scriptSummary = validLines
        .map((l) => {
          const ch = characters.find((c) => c.id === l.characterId);
          return `${ch?.name || 'Speaker'}: ${l.text}`;
        })
        .join('\n');

      onSceneStitched({
        title: sceneTitle.trim() || 'Multi-Character Scene',
        audioBase64: stitchData.audioBase64,
        audioUrl: sceneUrl,
        voiceLabel: `${characters.length}-Character Cast`,
        scriptSummary,
        styleSummary: characters.map((c) => `${c.name} (${c.group})`).join(', '),
        durationSec: Number(stitchData.durationSec) || 0,
      });

      setStitchedNotice(
        `Full scene ready (${Number(stitchData.durationSec || 0).toFixed(1)}s) — loaded into player above and saved to your Library.`
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setErrorMsg(err.message || 'Scene generation failed.');
    } finally {
      setGeneratingLineId(null);
      setSceneProgress(null);
      setIsStitching(false);
    }
  };

  const handleDirectSceneWithAi = async () => {
    if (!directorPrompt.trim()) {
      setDirectorError('Describe your scene or paste your script first.');
      return;
    }

    setDirectorError(null);
    setIsDirecting(true);
    try {
      const res = await fetch('/api/tts/direct-scene', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: directorPrompt }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not direct this scene.');
      }

      if (!Array.isArray(data.characters) || !Array.isArray(data.lines) || data.lines.length === 0) {
        throw new Error('No characters or lines were generated. Try describing the characters clearly.');
      }

      const newCast: CastCharacter[] = data.characters.map((c: any, idx: number) => {
        const archetype =
          CHARACTER_ARCHETYPES.find((a) => a.id === c.archetypeId) || CHARACTER_ARCHETYPES[0];
        const emotionExists = CHARACTER_EMOTIONS.some((e) => e.id === c.defaultEmotionId);
        return {
          id: `char-${Date.now()}-${idx}`,
          name: c.name || archetype.label,
          archetypeId: archetype.id,
          group: archetype.group,
          baseVoice: archetype.defaultBaseVoice,
          personaPrompt: archetype.personaPrompt,
          colorKey: COLOR_KEYS[idx % COLOR_KEYS.length],
          defaultEmotionId: emotionExists ? c.defaultEmotionId : 'neutral',
        };
      });

      const nameToId = new Map(newCast.map((c) => [c.name.toLowerCase(), c.id]));

      const newLines: DialogueLine[] = data.lines.map((l: any, idx: number) => {
        const matchedCharId =
          nameToId.get(String(l.characterName || '').toLowerCase()) || newCast[0].id;
        const emotionExists = CHARACTER_EMOTIONS.some((e) => e.id === l.emotionId);
        const validIntensity: EmotionIntensity =
          l.intensity === 'subtle' || l.intensity === 'theatrical' ? l.intensity : 'expressive';
        return {
          id: `line-${Date.now()}-${idx}`,
          characterId: matchedCharId,
          text: String(l.text || ''),
          emotionId: emotionExists ? l.emotionId : 'neutral',
          intensity: validIntensity,
          pauseAfterMs: Math.max(150, Math.min(2000, Number(l.pauseAfterMs) || 400)),
          customDirection: l.customDirection ? String(l.customDirection) : undefined,
        };
      });

      stopPlayback();
      setSceneTitle(data.title || 'Directed Video Scene');
      setCharacters(newCast);
      setLines(newLines);
      setIsDirectorOpen(false);
      setDirectorPrompt('');
      setStitchedNotice(null);
      setErrorMsg(null);
    } catch (err: any) {
      setDirectorError(err.message || 'AI director failed.');
    } finally {
      setIsDirecting(false);
    }
  };

  const generatedCount = lines.filter((l) => Boolean(l.audioBase64)).length;
  const totalEstDuration = lines.reduce(
    (sum, l) => sum + (l.durationSec || 0),
    0
  );
  const isBusy = sceneProgress !== null || isStitching;

  return (
    <div className="space-y-6">
      {/* Studio Toolbar & Scene Title */}
      <div className="bg-slate-900/70 border border-slate-800/80 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 flex-1 min-w-[240px]">
            <label htmlFor="scene-title-input" className="text-xs text-slate-400 block">
              Scene Title
            </label>
            <input
              id="scene-title-input"
              type="text"
              value={sceneTitle}
              onChange={(e) => setSceneTitle(e.target.value)}
              placeholder="e.g. Episode 1 — Kitchen Discovery"
              className="w-full max-w-md bg-transparent text-lg font-semibold text-slate-100 border-b border-slate-700/80 focus:border-indigo-400 focus:outline-none pb-1"
            />
            <div className="flex items-center gap-2 text-xs text-slate-400 tabular-nums pt-0.5">
              <span>{characters.length} characters</span>
              <span aria-hidden="true">·</span>
              <span>{lines.length} lines</span>
              <span aria-hidden="true">·</span>
              <span>
                {generatedCount}/{lines.length} voiced
              </span>
              {totalEstDuration > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{totalEstDuration.toFixed(1)}s recorded</span>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Presets dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsPresetMenuOpen((v) => !v)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700/70 transition-colors whitespace-nowrap"
              >
                <BookOpen className="w-3.5 h-3.5 text-slate-300" />
                <span>Sample Scenes</span>
              </button>
              {isPresetMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-80 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl p-2 z-30">
                  <div className="text-xs font-medium text-slate-400 px-2.5 py-1.5">
                    Load a multi-character example
                  </div>
                  {SCENE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleLoadPreset(preset)}
                      className="w-full text-left p-2.5 rounded-lg hover:bg-slate-800 transition-colors"
                    >
                      <div className="text-xs font-semibold text-slate-100">{preset.title}</div>
                      <div className="text-xs text-slate-400 mt-0.5 leading-snug">
                        {preset.summary}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* AI Emotion Director */}
            <button
              type="button"
              onClick={() => setIsDirectorOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-indigo-200 border border-indigo-500/40 transition-colors whitespace-nowrap"
            >
              <Wand2 className="w-3.5 h-3.5 text-indigo-300" />
              <span>AI Cast & Direct</span>
            </button>

            {/* Primary Generate Full Scene CTA */}
            <button
              type="button"
              onClick={handleGenerateAndStitchScene}
              disabled={isBusy}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              {isBusy ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span className="tabular-nums">
                    {isStitching
                      ? 'Stitching scene...'
                      : `Voicing ${sceneProgress?.current}/${sceneProgress?.total}...`}
                  </span>
                </>
              ) : (
                <>
                  <Film className="w-3.5 h-3.5" />
                  <span>Generate Full Scene</span>
                </>
              )}
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-200 text-xs">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="text-rose-300 hover:text-white font-medium whitespace-nowrap"
            >
              Dismiss
            </button>
          </div>
        )}

        {stitchedNotice && (
          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 text-xs">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{stitchedNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setStitchedNotice(null)}
              className="text-emerald-300 hover:text-white font-medium whitespace-nowrap"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

      {/* Character Cast Section */}
      <section className="bg-slate-900/70 border border-slate-800/80 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
          <div className="flex items-center gap-2.5">
            <Users className="w-4 h-4 text-indigo-400" />
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Character Cast</h2>
              <p className="text-xs text-slate-400">
                Create distinct voices for men, women, boys, girls, and elders
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsAddCharOpen((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700/80 transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Character</span>
          </button>
        </div>

        {/* Add Character inline form */}
        {isAddCharOpen && (
          <div className="flex flex-wrap items-end gap-3 pb-4 border-b border-slate-800/80">
            <div className="flex-1 min-w-[180px]">
              <label className="block text-xs text-slate-400 mb-1">Character Name</label>
              <input
                type="text"
                value={newCharName}
                onChange={(e) => setNewCharName(e.target.value)}
                placeholder="e.g. Little Sara, Uncle Ben..."
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs text-slate-400 mb-1">Voice Type</label>
              <select
                value={newCharArchetype}
                onChange={(e) => setNewCharArchetype(e.target.value as CharacterArchetypeId)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                {CHARACTER_ARCHETYPES.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.group} — {a.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleAddCharacter}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold whitespace-nowrap"
              >
                Add to Cast
              </button>
              <button
                type="button"
                onClick={() => setIsAddCharOpen(false)}
                className="px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-slate-200 whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Character Roster — separated by hairline dividers */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {characters.map((character) => {
            const color =
              CHARACTER_COLOR_STYLES[character.colorKey] || CHARACTER_COLOR_STYLES.indigo;
            const isEditing = editingCharId === character.id;
            const isPreviewPlaying = playingId === `preview-${character.id}`;
            const isTesting = testingCharId === character.id;

            return (
              <div
                key={character.id}
                className={`border ${color.border} rounded-xl p-3.5 flex flex-col justify-between gap-3 bg-slate-950/40`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-sm font-semibold ${color.text} truncate`}>
                      {character.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingCharId(isEditing ? null : character.id)}
                      title="Customize voice persona"
                      className="text-slate-400 hover:text-slate-100 p-1 rounded"
                    >
                      <Sliders className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-xs text-slate-400">
                    <span>{character.group}</span>
                    <span aria-hidden="true" className="mx-1.5">
                      ·
                    </span>
                    <span>{character.baseVoice}</span>
                  </div>
                  <p className="text-xs text-slate-400/90 line-clamp-2 leading-relaxed">
                    {character.personaPrompt}
                  </p>
                </div>

                {isEditing && (
                  <div className="pt-2.5 border-t border-slate-800 space-y-2.5">
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Name</label>
                      <input
                        type="text"
                        value={character.name}
                        onChange={(e) => handleUpdateCharacter(character.id, { name: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Voice Type</label>
                      <select
                        value={character.archetypeId}
                        onChange={(e) =>
                          handleApplyArchetype(
                            character.id,
                            e.target.value as CharacterArchetypeId
                          )
                        }
                        className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                      >
                        {CHARACTER_ARCHETYPES.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.group} — {a.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Base Voice</label>
                      <select
                        value={character.baseVoice}
                        onChange={(e) =>
                          handleUpdateCharacter(character.id, {
                            baseVoice: e.target.value as CastCharacter['baseVoice'],
                          })
                        }
                        className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                      >
                        {BASE_VOICE_OPTIONS.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.label} ({v.tone})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">
                        Voice Persona Description
                      </label>
                      <textarea
                        rows={3}
                        value={character.personaPrompt}
                        onChange={(e) =>
                          handleUpdateCharacter(character.id, { personaPrompt: e.target.value })
                        }
                        className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 resize-none"
                      />
                    </div>
                    {characters.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveCharacter(character.id)}
                        className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove character</span>
                      </button>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/70">
                  <button
                    type="button"
                    onClick={() =>
                      isPreviewPlaying ? stopPlayback() : handleTestCharacterVoice(character)
                    }
                    disabled={isTesting}
                    className="flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white disabled:opacity-50 whitespace-nowrap"
                  >
                    {isTesting ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : isPreviewPlaying ? (
                      <Square className="w-3 h-3 fill-current text-indigo-400" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
                    )}
                    <span>{isTesting ? 'Testing...' : isPreviewPlaying ? 'Stop' : 'Test Voice'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddLine(character.id)}
                    className="text-xs text-indigo-300 hover:text-indigo-200 font-medium whitespace-nowrap"
                  >
                    + Add Line
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Expressive Dialogue Timeline */}
      <section className="bg-slate-900/70 border border-slate-800/80 rounded-2xl overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-800/80">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">Dialogue & Expression Script</h2>
            <p className="text-xs text-slate-400">
              Set the emotion, intensity, pauses, and vocal bursts for each character line
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleAddLine()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700/80 transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Dialogue Line</span>
          </button>
        </div>

        <div className="divide-y divide-slate-800/80">
          {lines.map((line, index) => {
            const character =
              characters.find((c) => c.id === line.characterId) || characters[0];
            const color =
              CHARACTER_COLOR_STYLES[character.colorKey] || CHARACTER_COLOR_STYLES.indigo;
            const isGeneratingThis = generatingLineId === line.id;
            const isPlayingThis = playingId === line.id;
            const showNote = activeNoteLineId === line.id || Boolean(line.customDirection);
            const showTags = activeTagLineId === line.id;

            return (
              <div key={line.id} className="p-5 space-y-3 hover:bg-slate-900/90 transition-colors">
                {/* Row Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs text-slate-500 font-mono tabular-nums w-6">
                      {String(index + 1).padStart(2, '0')}
                    </span>

                    {/* Character selector */}
                    <select
                      aria-label={`Speaker for line ${index + 1}`}
                      value={line.characterId}
                      onChange={(e) =>
                        handleUpdateLine(line.id, { characterId: e.target.value })
                      }
                      className={`bg-slate-950 border ${color.border} rounded-lg px-2.5 py-1.5 text-xs font-semibold ${color.text} focus:outline-none`}
                    >
                      {characters.map((ch) => (
                        <option key={ch.id} value={ch.id} className="text-slate-100 bg-slate-900">
                          {ch.name} ({ch.group})
                        </option>
                      ))}
                    </select>

                    {/* Emotion selector */}
                    <select
                      aria-label={`Emotion for line ${index + 1}`}
                      value={line.emotionId}
                      onChange={(e) => handleUpdateLine(line.id, { emotionId: e.target.value })}
                      className="bg-slate-950 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                    >
                      {CHARACTER_EMOTIONS.map((em) => (
                        <option key={em.id} value={em.id}>
                          Emotion: {em.label}
                        </option>
                      ))}
                    </select>

                    {/* Intensity segmented selector */}
                    <div
                      role="group"
                      aria-label={`Intensity for line ${index + 1}`}
                      className="inline-flex items-center p-0.5 bg-slate-950 border border-slate-800 rounded-lg"
                    >
                      {INTENSITY_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleUpdateLine(line.id, { intensity: opt.id })}
                          className={`px-2 py-1 text-xs rounded-md transition-colors whitespace-nowrap ${
                            line.intensity === opt.id
                              ? 'bg-indigo-600 text-white font-medium'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {/* Pause after line */}
                    <label className="flex items-center gap-1.5 text-xs text-slate-400 whitespace-nowrap">
                      <span>Pause</span>
                      <select
                        value={line.pauseAfterMs}
                        onChange={(e) =>
                          handleUpdateLine(
                            line.id,
                            { pauseAfterMs: Number(e.target.value) },
                            false
                          )
                        }
                        className="bg-slate-950 border border-slate-800 rounded-md px-2 py-1 text-xs text-slate-200 tabular-nums focus:outline-none focus:border-indigo-500"
                      >
                        <option value={150}>0.15s</option>
                        <option value={300}>0.3s</option>
                        <option value={450}>0.45s</option>
                        <option value={650}>0.65s</option>
                        <option value={900}>0.9s</option>
                        <option value={1300}>1.3s</option>
                        <option value={2000}>2.0s</option>
                      </select>
                    </label>
                  </div>

                  {/* Line Actions */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleMoveLine(index, -1)}
                      disabled={index === 0}
                      title="Move line up"
                      className="p-1.5 text-slate-400 hover:text-slate-100 disabled:opacity-25 rounded"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveLine(index, 1)}
                      disabled={index === lines.length - 1}
                      title="Move line down"
                      className="p-1.5 text-slate-400 hover:text-slate-100 disabled:opacity-25 rounded"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicateLine(index)}
                      title="Duplicate line"
                      className="p-1.5 text-slate-400 hover:text-slate-100 rounded"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteLine(line.id)}
                      disabled={lines.length <= 1}
                      title="Delete line"
                      className="p-1.5 text-slate-400 hover:text-rose-400 disabled:opacity-25 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Dialogue Textarea */}
                <textarea
                  ref={(el) => {
                    textareaRefs.current[line.id] = el;
                  }}
                  value={line.text}
                  onChange={(e) => handleUpdateLine(line.id, { text: e.target.value })}
                  rows={2}
                  placeholder={`Write ${character.name}'s line... add tags like <gasp>, <laugh>, <whispers>, <sigh>, <sob>`}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/80 leading-relaxed resize-y"
                />

                {/* Optional acting note */}
                {showNote && (
                  <input
                    type="text"
                    value={line.customDirection || ''}
                    onChange={(e) =>
                      handleUpdateLine(line.id, { customDirection: e.target.value })
                    }
                    placeholder="Extra acting note (e.g. voice cracking slightly, holding back laughter, calling out across a room)"
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300 placeholder-slate-500 focus:outline-none focus:border-indigo-500/70"
                  />
                )}

                {/* Expression Tag Quick-Insert Drawer */}
                {showTags && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {QUICK_EXPRESSION_TAGS.map((item) => (
                      <button
                        key={item.tag}
                        type="button"
                        onClick={() => handleInsertTagIntoLine(line.id, item.tag)}
                        className="px-2 py-1 rounded-md bg-slate-950 hover:bg-indigo-950/60 border border-slate-800 hover:border-indigo-500/40 text-xs text-slate-300 hover:text-indigo-200 font-mono transition-colors whitespace-nowrap"
                      >
                        {item.tag}
                      </button>
                    ))}
                  </div>
                )}

                {/* Bottom Action Strip */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-4 text-xs">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveTagLineId(showTags ? null : line.id)
                      }
                      className="text-slate-400 hover:text-indigo-300 font-medium whitespace-nowrap"
                    >
                      {showTags ? 'Hide Expression Tags' : '+ Expression Tags'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveNoteLineId(showNote ? null : line.id)
                      }
                      className="text-slate-400 hover:text-slate-200 font-medium whitespace-nowrap"
                    >
                      {showNote ? 'Hide Acting Note' : '+ Acting Note'}
                    </button>
                    {line.durationSec !== undefined && line.audioBase64 && (
                      <span className="text-emerald-400 tabular-nums font-mono">
                        Ready · {line.durationSec.toFixed(1)}s
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {line.audioBase64 && (
                      <>
                        <button
                          type="button"
                          onClick={() => playBase64(line.id, line.audioBase64!)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 whitespace-nowrap"
                        >
                          {isPlayingThis ? (
                            <>
                              <Square className="w-3 h-3 fill-current" />
                              <span>Stop</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3 h-3 fill-current" />
                              <span>Play Line</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            downloadWav(
                              line.audioBase64!,
                              `${String(index + 1).padStart(2, '0')}-${safeSlug(character.name)}.wav`
                            )
                          }
                          title="Download this line as WAV"
                          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white bg-slate-800/70 hover:bg-slate-700 whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>WAV</span>
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => handleGenerateLine(line)}
                      disabled={isGeneratingThis || isBusy || !line.text.trim()}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600/20 hover:bg-indigo-600/35 text-indigo-200 border border-indigo-500/40 disabled:opacity-40 whitespace-nowrap transition-colors"
                    >
                      {isGeneratingThis ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Voicing...</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>{line.audioBase64 ? 'Regenerate' : 'Generate Line'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* AI Cast & Emotion Director Modal */}
      {isDirectorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-xl w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-semibold text-slate-100">
                  AI Cast & Emotion Director
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Paste your raw video script or describe a scene—we’ll cast male, female, and child roles with full expression tags.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsDirectorOpen(false)}
                className="text-slate-400 hover:text-white text-sm px-2 py-1"
              >
                Close
              </button>
            </div>

            <div className="space-y-2">
              <label htmlFor="director-prompt" className="text-xs text-slate-300 block">
                Your script or scene idea
              </label>
              <textarea
                id="director-prompt"
                rows={6}
                value={directorPrompt}
                onChange={(e) => setDirectorPrompt(e.target.value)}
                placeholder={`Example:\nA funny animated scene where a dad tries to cook pancakes, his 7-year-old son gasps when it sticks to the ceiling, his little daughter giggles, and Mom laughs when she walks into the kitchen.`}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-y leading-relaxed"
              />
            </div>

            {directorError && (
              <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-200 text-xs">
                {directorError}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsDirectorOpen(false)}
                className="px-3.5 py-2 rounded-lg text-xs text-slate-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDirectSceneWithAi}
                disabled={isDirecting}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold disabled:opacity-50"
              >
                {isDirecting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Casting & adding emotions...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>Build Cast & Dialogue</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
