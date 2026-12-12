import React from 'react';
import { Track } from '../types/music';
import { AlbumArt } from './AlbumArt';

interface FavoritesViewProps {
  tracks: Track[];
  currentTrackId: string;
  searchQuery: string;
  onPlayTrack: (trackId: string) => void;
  onToggleFavorite: (trackId: string) => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  tracks,
  currentTrackId,
  searchQuery,
  onPlayTrack,
  onToggleFavorite,
}) => {
  const q = searchQuery.trim().toLowerCase();
  const favs = tracks.filter(
    (t) =>
      t.favorite &&
      (!q ||
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.path.toLowerCase().includes(q))
  );

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div className="flex items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-dark-on-surface-variant uppercase tracking-wider">
            Starred Local Tracks
          </span>
          <h1 className="font-headline text-display-lg text-dark-on-surface">Favorites</h1>
        </div>
        <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
          {favs.length} {favs.length === 1 ? 'track' : 'tracks'}
        </span>
      </div>

      {favs.length === 0 ? (
        <div className="p-gutter-xl rounded-lg bg-dark-surface-container border border-dark-outline-variant/30 text-center flex flex-col items-center gap-gutter-sm">
          <span className="material-symbols-outlined text-3xl text-dark-on-surface-variant" aria-hidden="true">
            favorite_border
          </span>
          <span className="font-title text-title-md text-dark-on-surface">
            No favorite tracks yet
          </span>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Click the heart icon on any playing track or album to star it here.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-gutter-xs">
          {favs.map((track) => {
            const isCurrent = track.id === currentTrackId;
            return (
              <div
                key={track.id}
                className={`w-full flex items-center justify-between gap-gutter-md p-gutter-md rounded-md transition-colors duration-state-change ${
                  isCurrent
                    ? 'bg-dark-surface-container-high'
                    : 'bg-dark-surface-container-low hover:bg-dark-surface-container-high'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onPlayTrack(track.id)}
                  className="flex items-center gap-gutter-md min-w-0 flex-1 text-left"
                >
                  <AlbumArt
                    src={track.art}
                    alt={track.album}
                    className="w-11 h-11 rounded-sm object-cover shrink-0"
                  />
                  <div className="flex flex-col min-w-0">
                    <span
                      className={`font-title text-title-md truncate ${
                        isCurrent ? 'text-dark-primary' : 'text-dark-on-surface'
                      }`}
                    >
                      {track.title}
                    </span>
                    <span className="font-body text-body-sm text-dark-on-surface-variant truncate">
                      {track.artist} · {track.path}
                    </span>
                  </div>
                </button>
                <div className="flex items-center gap-gutter-md shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(track.id)}
                    aria-label={`Remove ${track.title} from favorites`}
                    className="p-gutter-xs rounded-full text-accent hover:bg-dark-surface-bright transition-colors"
                  >
                    <span
                      className="material-symbols-outlined text-title-md material-symbols-filled"
                      aria-hidden="true"
                    >
                      favorite
                    </span>
                  </button>
                  <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                    {track.durationStr}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
