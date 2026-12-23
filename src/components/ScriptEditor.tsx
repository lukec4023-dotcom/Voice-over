import React, { useRef, useState } from 'react';
import {
  FileText,
  Wand2,
  BookOpen,
  Trash2,
  Copy,
  Check,
  Sparkles,
  RefreshCw,
  PlusCircle,
  HelpCircle,
} from 'lucide-react';
import { PRESET_SCRIPTS } from '../constants/presets';
import { VoiceOverPreset } from '../types';

interface ScriptEditorProps {
  scriptText: string;
  onScriptTextChange: (newText: string) => void;
  onInsertTag: (tag: string) => void;
  onSelectPreset: (preset: VoiceOverPreset) => void;
  isGeneratingAudio: boolean;
  onGenerateAudio: () => void;
  cursorPosRef: React.MutableRefObject<number>;
  selectedVoice: string;
}

const TOP_SLEEP_TAGS = [
  { tag: '<whispering>', label: 'Whispering', emoji: '🌙' },
  { tag: '<breath>', label: 'Breath', emoji: '🌬️' },
  { tag: '<short pause>', label: 'Short Pause', emoji: '⏱️' },
  { tag: '<sighs>', label: 'Sighs', emoji: '✨' },
  { tag: '<yawn>', label: 'Yawn', emoji: '🥱' },
  { tag: '<long pause>', label: 'Long Pause', emoji: '🌌' },
  { tag: '<chuckle>', label: 'Chuckle', emoji: '☺️' },
  { tag: '<exhales>', label: 'Exhales', emoji: '🍃' },
];

export const ScriptEditor: React.FC<ScriptEditorProps> = ({
  scriptText,
  onScriptTextChange,
  onInsertTag,
  onSelectPreset,
  isGeneratingAudio,
  onGenerateAudio,
  cursorPosRef,
  selectedVoice,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState<boolean>(false);
  const [aiIdea, setAiIdea] = useState<string>('');
  const [aiCategory, setAiCategory] = useState<string>('sleep');
  const [isComposing, setIsComposing] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Sync cursor position
  const handleSelectionChange = () => {
    if (textareaRef.current) {
      cursorPosRef.current = textareaRef.current.selectionStart;
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(scriptText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    onScriptTextChange('');
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  // Find tags present in current text
  const tagsFound = scriptText.match(/<[^>]+>/g) || [];
  const wordCount = scriptText.trim() ? scriptText.trim().split(/\s+/).length : 0;
  const charCount = scriptText.length;

  const handleComposeWithAi = async () => {
    setIsComposing(true);
    setAiError(null);
    try {
      const res = await fetch('/api/tts/compose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: aiIdea || 'Peaceful sleep sanctuary in an autumn cabin',
          category: aiCategory,
          voiceStyle: aiCategory === 'sleep' ? 'Sleep ASMR Whisper' : 'Professional Voice Over',
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to compose script.');
      }

      const data = await res.json();
      if (data.script) {
        onScriptTextChange(data.script);
        setIsAiModalOpen(false);
        setAiIdea('');
      }
    } catch (err: any) {
      setAiError(err.message || 'Could not connect to scriptwriter.');
    } finally {
      setIsComposing(false);
    }
  };

  return (
    <div className="bg-slate-900/70 border border-slate-800/80 backdrop-blur-xl rounded-2xl p-5 shadow-xl flex flex-col">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3 pb-3 border-b border-slate-800/70">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              Voice Over & ASMR Script
            </h3>
            <p className="text-xs text-slate-400">
              Embed tags like &lt;whispering&gt;, &lt;breath&gt;, &lt;yawn&gt; for human acoustic nuance
            </p>
          </div>
        </div>

        {/* Action Buttons: Presets, AI Writer, Clear */}
        <div className="flex items-center gap-2">
          {/* Preset Selector Dropdown */}
          <div className="relative group">
            <button className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700/60 transition-colors">
              <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
              <span>Presets</span>
            </button>
            <div className="absolute right-0 mt-1 w-64 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl p-2 hidden group-hover:block z-30 animate-in fade-in">
              <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-2 py-1">
                Curated Sleep & Voice Over Scripts
              </div>
              {PRESET_SCRIPTS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => onSelectPreset(preset)}
                  className="w-full text-left p-2 rounded-lg hover:bg-slate-800/80 transition-colors text-xs text-slate-200 block"
                >
                  <div className="font-medium text-slate-100">{preset.title}</div>
                  <div className="text-[10px] text-slate-400 line-clamp-1">{preset.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* AI Scriptwriter Assistant */}
          <button
            onClick={() => setIsAiModalOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium bg-gradient-to-r from-indigo-600/30 to-purple-600/30 hover:from-indigo-600/50 hover:to-purple-600/50 text-indigo-200 border border-indigo-500/40 transition-all shadow-sm"
          >
            <Wand2 className="w-3.5 h-3.5 text-indigo-300" />
            <span>AI Scriptwriter</span>
          </button>

          <button
            onClick={handleCopy}
            disabled={!scriptText}
            title="Copy script"
            className="p-1.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors disabled:opacity-30"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>

          <button
            onClick={handleClear}
            disabled={!scriptText}
            title="Clear script"
            className="p-1.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-rose-400 transition-colors disabled:opacity-30"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick Insert Strip */}
      <div className="flex items-center gap-1.5 mb-2 overflow-x-auto pb-1 text-xs">
        <span className="text-[11px] text-slate-400 whitespace-nowrap mr-1 font-medium">
          Quick insert:
        </span>
        {TOP_SLEEP_TAGS.map((t) => (
          <button
            key={t.tag}
            onClick={() => onInsertTag(t.tag)}
            className="px-2 py-1 rounded-lg bg-slate-950/60 hover:bg-indigo-950/50 text-slate-300 hover:text-indigo-300 border border-slate-800/80 hover:border-indigo-500/40 text-[11px] font-mono flex items-center gap-1 transition-all whitespace-nowrap active:scale-95"
          >
            <span>{t.emoji}</span>
            <span>{t.tag}</span>
          </button>
        ))}
      </div>

      {/* Main Textarea */}
      <div className="relative mb-3">
        <textarea
          ref={textareaRef}
          value={scriptText}
          onChange={(e) => onScriptTextChange(e.target.value)}
          onSelect={handleSelectionChange}
          onKeyUp={handleSelectionChange}
          onClick={handleSelectionChange}
          rows={7}
          placeholder="Write or paste your sleep ASMR script here... Use tags like <whispering> It is time to sleep... <breath> <yawn> <short pause> rest now. </whispering>"
          className="w-full bg-slate-950/70 border border-slate-800 rounded-xl p-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/40 font-sans leading-relaxed resize-y custom-scrollbar"
        />
      </div>

      {/* Footer Info: Counts, Tag Chips & Big Generate Button */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
          <span>{wordCount} words</span>
          <span>•</span>
          <span>{charCount} characters</span>
          <span>•</span>
          <span className="text-indigo-400 font-semibold">{tagsFound.length} tags detected</span>
        </div>

        {/* Generate Button */}
        <button
          onClick={onGenerateAudio}
          disabled={isGeneratingAudio || !scriptText.trim()}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-600 to-indigo-600 hover:from-indigo-400 hover:to-purple-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/30 transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isGeneratingAudio ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Generating with Gemini 3.8 Flash TTS...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Generate Audio Voice Over</span>
            </>
          )}
        </button>
      </div>

      {/* AI Scriptwriter Modal */}
      {isAiModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-5 max-w-lg w-full shadow-2xl relative">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Wand2 className="w-4 h-4 text-indigo-400" />
                <h4 className="text-sm font-semibold text-slate-100">
                  AI Sleep ASMR & Voice Over Scriptwriter
                </h4>
              </div>
              <button
                onClick={() => setIsAiModalOpen(false)}
                className="text-slate-400 hover:text-slate-200 text-xs px-2 py-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3.5 mb-5">
              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1.5">
                  Category
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'sleep', label: 'Sleep ASMR' },
                    { id: 'narration', label: 'Documentary' },
                    { id: 'commercial', label: 'Commercial' },
                  ].map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setAiCategory(c.id)}
                      className={`p-2 rounded-xl text-xs font-medium text-center border transition-all ${
                        aiCategory === c.id
                          ? 'bg-indigo-600 text-white border-indigo-500'
                          : 'bg-slate-950/50 text-slate-400 border-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1">
                  Topic or Setting Idea
                </label>
                <input
                  type="text"
                  placeholder="e.g. Rainy midnight attic sanctuary, cozy blankets, gentle sleep affirmation..."
                  value={aiIdea}
                  onChange={(e) => setAiIdea(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {aiError && (
                <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                  {aiError}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAiModalOpen(false)}
                className="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleComposeWithAi}
                disabled={isComposing}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-indigo-950/40 disabled:opacity-40"
              >
                {isComposing ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Composing script...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Generate Script</span>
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
