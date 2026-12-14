import React from 'react';
import { Album, MoodFilter, Track, WatchedFolder } from '../types/music';
import { AlbumArt } from './AlbumArt';

interface HomeViewProps {
  tracks: Track[];
  albums: Album[];
  watchedFolders: WatchedFolder[];
  currentTrackId: string;
  isPlaying: boolean;
  moodFilter: MoodFilter;
  searchQuery: string;
  onMoodChange: (mood: MoodFilter) => void;
  onPlayTrack: (trackId: string) => void;
  onPlayAlbum: (albumId: string) => void;
  onOpenAlbum: (albumId: string) => void;
  onShuffleAll: () => void;
  onOpenFolder: (folderPath: string) => void;
  onSeeAllAlbums: () => void;
  onBrowseTree: () => void;
}

const MOOD_CHIPS: { id: MoodFilter; label: string }[] = [
  { id: 'all', label: 'All Folders' },
  { id: 'lossless', label: '24-bit Lossless' },
  { id: 'focus', label: 'Focus' },
  { id: 'latenight', label: 'Late Night' },
  { id: 'recent', label: 'Recently Added' },
];

export const HomeView: React.FC<HomeViewProps> = ({
  tracks,
  albums,
  watchedFolders,
  currentTrackId,
  isPlaying,
  moodFilter,
  searchQuery,
  onMoodChange,
  onPlayTrack,
  onPlayAlbum,
  onOpenAlbum,
  onShuffleAll,
  onOpenFolder,
  onSeeAllAlbums,
  onBrowseTree,
}) => {
  const q = searchQuery.trim().toLowerCase();

  const filteredTracks = tracks
    .filter((t) => {
      const matchMood = moodFilter === 'all' || t.mood === moodFilter;
      const matchSearch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.album.toLowerCase().includes(q) ||
        t.folder.toLowerCase().includes(q);
      return matchMood && matchSearch;
    })
    .slice(0, 6);

  const filteredAlbums = albums.filter(
    (a) => !q || a.title.toLowerCase().includes(q) || a.artist.toLowerCase().includes(q)
  );

  return (
    <div className="flex flex-col gap-section">
      {/* Mood / Format Filter Chips */}
      <section aria-label="Library filters" className="flex flex-wrap items-center gap-gutter-sm">
        {MOOD_CHIPS.map((chip) => {
          const active = moodFilter === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => onMoodChange(chip.id)}
              className={`px-gutter-lg py-gutter-xs rounded-full font-label text-label-lg transition-colors duration-state-change whitespace-nowrap ${
                active
                  ? 'bg-dark-on-surface text-dark-surface'
                  : 'bg-dark-surface-container-high text-dark-on-surface-variant hover:text-dark-on-surface hover:bg-dark-surface-bright'
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </section>

      {/* Quick Picks (2-column compact track grid) */}
      <section className="flex flex-col gap-gutter-lg">
        <div className="flex items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-dark-on-surface-variant uppercase tracking-wider">
              Start listening from your disk
            </span>
            <h2 className="font-headline text-headline-lg text-dark-on-surface">Quick picks</h2>
          </div>
          <button
            type="button"
            onClick={onShuffleAll}
            className="px-gutter-md py-gutter-xs rounded-full border border-dark-outline-variant/60 font-label text-label-lg text-dark-on-surface hover:bg-dark-surface-container-high transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            Play all
          </button>
        </div>

        {filteredTracks.length === 0 ? (
          <div className="p-gutter-xl rounded-lg bg-dark-surface-container border border-dark-outline-variant/30 text-center flex flex-col items-center gap-gutter-sm">
            <span className="font-title text-title-md text-dark-on-surface">
              {tracks.length === 0 ? 'Your library is empty' : 'No matching tracks found'}
            </span>
            <p className="font-body text-body-sm text-dark-on-surface-variant">
              {tracks.length === 0 ? 'Use Add Folder in the sidebar to index your purchased FLAC and other local audio files.' : 'Try clearing your search filter or selecting All Folders.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-gutter-xl gap-y-gutter-sm">
            {filteredTracks.map((track) => {
              const isCurrent = track.id === currentTrackId;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => onPlayTrack(track.id)}
                  className={`group w-full flex items-center justify-between gap-gutter-md p-gutter-sm rounded-md transition-colors duration-state-change text-left ${
                    isCurrent
                      ? 'bg-dark-surface-container-high'
                      : 'hover:bg-dark-surface-container'
                  }`}
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <div className="relative w-12 h-12 rounded-sm overflow-hidden shrink-0 bg-dark-surface-container-highest">
                      <AlbumArt
                        src={track.art}
                        alt={track.album}
                        className="w-full h-full object-cover"
                      />
                      <div
                        className={`absolute inset-0 bg-dark-scrim/50 flex items-center justify-center transition-opacity duration-state-change ${
                          isCurrent ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        {isCurrent && isPlaying ? (
                          <div className="flex items-end gap-0.5 h-4">
                            <span className="w-1 h-4 bg-accent rounded-full eq-bar-1" />
                            <span className="w-1 h-3 bg-accent rounded-full eq-bar-2" />
                            <span className="w-1 h-4 bg-accent rounded-full eq-bar-3" />
                          </div>
                        ) : (
                          <span
                            className="material-symbols-outlined text-dark-on-surface text-headline-md material-symbols-filled"
                            aria-hidden="true"
                          >
                            play_arrow
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span
                        className={`font-title text-title-md truncate ${
                          isCurrent ? 'text-dark-primary' : 'text-dark-on-surface'
                        }`}
                      >
                        {track.title}
                      </span>
                      <span className="font-body text-body-sm text-dark-on-surface-variant truncate">
                        {track.artist} · {track.folder}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-gutter-md shrink-0">
                    <span className="hidden sm:inline-block font-mono text-mono-sm text-dark-on-surface-variant">
                      {track.format}
                    </span>
                    <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                      {track.durationStr}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Local Albums Shelf */}
      <section className="flex flex-col gap-gutter-lg">
        <div className="flex items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-dark-on-surface-variant uppercase tracking-wider">
              ~/Music/Lossless &amp; Bandcamp
            </span>
            <h2 className="font-headline text-headline-lg text-dark-on-surface">
              Recently played albums
            </h2>
          </div>
          <button
            type="button"
            onClick={onSeeAllAlbums}
            className="font-label text-label-lg text-dark-on-surface-variant hover:text-dark-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            See all
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-gutter-lg items-stretch">
          {filteredAlbums.map((album) => (
            <div
              key={album.id}
              className="group p-gutter-md rounded-lg bg-dark-surface-container-low hover:bg-dark-surface-container-high transition-colors duration-card-hover ease-card-hover flex flex-col gap-gutter-sm text-left h-full relative"
            >
              <div
                onClick={() => onOpenAlbum(album.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenAlbum(album.id);
                  }
                }}
                className="relative aspect-square w-full rounded-md overflow-hidden bg-dark-surface-container-highest cursor-pointer"
              >
                <AlbumArt
                  src={album.art}
                  alt={album.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-card-hover ease-card-hover"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPlayAlbum(album.id);
                  }}
                  aria-label={`Play ${album.title}`}
                  className="absolute bottom-2 right-2 w-10 h-10 rounded-full bg-accent text-light-on-primary flex items-center justify-center shadow-lg opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-card-hover hover:scale-105"
                >
                  <span
                    className="material-symbols-outlined text-headline-md material-symbols-filled"
                    aria-hidden="true"
                  >
                    play_arrow
                  </span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => onOpenAlbum(album.id)}
                className="flex flex-col gap-gutter-xs min-w-0 w-full text-left"
              >
                <h3 className="font-title text-title-md text-dark-on-surface truncate w-full">
                  {album.title}
                </h3>
                <p className="font-body text-body-sm text-dark-on-surface-variant truncate w-full">
                  {album.artist}
                </p>
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Watched Directories Overview */}
      <section className="flex flex-col gap-gutter-lg">
        <div className="flex items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-dark-on-surface-variant uppercase tracking-wider">
              macOS Local Storage
            </span>
            <h2 className="font-headline text-headline-lg text-dark-on-surface">
              Your local directories
            </h2>
          </div>
          <button
            type="button"
            onClick={onBrowseTree}
            className="font-label text-label-lg text-dark-on-surface-variant hover:text-dark-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            Browse tree
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg items-stretch">
          {watchedFolders.map((folder, index) => (
            <article
              key={folder.id}
              className="p-gutter-lg rounded-lg bg-dark-surface-container border border-dark-outline-variant/40 flex flex-col justify-between gap-gutter-md hover:bg-dark-surface-container-high transition-colors duration-card-hover"
            >
              <header className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span
                    className={`material-symbols-outlined text-headline-md ${
                      index === 0 ? 'text-accent' : 'text-dark-on-surface-variant'
                    }`}
                    aria-hidden="true"
                  >
                    folder
                  </span>
                  <span className="font-mono text-mono-sm text-dark-tertiary">{folder.status}</span>
                </div>
                <h3 className="font-title text-title-md text-dark-on-surface mt-gutter-xs truncate">
                  {folder.path}
                </h3>
                <p className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums text-balance">
                  {folder.trackCount.toLocaleString()} tracks · {folder.totalSize}
                </p>
              </header>
              <footer className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => onOpenFolder(folder.path)}
                  className="px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container-highest text-dark-on-surface hover:bg-dark-surface-bright transition-colors duration-state-change whitespace-nowrap"
                >
                  <span className="font-label text-label-lg">Open Folder</span>
                </button>
              </footer>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
