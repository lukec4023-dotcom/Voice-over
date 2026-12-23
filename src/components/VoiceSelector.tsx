import React, { useState } from 'react';
import { Mic2, UserCheck, Sparkles, SlidersHorizontal, Settings2 } from 'lucide-react';
import { GEMINI_VOICES, VOICE_STYLES } from '../constants/presets';
import { VoiceOption } from '../types';

interface VoiceSelectorProps {
  selectedVoice: string;
  onSelectVoice: (voiceId: string) => void;
  stylePrompt: string;
  onStylePromptChange: (style: string) => void;
}

export const VoiceSelector: React.FC<VoiceSelectorProps> = ({
  selectedVoice,
  onSelectVoice,
  stylePrompt,
  onStylePromptChange,
}) => {
  const [isCustomStyleOpen, setIsCustomStyleOpen] = useState<boolean>(false);

  return (
    <div className="bg-slate-900/70 border border-slate-800/80 backdrop-blur-xl rounded-2xl p-5 shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-800/70">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Mic2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              Voice Model & Delivery Style
            </h3>
            <p className="text-xs text-slate-400">
              Gemini 3.8 Flash TTS expressive personas
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsCustomStyleOpen(!isCustomStyleOpen)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-medium border transition-colors ${
            isCustomStyleOpen
              ? 'bg-indigo-600/30 border-indigo-500 text-indigo-200'
              : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Settings2 className="w-3.5 h-3.5" />
          <span>{isCustomStyleOpen ? 'Hide Custom Prompt' : 'Custom Style'}</span>
        </button>
      </div>

      {/* Voice Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 mb-4">
        {GEMINI_VOICES.map((voice) => {
          const isSelected = selectedVoice === voice.id;
          return (
            <div
              key={voice.id}
              onClick={() => onSelectVoice(voice.id)}
              className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                isSelected
                  ? 'bg-indigo-950/40 border-indigo-500/60 shadow-md shadow-indigo-950/40 ring-1 ring-indigo-500/30'
                  : 'bg-slate-950/40 border-slate-800/70 hover:border-slate-700/80 hover:bg-slate-800/30'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                  {voice.name}
                  {voice.id === 'Charon' && (
                    <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-amber-500/25 text-amber-300 border border-amber-500/40 font-semibold font-mono">
                      Exact Voice
                    </span>
                  )}
                </span>
                <span className="text-[10px] text-slate-400 uppercase font-mono">
                  {voice.gender}
                </span>
              </div>
              <div className="text-[11px] font-medium text-indigo-300 line-clamp-1 mb-1">
                {voice.character}
              </div>
              <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed">
                {voice.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Delivery Style Presets */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
          <SlidersHorizontal className="w-3 h-3 text-indigo-400" />
          <span>Speech Delivery Preset</span>
        </label>
        <div className="flex flex-wrap gap-1.5">
          {VOICE_STYLES.map((style) => {
            const isActive = stylePrompt === style.prompt;
            return (
              <button
                key={style.id}
                onClick={() => onStylePromptChange(style.prompt)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-950/50'
                    : 'bg-slate-950/50 text-slate-400 hover:text-slate-200 border border-slate-800/70 hover:bg-slate-800/40'
                }`}
              >
                {style.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Style Prompt Box */}
      {isCustomStyleOpen && (
        <div className="mt-3.5 p-3 rounded-xl bg-slate-950/70 border border-slate-800 animate-in fade-in">
          <label className="text-[11px] font-mono text-slate-400 block mb-1">
            Gemini TTS Speech Metadata Style Prompt (speechMetadata.style):
          </label>
          <textarea
            value={stylePrompt}
            onChange={(e) => onStylePromptChange(e.target.value)}
            rows={2}
            className="w-full bg-slate-900 border border-slate-700/70 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono resize-none"
            placeholder="e.g. Whispered, slow, intimate ASMR voice, soft and breathy, gentle bedtime cadence..."
          />
        </div>
      )}
    </div>
  );
};
