import React from 'react';
import { Track } from '../types/music';
import { AlbumArt } from './AlbumArt';

interface MiniPlayerModalProps {
  open: boolean;
  track: Track;
  isPlaying: boolean;
  onExpand: () => void;
  onTogglePlayPause: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export const MiniPlayerModal: React.FC<MiniPlayerModalProps> = ({
  open,
  track,
  isPlaying,
  onExpand,
  onTogglePlayPause,
  onPrev,
  onNext,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-dark-scrim/70 backdrop-blur-md flex items-center justify-center p-gutter-xl"
      role="dialog"
      aria-modal="true"
      aria-label="Mini-Player"
    >
      <div className="w-80 p-gutter-lg rounded-xl bg-dark-surface-container-high/95 backdrop-blur-2xl border border-dark-outline-variant/60 shadow-2xl flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <span className="font-mono text-mono-sm text-dark-on-surface-variant">Mini-Player</span>
          <button
            type="button"
            onClick={onExpand}
            aria-label="Expand to full window"
            className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-dark-surface-container-highest text-dark-on-surface hover:bg-dark-surface-bright font-label text-label-sm transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              open_in_full
            </span>
            <span>Expand</span>
          </button>
        </div>
        <div className="aspect-square w-full rounded-md overflow-hidden shadow-lg">
          <AlbumArt
            src={track.art}
            alt="Now playing album artwork"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex flex-col min-w-0">
            <h3 className="font-title text-title-md text-dark-on-surface truncate">
              {track.title}
            </h3>
            <p className="font-body text-body-sm text-dark-on-surface-variant truncate">
              {track.artist} · {track.folder}
            </p>
          </div>
          <span className="font-mono text-mono-sm text-accent shrink-0">
            {track.format.split(' ')[0]}
          </span>
        </div>
        <div className="flex items-center justify-center gap-gutter-lg pt-gutter-xs">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous"
            className="p-gutter-xs rounded-full text-dark-on-surface hover:bg-dark-surface-bright"
          >
            <span
              className="material-symbols-outlined text-headline-md material-symbols-filled"
              aria-hidden="true"
            >
              skip_previous
            </span>
          </button>
          <button
            type="button"
            onClick={onTogglePlayPause}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="w-12 h-12 rounded-full bg-accent text-light-on-primary inline-flex items-center justify-center hover:scale-105 active:scale-95 transition-transform duration-state-change"
          >
            <span
              className="material-symbols-outlined text-headline-lg material-symbols-filled"
              aria-hidden="true"
            >
              {isPlaying ? 'pause' : 'play_arrow'}
            </span>
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label="Next"
            className="p-gutter-xs rounded-full text-dark-on-surface hover:bg-dark-surface-bright"
          >
            <span
              className="material-symbols-outlined text-headline-md material-symbols-filled"
              aria-hidden="true"
            >
              skip_next
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
