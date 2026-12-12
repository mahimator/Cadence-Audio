import React from 'react';
import { InspectorTab, Track } from '../types/music';
import { AlbumArt } from './AlbumArt';

interface PlaybackBarProps {
  track: Track;
  isPlaying: boolean;
  elapsedSec: number;
  shuffleEnabled: boolean;
  repeatEnabled: boolean;
  onTogglePlayPause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (sec: number) => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onToggleFavorite: () => void;
  onOpenInspectorTab: (tab: InspectorTab) => void;
  onOpenFullScreen: () => void;
}

export function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export const PlaybackBar: React.FC<PlaybackBarProps> = ({
  track,
  isPlaying,
  elapsedSec,
  shuffleEnabled,
  repeatEnabled,
  onTogglePlayPause,
  onPrev,
  onNext,
  onSeek,
  onToggleShuffle,
  onToggleRepeat,
  onToggleFavorite,
  onOpenInspectorTab,
  onOpenFullScreen,
}) => {
  return (
    <footer className="fixed bottom-4 left-0 md:left-64 right-0 z-30 px-page-margin pointer-events-none">
      <div className="pointer-events-auto mx-auto max-w-6xl rounded-xl bg-dark-surface-container-high/90 backdrop-blur-2xl border border-dark-outline-variant/50 shadow-2xl px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-lg">
        {/* Left: Now Playing Track */}
        <div className="flex items-center gap-gutter-md w-56 lg:w-72 shrink-0 min-w-0">
          <button
            type="button"
            onClick={onOpenFullScreen}
            aria-label="Open full-screen Now Playing & Lyrics"
            title="Open Full-Screen Now Playing"
            className="group relative w-12 h-12 rounded-sm overflow-hidden shrink-0 shadow-md focus-visible:outline-2 focus-visible:outline-accent"
          >
            <AlbumArt src={track.art} alt={track.album} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-dark-scrim/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <span className="material-symbols-outlined text-dark-on-surface text-title-md" aria-hidden="true">
                open_in_full
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenFullScreen}
            className="flex flex-col min-w-0 text-left hover:opacity-90 transition-opacity"
          >
            <span className="font-title text-title-md text-dark-on-surface truncate w-full">
              {track.title}
            </span>
            <span className="font-body text-body-sm text-dark-on-surface-variant truncate w-full">
              {track.artist} · {track.album}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleFavorite}
            aria-label={track.favorite ? 'Remove from favorites' : 'Favorite track'}
            className={`p-gutter-xs rounded-full hover:bg-dark-surface-bright transition-colors duration-state-change shrink-0 ${
              track.favorite ? 'text-accent' : 'text-dark-on-surface-variant hover:text-dark-on-surface'
            }`}
          >
            <span
              className={`material-symbols-outlined text-title-md ${
                track.favorite ? 'material-symbols-filled' : ''
              }`}
              aria-hidden="true"
            >
              favorite
            </span>
          </button>
        </div>

        {/* Center: Transport & Scrubber */}
        <div className="flex-1 max-w-xl flex flex-col items-center gap-gutter-xs min-w-0">
          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              onClick={onToggleShuffle}
              aria-label="Shuffle"
              aria-pressed={shuffleEnabled}
              className={`p-gutter-xs rounded-full transition-colors duration-state-change hidden sm:inline-flex ${
                shuffleEnabled
                  ? 'text-accent'
                  : 'text-dark-on-surface-variant hover:text-dark-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                shuffle
              </span>
            </button>

            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous track"
              className="p-gutter-xs rounded-full text-dark-on-surface hover:bg-dark-surface-bright transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-headline-md material-symbols-filled" aria-hidden="true">
                skip_previous
              </span>
            </button>

            <button
              type="button"
              onClick={onTogglePlayPause}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="w-10 h-10 rounded-full bg-dark-on-surface text-dark-surface inline-flex items-center justify-center hover:scale-105 active:scale-95 transition-transform duration-state-change"
            >
              <span className="material-symbols-outlined text-headline-lg material-symbols-filled" aria-hidden="true">
                {isPlaying ? 'pause' : 'play_arrow'}
              </span>
            </button>

            <button
              type="button"
              onClick={onNext}
              aria-label="Next track"
              className="p-gutter-xs rounded-full text-dark-on-surface hover:bg-dark-surface-bright transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-headline-md material-symbols-filled" aria-hidden="true">
                skip_next
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleRepeat}
              aria-label="Repeat"
              aria-pressed={repeatEnabled}
              className={`p-gutter-xs rounded-full transition-colors duration-state-change hidden sm:inline-flex ${
                repeatEnabled
                  ? 'text-accent'
                  : 'text-dark-on-surface-variant hover:text-dark-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                repeat
              </span>
            </button>
          </div>

          {/* Scrubber Row */}
          <div className="w-full hidden sm:flex items-center gap-gutter-sm">
            <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums w-10 text-right">
              {formatTime(elapsedSec)}
            </span>
            <input
              type="range"
              min={0}
              max={track.durationSec}
              value={elapsedSec}
              onChange={(e) => onSeek(Number(e.target.value))}
              aria-label="Playback position"
              className="flex-1 h-1.5 rounded-full accent-accent bg-dark-surface-variant cursor-pointer"
            />
            <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums w-10">
              {track.durationStr}
            </span>
          </div>
        </div>

        {/* Right: Format, Inspector Toggles & Full-Screen */}
        <div className="hidden md:flex items-center gap-gutter-sm shrink-0">
          <span className="hidden xl:inline-flex px-gutter-sm py-gutter-xs rounded bg-dark-surface-container text-dark-on-surface-variant font-mono text-mono-sm whitespace-nowrap">
            {track.format}
          </span>
          <button
            type="button"
            onClick={() => onOpenInspectorTab('lyrics')}
            aria-label="Lyrics"
            title="View Synced Lyrics"
            className="w-8 h-8 rounded-full inline-flex items-center justify-center text-dark-on-surface-variant hover:text-dark-on-surface hover:bg-dark-surface-bright transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              lyrics
            </span>
          </button>
          <button
            type="button"
            onClick={() => onOpenInspectorTab('upnext')}
            aria-label="Up Next Queue"
            title="Up Next Queue"
            className="w-8 h-8 rounded-full inline-flex items-center justify-center text-dark-on-surface-variant hover:text-dark-on-surface hover:bg-dark-surface-bright transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              queue_music
            </span>
          </button>
          <button
            type="button"
            onClick={() => onOpenInspectorTab('info')}
            aria-label="Track Info"
            title="File Metadata"
            className="w-8 h-8 rounded-full inline-flex items-center justify-center text-dark-on-surface-variant hover:text-dark-on-surface hover:bg-dark-surface-bright transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              info
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenFullScreen}
            aria-label="Full Screen Now Playing"
            title="Full Screen Now Playing & Lyrics"
            className="w-8 h-8 rounded-full inline-flex items-center justify-center text-dark-on-surface-variant hover:text-dark-on-surface hover:bg-dark-surface-bright transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              open_in_full
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
};
