import { useMemo, useState } from 'react';
import {
  ChevronRight,
  Folder,
  Heart,
  ListPlus,
  Music,
  Play,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { usePlayer } from '@/context/PlayerContext';
import type { LibraryCategory, Track } from '@/types/player';

const TABS: { id: LibraryCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'artists', label: 'Artists' },
  { id: 'albums', label: 'Albums' },
  { id: 'genres', label: 'Genres' },
  { id: 'playlists', label: 'Playlists' },
  { id: 'recent', label: 'Recent' },
  { id: 'favorites', label: 'Favs' },
  { id: 'folders', label: 'Folders' },
];

function fmtTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function LibraryScreen() {
  const {
    deviceTheme,
    tracks,
    currentTrack,
    isPlaying,
    playTrack,
    navigate,
    favorites,
    toggleFavorite,
    recentlyPlayed,
    playlists,
    createPlaylist,
    addTrackToPlaylist,
    deletePlaylist,
    sdInserted,
  } = usePlayer();

  const [category, setCategory] = useState<LibraryCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<string | null>(null);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [showNewPlaylist, setShowNewPlaylist] = useState(false);
  const [addTargetTrack, setAddTargetTrack] = useState<Track | null>(null);

  const isDark = deviceTheme === 'dark';

  const filteredAll = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return tracks;
    return tracks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.album.toLowerCase().includes(q) ||
        t.genre.toLowerCase().includes(q)
    );
  }, [tracks, searchQuery]);

  const groups = useMemo(() => {
    if (category === 'artists') {
      return Array.from(new Set(tracks.map((t) => t.artist))).map((name) => ({
        name,
        count: tracks.filter((t) => t.artist === name).length,
      }));
    }
    if (category === 'albums') {
      return Array.from(new Set(tracks.map((t) => t.album))).map((name) => ({
        name,
        count: tracks.filter((t) => t.album === name).length,
      }));
    }
    if (category === 'genres') {
      return Array.from(new Set(tracks.map((t) => t.genre))).map((name) => ({
        name,
        count: tracks.filter((t) => t.genre === name).length,
      }));
    }
    if (category === 'folders') {
      return Array.from(new Set(tracks.map((t) => t.folderPath))).map((name) => ({
        name,
        count: tracks.filter((t) => t.folderPath === name).length,
      }));
    }
    return [];
  }, [category, tracks]);

  const visibleTracks = useMemo(() => {
    if (category === 'all') return filteredAll;
    if (category === 'recent') {
      return recentlyPlayed
        .map((id) => tracks.find((t) => t.id === id))
        .filter((t): t is Track => Boolean(t));
    }
    if (category === 'favorites') {
      return tracks.filter((t) => favorites.includes(t.id));
    }
    if (category === 'playlists' && groupFilter) {
      const pl = playlists.find((p) => p.id === groupFilter);
      if (!pl) return [];
      return pl.trackIds
        .map((id) => tracks.find((t) => t.id === id))
        .filter((t): t is Track => Boolean(t));
    }
    if (groupFilter) {
      if (category === 'artists') return tracks.filter((t) => t.artist === groupFilter);
      if (category === 'albums') return tracks.filter((t) => t.album === groupFilter);
      if (category === 'genres') return tracks.filter((t) => t.genre === groupFilter);
      if (category === 'folders') return tracks.filter((t) => t.folderPath === groupFilter);
    }
    return [];
  }, [category, filteredAll, favorites, groupFilter, playlists, recentlyPlayed, tracks]);

  const selectTab = (tab: LibraryCategory) => {
    setCategory(tab);
    setGroupFilter(null);
  };

  if (!sdInserted) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center select-none">
        <Folder className="w-8 h-8 opacity-35 mb-2" />
        <div className="text-[13px] font-semibold">microSD Card Not Detected</div>
        <p className="text-[11px] opacity-65 mt-1 max-w-[260px]">
          Insert the microSD card in the Hardware I/O dock to browse your local MP3 library.
        </p>
      </div>
    );
  }

  return (
    <div className="h-full w-full flex flex-col select-none relative">
      {/* Category Strip */}
      <div
        className={`flex items-center gap-1 px-2 py-1.5 overflow-x-auto device-scroll border-b shrink-0 ${
          isDark ? 'border-[#2E2A26] bg-[#1A1815]' : 'border-[#D4CBBA] bg-[#ECE5D8]'
        }`}
      >
        {TABS.map((tab) => {
          const active = category === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => selectTab(tab.id)}
              data-testid={`lib-tab-${tab.id}`}
              className={`px-2 py-0.5 rounded text-[10px] font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'bg-[#D96B27] text-white'
                  : isDark
                  ? 'text-[#CFC7BC] hover:bg-white/10'
                  : 'text-[#3D3832] hover:bg-black/5'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Search / Sub-header */}
      <div className="px-2.5 py-1.5 flex items-center justify-between gap-2 shrink-0">
        {groupFilter ? (
          <button
            type="button"
            onClick={() => setGroupFilter(null)}
            className="text-[11px] font-medium text-[#D96B27] flex items-center gap-1 truncate"
          >
            <span>← Back</span>
            <span className="opacity-70">
              /{' '}
              {category === 'playlists'
                ? playlists.find((p) => p.id === groupFilter)?.name
                : groupFilter}
            </span>
          </button>
        ) : category === 'playlists' ? (
          <div className="flex items-center justify-between w-full gap-2">
            <span className="text-[11px] font-mono opacity-65">{playlists.length} Playlists</span>
            <button
              type="button"
              onClick={() => setShowNewPlaylist(true)}
              data-testid="lib-btn-new-playlist"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#D96B27] text-white text-[10px] font-medium"
            >
              <Plus className="w-3 h-3" /> New Playlist
            </button>
          </div>
        ) : (
          <div
            className={`flex items-center gap-1.5 flex-1 rounded border px-2 py-1 ${
              isDark ? 'bg-[#1B1916] border-[#332E28]' : 'bg-[#F8F5EE] border-[#CFC5B4]'
            }`}
          >
            <Search className="w-3 h-3 opacity-55 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (category !== 'all') setCategory('all');
              }}
              placeholder="Filter tracks, artists, albums..."
              data-testid="lib-search-input"
              className="w-full bg-transparent text-[11px] outline-none placeholder:opacity-50"
            />
            {searchQuery && (
              <button type="button" onClick={() => setSearchQuery('')}>
                <X className="w-3 h-3 opacity-55" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Scrollable List */}
      <div className="flex-1 overflow-y-auto device-scroll px-2.5 pb-2 space-y-1">
        {/* Group view (Artists / Albums / Genres / Folders) */}
        {!groupFilter &&
          ['artists', 'albums', 'genres', 'folders'].includes(category) &&
          groups.map((g) => (
            <button
              key={g.name}
              type="button"
              onClick={() => setGroupFilter(g.name)}
              className={`w-full rounded border px-2.5 py-2 flex items-center justify-between gap-2 text-left transition-colors ${
                isDark
                  ? 'bg-[#201D19] border-[#302B25] hover:bg-[#292520]'
                  : 'bg-[#EBE4D6] border-[#D3C9B8] hover:bg-[#E2D9C7]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {category === 'folders' ? (
                  <Folder className="w-3.5 h-3.5 text-[#D96B27] shrink-0" />
                ) : (
                  <Music className="w-3.5 h-3.5 text-[#D96B27] shrink-0" />
                )}
                <span className="text-[11px] font-medium truncate">{g.name}</span>
              </div>
              <div className="flex items-center gap-1 text-[10px] font-mono opacity-60 shrink-0">
                <span>{g.count}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </button>
          ))}

        {/* Playlists list */}
        {!groupFilter &&
          category === 'playlists' &&
          playlists.map((pl) => (
            <div
              key={pl.id}
              className={`rounded border px-2.5 py-2 flex items-center justify-between gap-2 ${
                isDark ? 'bg-[#201D19] border-[#302B25]' : 'bg-[#EBE4D6] border-[#D3C9B8]'
              }`}
            >
              <button
                type="button"
                onClick={() => setGroupFilter(pl.id)}
                className="flex-1 text-left min-w-0"
              >
                <div className="text-[12px] font-semibold truncate">{pl.name}</div>
                <div className="text-[10px] font-mono opacity-60">
                  {pl.trackIds.length} tracks · {pl.createdAt}
                </div>
              </button>
              <button
                type="button"
                onClick={() => deletePlaylist(pl.id)}
                title="Delete playlist"
                className="p-1 opacity-55 hover:opacity-100 hover:text-red-500"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}

        {/* Track rows */}
        {(category === 'all' ||
          category === 'recent' ||
          category === 'favorites' ||
          Boolean(groupFilter)) &&
          (visibleTracks.length === 0 ? (
            <div className="text-center py-8 text-[11px] opacity-60">No matching tracks</div>
          ) : (
            visibleTracks.map((trk) => {
              const active = trk.id === currentTrack.id;
              const isFav = favorites.includes(trk.id);
              return (
                <div
                  key={trk.id}
                  data-testid={`lib-track-${trk.id}`}
                  className={`rounded border px-2 py-1.5 flex items-center justify-between gap-2 transition-colors ${
                    active
                      ? 'border-[#D96B27] bg-[#D96B27]/12'
                      : isDark
                      ? 'bg-[#201D19] border-[#2E2924] hover:bg-[#28241F]'
                      : 'bg-[#EBE4D6] border-[#D5CCB9] hover:bg-[#E2D9C7]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      playTrack(trk.id);
                      navigate('now-playing');
                    }}
                    className="flex items-center gap-2 min-w-0 flex-1 text-left"
                  >
                    <div
                      className="w-6 h-6 rounded flex items-center justify-center shrink-0"
                      style={{ backgroundColor: trk.accentHex }}
                    >
                      <Play className={`w-3 h-3 text-white ${active && isPlaying ? 'fill-white' : ''}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className={`text-[11px] font-semibold truncate ${active ? 'text-[#D96B27]' : ''}`}>
                        {trk.title}
                      </div>
                      <div className="text-[10px] opacity-65 truncate">
                        {trk.artist} · {trk.album}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <span className="text-[10px] font-mono opacity-60 tabular-nums mr-1">
                      {fmtTime(trk.durationSec)}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(trk.id)}
                      title="Toggle Favourite"
                      className="p-1 opacity-75 hover:opacity-100"
                    >
                      <Heart className={`w-3 h-3 ${isFav ? 'fill-[#D96B27] text-[#D96B27]' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setAddTargetTrack(trk)}
                      title="Add to Playlist"
                      className="p-1 opacity-75 hover:opacity-100"
                    >
                      <ListPlus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          ))}
      </div>

      {/* Create Playlist Modal inside 480x320 screen */}
      {showNewPlaylist && (
        <div className="absolute inset-0 bg-black/55 flex items-center justify-center p-4 z-20">
          <div
            className={`w-full max-w-[300px] rounded-md border p-3 space-y-2.5 ${
              isDark ? 'bg-[#211E1A] border-[#3A342D] text-[#F4EFE6]' : 'bg-[#F3EEE4] border-[#CFC5B4] text-[#1C1917]'
            }`}
          >
            <div className="text-[12px] font-semibold">Create New Playlist</div>
            <input
              type="text"
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              placeholder="e.g. Morning Commute"
              data-testid="input-playlist-name"
              autoFocus
              className={`w-full px-2 py-1.5 rounded border text-[11px] outline-none ${
                isDark ? 'bg-[#161412] border-[#3A342D]' : 'bg-white border-[#C8BFA9]'
              }`}
            />
            <div className="flex justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setShowNewPlaylist(false)}
                className="px-2.5 py-1 rounded text-[10px] border border-current/20"
              >
                Cancel
              </button>
              <button
                type="button"
                data-testid="btn-save-playlist"
                onClick={() => {
                  createPlaylist(newPlaylistName, [currentTrack.id]);
                  setNewPlaylistName('');
                  setShowNewPlaylist(false);
                }}
                className="px-2.5 py-1 rounded text-[10px] bg-[#D96B27] text-white font-medium"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add-to-Playlist Picker */}
      {addTargetTrack && (
        <div className="absolute inset-0 bg-black/55 flex items-center justify-center p-4 z-20">
          <div
            className={`w-full max-w-[300px] rounded-md border p-3 space-y-2 ${
              isDark ? 'bg-[#211E1A] border-[#3A342D] text-[#F4EFE6]' : 'bg-[#F3EEE4] border-[#CFC5B4] text-[#1C1917]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold truncate">Add "{addTargetTrack.title}"</span>
              <button type="button" onClick={() => setAddTargetTrack(null)}>
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="space-y-1 max-h-[140px] overflow-y-auto">
              {playlists.map((pl) => (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => {
                    addTrackToPlaylist(pl.id, addTargetTrack.id);
                    setAddTargetTrack(null);
                  }}
                  className={`w-full text-left px-2 py-1.5 rounded text-[11px] border ${
                    isDark ? 'border-[#332E28] hover:bg-white/10' : 'border-[#CFC5B4] hover:bg-black/5'
                  }`}
                >
                  {pl.name} ({pl.trackIds.length})
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
