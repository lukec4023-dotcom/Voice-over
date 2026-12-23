import React, { useState, useRef } from 'react';
import {
  FolderHeart,
  Play,
  Pause,
  Trash2,
  Download,
  Share2,
  Clock,
  Sparkles,
  Search,
  ExternalLink,
  Star,
  RotateCcw,
  Check,
  AlertTriangle,
  Music,
} from 'lucide-react';
import { SavedVoiceItem } from '../types';

interface VoiceLibraryProps {
  library: SavedVoiceItem[];
  onDeleteVoice: (id: string) => void;
  onClearLibrary: () => void;
  onLoadVoiceToStudio: (item: SavedVoiceItem) => void;
  onToggleFavorite: (id: string) => void;
  activeAudioUrl: string | null;
}

export const VoiceLibrary: React.FC<VoiceLibraryProps> = ({
  library,
  onDeleteVoice,
  onClearLibrary,
  onLoadVoiceToStudio,
  onToggleFavorite,
  activeAudioUrl,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterVoice, setFilterVoice] = useState<string>('all');
  const [filterFavoritesOnly, setFilterFavoritesOnly] = useState<boolean>(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [itemToDelete, setItemToDelete] = useState<SavedVoiceItem | null>(null);
  const [isConfirmClearOpen, setIsConfirmClearOpen] = useState<boolean>(false);
  const audioPreviewRef = useRef<HTMLAudioElement | null>(null);

  // Filter voices
  const filteredItems = library.filter((item) => {
    const matchesSearch =
      searchQuery === '' ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.scriptText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.voice.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesVoice = filterVoice === 'all' || item.voice === filterVoice;
    const matchesFavorite = !filterFavoritesOnly || item.isFavorite;

    return matchesSearch && matchesVoice && matchesFavorite;
  });

  const handlePlayPreview = (item: SavedVoiceItem) => {
    if (!item.audioUrl) return;

    if (playingId === item.id) {
      if (audioPreviewRef.current) {
        audioPreviewRef.current.pause();
      }
      setPlayingId(null);
    } else {
      if (audioPreviewRef.current) {
        audioPreviewRef.current.src = item.audioUrl;
        audioPreviewRef.current.play().then(() => {
          setPlayingId(item.id);
        }).catch(console.error);
      }
    }
  };

  const downloadItemWav = (item: SavedVoiceItem) => {
    if (!item.audioUrl) return;
    const a = document.createElement('a');
    a.href = item.audioUrl;
    a.download = `${item.title.toLowerCase().replace(/\s+/g, '-')}.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const formatTimestamp = (ts: number) => {
    const diff = Date.now() - ts;
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  // Unique voices list in library
  const availableVoices = Array.from(new Set(library.map((i) => i.voice)));

  return (
    <div className="bg-slate-900/70 border border-slate-800/80 backdrop-blur-xl rounded-2xl p-5 shadow-xl">
      {/* Hidden audio element for standalone previews */}
      <audio
        ref={audioPreviewRef}
        onEnded={() => setPlayingId(null)}
        onError={() => setPlayingId(null)}
      />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800/70">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <FolderHeart className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-slate-100">
                Voice & ASMR Library
              </h3>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 font-mono">
                {library.length} {library.length === 1 ? 'Voice' : 'Voices'} Saved
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Browse, replay, export, or delete your generated sleep voice recordings
            </p>
          </div>
        </div>

        {/* Clear Library Button */}
        {library.length > 0 && (
          <button
            onClick={() => setIsConfirmClearOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-medium text-slate-400 hover:text-rose-400 border border-slate-800 hover:border-rose-500/30 hover:bg-rose-500/10 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Library</span>
          </button>
        )}
      </div>

      {/* Search and Filters */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-4">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search saved voice recordings or scripts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-slate-950/60 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500/60 focus:ring-1 focus:ring-purple-500/30"
          />
        </div>

        {/* Voice and Favorites Filter */}
        <div className="flex items-center gap-2">
          {availableVoices.length > 1 && (
            <select
              value={filterVoice}
              onChange={(e) => setFilterVoice(e.target.value)}
              className="bg-slate-950/60 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-purple-500"
            >
              <option value="all">All Voices</option>
              {availableVoices.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          )}

          <button
            onClick={() => setFilterFavoritesOnly(!filterFavoritesOnly)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
              filterFavoritesOnly
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${filterFavoritesOnly ? 'fill-amber-400 text-amber-400' : ''}`} />
            <span>Favorites</span>
          </button>
        </div>
      </div>

      {/* Library Items List */}
      {filteredItems.length === 0 ? (
        <div className="py-12 px-4 rounded-xl border border-dashed border-slate-800 bg-slate-950/30 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-3">
            <Music className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-semibold text-slate-200 mb-1">
            {searchQuery || filterFavoritesOnly || filterVoice !== 'all'
              ? 'No matching voice recordings found'
              : 'Your Voice Library is empty'}
          </h4>
          <p className="text-xs text-slate-400 max-w-sm mb-4">
            {searchQuery || filterFavoritesOnly || filterVoice !== 'all'
              ? 'Try adjusting your search terms or filters.'
              : 'Generate an audio voice over in the studio above, and it will be saved right here in your library!'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[480px] overflow-y-auto pr-1 custom-scrollbar">
          {filteredItems.map((item) => {
            const isPlayingThis = playingId === item.id;
            const isLoadedInStudio = activeAudioUrl === item.audioUrl;

            return (
              <div
                key={item.id}
                className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                  isLoadedInStudio
                    ? 'bg-slate-800/80 border-purple-500/50 shadow-md ring-1 ring-purple-500/30'
                    : 'bg-slate-950/50 border-slate-800 hover:border-slate-700/80 hover:bg-slate-900/40'
                }`}
              >
                <div>
                  {/* Top Bar: Title, Voice Badge & Favorite */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-slate-100 truncate">
                          {item.title}
                        </h4>
                        <span className="text-[10px] px-2 py-0.2 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-mono font-medium shrink-0">
                          {item.voice}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                        <Clock className="w-3 h-3 text-slate-500" />
                        <span>{formatTimestamp(item.createdAt)}</span>
                        {item.duration && (
                          <>
                            <span>•</span>
                            <span>{Math.round(item.duration)}s</span>
                          </>
                        )}
                        {isLoadedInStudio && (
                          <span className="text-purple-400 font-semibold">• Active in Studio</span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => onToggleFavorite(item.id)}
                      className="text-slate-500 hover:text-amber-400 p-1 transition-colors"
                      title={item.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                    >
                      <Star
                        className={`w-4 h-4 ${
                          item.isFavorite ? 'fill-amber-400 text-amber-400' : ''
                        }`}
                      />
                    </button>
                  </div>

                  {/* Script Excerpt */}
                  <p className="text-[11px] text-slate-300 line-clamp-3 leading-relaxed font-sans bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/60 mb-3">
                    {item.scriptText}
                  </p>
                </div>

                {/* Bottom Action Bar */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/60">
                  {/* Play Preview & Load in Studio */}
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handlePlayPreview(item)}
                      className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        isPlayingThis
                          ? 'bg-purple-600 text-white shadow-sm shadow-purple-950/50'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                      }`}
                      title={isPlayingThis ? 'Pause preview' : 'Play preview'}
                    >
                      {isPlayingThis ? (
                        <Pause className="w-3.5 h-3.5 fill-current" />
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-current" />
                      )}
                      <span>{isPlayingThis ? 'Pause' : 'Play'}</span>
                    </button>

                    <button
                      onClick={() => onLoadVoiceToStudio(item)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800/70 hover:bg-slate-700 text-slate-300 hover:text-slate-100 transition-colors"
                      title="Load script and audio into the main studio player"
                    >
                      <ExternalLink className="w-3 h-3 text-indigo-400" />
                      <span>Open in Studio</span>
                    </button>
                  </div>

                  {/* Download and DELETE VOICE BUTTON */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => downloadItemWav(item)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                      title="Download WAV file"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>

                    {/* Delete Voice Button */}
                    <button
                      onClick={() => setItemToDelete(item)}
                      className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/30 transition-all"
                      title="Delete voice recording permanently"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                      <span className="hidden sm:inline">Delete Voice</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Single Voice Delete Confirmation Modal */}
      {itemToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-5 max-w-sm w-full shadow-2xl">
            <div className="flex items-center gap-2.5 text-rose-400 mb-3">
              <AlertTriangle className="w-5 h-5" />
              <h4 className="text-sm font-bold text-slate-100">
                Delete Voice Recording?
              </h4>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              Are you sure you want to delete <strong className="text-white">"{itemToDelete.title}"</strong> ({itemToDelete.voice})? This action cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteVoice(itemToDelete.id);
                  if (playingId === itemToDelete.id) {
                    if (audioPreviewRef.current) audioPreviewRef.current.pause();
                    setPlayingId(null);
                  }
                  setItemToDelete(null);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-md shadow-rose-950/50 flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Voice</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear All Confirmation Modal */}
      {isConfirmClearOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-5 max-w-sm w-full shadow-2xl">
            <div className="flex items-center gap-2.5 text-rose-400 mb-3">
              <AlertTriangle className="w-5 h-5" />
              <h4 className="text-sm font-bold text-slate-100">
                Clear Entire Voice Library?
              </h4>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              This will permanently delete all {library.length} saved voice recordings from your library.
            </p>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsConfirmClearOpen(false)}
                className="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearLibrary();
                  if (audioPreviewRef.current) audioPreviewRef.current.pause();
                  setPlayingId(null);
                  setIsConfirmClearOpen(false);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-md shadow-rose-950/50 flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
