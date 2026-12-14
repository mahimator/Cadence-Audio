import React from 'react';
import { Album, Track } from '../types/music';
import { AlbumArt } from './AlbumArt';

interface AlbumDetailViewProps {
  album: Album;
  tracks: Track[];
  currentTrackId: string;
  isPlaying: boolean;
  onPlayTrack: (trackId: string) => void;
  onPlayAlbum: (albumId: string) => void;
  onShuffleAlbum: (albumId: string) => void;
  onToggleAlbumFavorite: (albumId: string) => void;
}

export const AlbumDetailView: React.FC<AlbumDetailViewProps> = ({
  album,
  tracks,
  currentTrackId,
  isPlaying,
  onPlayTrack,
  onPlayAlbum,
  onShuffleAlbum,
  onToggleAlbumFavorite,
}) => {
  const sortedTracks = [...tracks].sort((a, b) =>
    a.trackNumber.localeCompare(b.trackNumber, undefined, { numeric: true })
  );

  return (
    <div className="flex flex-col gap-section max-w-5xl">
      {/* Album Hero Header */}
      <section className="flex flex-col md:flex-row items-start md:items-end gap-gutter-xl">
        <div className="w-56 h-56 rounded-lg overflow-hidden shadow-2xl shrink-0 bg-dark-surface-container-high">
          <AlbumArt
            src={album.art}
            alt={`${album.title} cover art`}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex flex-col gap-gutter-md min-w-0">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="px-gutter-sm py-gutter-xs rounded bg-dark-surface-container-high font-mono text-mono-sm text-dark-primary">
              {album.format}
            </span>
            <span className="font-body text-body-sm text-dark-on-surface-variant">
              Local Album · {album.year || 'Unknown year'}
            </span>
          </div>
          <h1 className="font-headline text-display-lg text-dark-on-surface text-balance">
            {album.title}
          </h1>
          <p className="font-title text-title-md text-dark-on-surface-variant">
            {album.artist} · {sortedTracks.length} tracks · {album.totalDuration} ·{' '}
            {album.totalSize}
          </p>
          <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={() => onPlayAlbum(album.id)}
              className="inline-flex items-center gap-gutter-sm px-gutter-xl py-gutter-sm rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container active:scale-95 transition-transform duration-state-change whitespace-nowrap"
            >
              <span
                className="material-symbols-outlined text-title-md material-symbols-filled"
                aria-hidden="true"
              >
                play_arrow
              </span>
              <span className="font-label text-label-lg">Play Album</span>
            </button>
            <button
              type="button"
              onClick={() => onShuffleAlbum(album.id)}
              className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant/50 hover:bg-dark-surface-bright transition-colors duration-state-change whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                shuffle
              </span>
              <span className="font-label text-label-lg">Shuffle</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleAlbumFavorite(album.id)}
              aria-label={album.favorite ? 'Unfavorite album' : 'Favorite album'}
              className={`w-10 h-10 rounded-full bg-dark-surface-container-high inline-flex items-center justify-center hover:bg-dark-surface-bright transition-colors duration-state-change ${
                album.favorite ? 'text-accent' : 'text-dark-on-surface-variant'
              }`}
            >
              <span
                className={`material-symbols-outlined text-title-md ${
                  album.favorite ? 'material-symbols-filled' : ''
                }`}
                aria-hidden="true"
              >
                favorite
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Tracklist Table */}
      <section className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant/30 overflow-hidden">
        <div className="grid grid-cols-12 gap-gutter-md px-gutter-lg py-gutter-sm border-b border-dark-outline-variant/30 font-label text-label-sm text-dark-on-surface-variant uppercase tracking-wider">
          <div className="col-span-1">#</div>
          <div className="col-span-6">Track</div>
          <div className="col-span-2">Format</div>
          <div className="col-span-2">Size</div>
          <div className="col-span-1 text-right">Time</div>
        </div>
        <div className="divide-y divide-dark-outline-variant/20">
          {sortedTracks.map((t) => {
            const active = t.id === currentTrackId;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onPlayTrack(t.id)}
                className={`w-full grid grid-cols-12 gap-gutter-md items-center px-gutter-lg py-gutter-md text-left transition-colors duration-state-change ${
                  active
                    ? 'bg-dark-surface-container-high'
                    : 'hover:bg-dark-surface-container'
                }`}
              >
                <div
                  className={`col-span-1 font-mono text-mono-sm tabular-nums ${
                    active ? 'text-dark-primary' : 'text-dark-on-surface-variant'
                  }`}
                >
                  {active && isPlaying ? (
                    <span className="inline-flex items-end gap-0.5 h-3.5">
                      <span className="w-0.5 h-3.5 bg-accent rounded-full eq-bar-1" />
                      <span className="w-0.5 h-2.5 bg-accent rounded-full eq-bar-2" />
                      <span className="w-0.5 h-3.5 bg-accent rounded-full eq-bar-3" />
                    </span>
                  ) : (
                    t.trackNumber
                  )}
                </div>
                <div
                  className={`col-span-6 font-title text-title-md truncate ${
                    active ? 'text-dark-primary' : 'text-dark-on-surface'
                  }`}
                >
                  {t.title}
                </div>
                <div className="col-span-2 font-mono text-mono-sm text-dark-on-surface-variant truncate">
                  {t.format}
                </div>
                <div className="col-span-2 font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                  {t.size}
                </div>
                <div className="col-span-1 text-right font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                  {t.durationStr}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
