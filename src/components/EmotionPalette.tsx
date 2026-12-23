import React, { useState } from 'react';
import { Sparkles, Search, Plus, Info } from 'lucide-react';
import { ALL_EMOTIONS, EMOTION_CATEGORIES } from '../constants/emotions';
import { EmotionCategory, EmotionTag } from '../types';

interface EmotionPaletteProps {
  onInsertTag: (tag: string, isPaired?: boolean) => void;
  currentScriptText: string;
}

export const EmotionPalette: React.FC<EmotionPaletteProps> = ({
  onInsertTag,
  currentScriptText,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<EmotionCategory>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedTagDetail, setSelectedTagDetail] = useState<EmotionTag | null>(null);

  // Filter emotions based on category and search
  const filteredEmotions = ALL_EMOTIONS.filter((emotion) => {
    const matchesCategory =
      selectedCategory === 'all' || emotion.category === selectedCategory;
    const matchesSearch =
      searchQuery === '' ||
      emotion.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emotion.tag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emotion.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Calculate occurrences of tag in current script
  const getTagUsageCount = (tag: string) => {
    if (!currentScriptText) return 0;
    const escapedTag = tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escapedTag, 'g');
    const matches = currentScriptText.match(regex);
    return matches ? matches.length : 0;
  };

  return (
    <div className="bg-slate-900/70 border border-slate-800/80 backdrop-blur-xl rounded-2xl p-5 shadow-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-pink-500/15 border border-pink-500/30 flex items-center justify-center text-pink-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <span>Emotion & Vocal Burst Palette</span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300 border border-pink-500/30 font-mono">
                {ALL_EMOTIONS.length} Tags
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Click any emotion chip to inject naturally into your ASMR script
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search 40 emotions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 pr-3 py-1.5 bg-slate-950/60 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 w-44 md:w-56"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 mb-4 pb-2 border-b border-slate-800/70">
        {EMOTION_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id as EmotionCategory)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
              selectedCategory === cat.id
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-900/50'
                : 'bg-slate-950/40 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Emotion Chips Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 max-h-[290px] overflow-y-auto pr-1 custom-scrollbar">
        {filteredEmotions.map((emotion) => {
          const usageCount = getTagUsageCount(emotion.tag);
          const isSelected = selectedTagDetail?.tag === emotion.tag;

          return (
            <div
              key={emotion.tag}
              className={`group flex items-center justify-between p-2 rounded-xl border text-xs transition-all cursor-pointer select-none ${
                usageCount > 0
                  ? 'bg-indigo-950/30 border-indigo-500/40 text-indigo-200'
                  : 'bg-slate-950/40 border-slate-800/70 text-slate-300 hover:border-slate-700 hover:bg-slate-800/50'
              } ${isSelected ? 'ring-1 ring-pink-500/50 border-pink-500/40' : ''}`}
              onClick={() => onInsertTag(emotion.tag)}
              title={`${emotion.name}: ${emotion.description}. Click to insert.`}
            >
              <div className="flex items-center gap-1.5 truncate">
                <span className="text-sm">{emotion.emoji}</span>
                <span className="font-mono text-[11px] font-medium truncate">
                  {emotion.tag}
                </span>
              </div>

              <div className="flex items-center gap-1">
                {usageCount > 0 && (
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-indigo-500/30 text-indigo-300 font-bold">
                    {usageCount}
                  </span>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedTagDetail(selectedTagDetail?.tag === emotion.tag ? null : emotion);
                  }}
                  className="text-slate-500 hover:text-slate-300 p-0.5 rounded transition-colors"
                  title="View acoustic effect info"
                >
                  <Info className="w-3 h-3" />
                </button>
                <Plus className="w-3 h-3 text-slate-500 group-hover:text-indigo-400 transition-colors" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Tag Detail Drawer / Tip */}
      {selectedTagDetail && (
        <div className="mt-3.5 p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs flex items-start justify-between gap-3 animate-in fade-in">
          <div className="flex items-start gap-2.5">
            <span className="text-xl">{selectedTagDetail.emoji}</span>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-indigo-300 font-bold">
                  {selectedTagDetail.tag}
                </span>
                <span className="text-slate-400">({selectedTagDetail.name})</span>
              </div>
              <p className="text-slate-300 text-[11px] mt-0.5">
                {selectedTagDetail.description}
              </p>
              <p className="text-slate-500 text-[10px] mt-1 font-mono italic">
                Example: "{selectedTagDetail.example}"
              </p>
            </div>
          </div>
          <button
            onClick={() => onInsertTag(selectedTagDetail.tag)}
            className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold whitespace-nowrap shadow-sm"
          >
            Insert Tag
          </button>
        </div>
      )}
    </div>
  );
};
