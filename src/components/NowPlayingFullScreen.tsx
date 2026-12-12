import React from 'react';
import { Track } from '../types/music';
import { AlbumArt } from './AlbumArt';
import { formatTime } from './PlaybackBar';

interface NowPlayingFullScreenProps {
  open: boolean;
  track: Track;
  isPlaying: boolean;
  elapsedSec: number;
  shuffleEnabled: boolean;
  repeatEnabled: boolean;
  outputDevice: string;
  exclusiveMode: boolean;
  volume: number;
  onClose: () => void;
  onTogglePlayPause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (sec: number) => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onToggleFavorite: () => void;
  onVolumeChange: (val: number) => void;
}

export const NowPlayingFullScreen: React.FC<NowPlayingFullScreenProps> = ({
  open,
  track,
  isPlaying,
  elapsedSec,
  shuffleEnabled,
  repeatEnabled,
  outputDevice,
  exclusiveMode,
  volume,
  onClose,
  onTogglePlayPause,
  onPrev,
  onNext,
  onSeek,
  onToggleShuffle,
  onToggleRepeat,
  onToggleFavorite,
  onVolumeChange,
}) => {
  if (!open) return null;

  let activeLyricIdx = 0;
  track.lyrics.forEach((line, idx) => {
    if (elapsedSec >= line.timeSec) {
      activeLyricIdx = idx;
    }
  });

  const remainingSec = Math.max(0, track.durationSec - elapsedSec);

  return (
    <div className="fixed inset-0 z-50 min-h-screen w-full flex flex-col justify-between bg-dark-surface-container-lowest p-page-margin overflow-y-auto">
      {/* Top macOS Full-Screen Header */}
      <header className="flex flex-wrap items-center justify-between gap-gutter-md z-10">
        <div className="flex items-center gap-gutter-md min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container-high text-dark-on-surface hover:bg-dark-surface-bright transition-colors duration-state-change whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close_fullscreen
            </span>
            <span className="font-label text-label-lg">Exit Full Screen</span>
          </button>
          <span className="font-mono text-mono-sm text-dark-on-surface-variant truncate hidden sm:inline">
            {track.path}
          </span>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <span className="px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container-high font-mono text-mono-sm text-dark-primary whitespace-nowrap">
            {track.rate} · Lossless
          </span>
        </div>
      </header>

      {/* Center Split Stage: Album Art + Transport (Left) & Synced Lyrics (Right) */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-section items-center max-w-6xl w-full mx-auto py-gutter-xl z-10">
        {/* Left: Large Artwork & Controls */}
        <section className="lg:col-span-5 flex flex-col items-center lg:items-start gap-gutter-xl">
          <div className="w-full max-w-md aspect-square rounded-xl overflow-hidden shadow-2xl bg-dark-surface-container-high">
            <AlbumArt
              src={track.art}
              alt={`${track.album} album artwork`}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="w-full max-w-md flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-md">
              <div className="flex flex-col min-w-0">
                <h1 className="font-headline text-headline-lg text-dark-on-surface truncate">
                  {track.title}
                </h1>
                <p className="font-title text-title-md text-dark-on-surface-variant truncate">
                  {track.artist} · {track.album}
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleFavorite}
                aria-label={track.favorite ? 'Remove from favorites' : 'Favorite track'}
                className={`w-10 h-10 rounded-full bg-dark-surface-container-high inline-flex items-center justify-center shrink-0 hover:bg-dark-surface-bright transition-colors ${
                  track.favorite ? 'text-accent' : 'text-dark-on-surface-variant'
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

            {/* Scrubber */}
            <div className="flex flex-col gap-gutter-xs">
              <input
                type="range"
                min={0}
                max={track.durationSec}
                value={elapsedSec}
                onChange={(e) => onSeek(Number(e.target.value))}
                aria-label="Playback position"
                className="w-full h-1.5 rounded-full accent-accent bg-dark-surface-variant cursor-pointer"
              />
              <div className="flex items-center justify-between font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                <span>{formatTime(elapsedSec)}</span>
                <span>-{formatTime(remainingSec)}</span>
              </div>
            </div>

            {/* Transport */}
            <div className="flex items-center justify-between pt-gutter-xs">
              <button
                type="button"
                onClick={onToggleShuffle}
                aria-label="Shuffle"
                className={`p-gutter-sm rounded-full transition-colors ${
                  shuffleEnabled
                    ? 'text-accent'
                    : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  shuffle
                </span>
              </button>
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous"
                className="p-gutter-sm rounded-full text-dark-on-surface hover:bg-dark-surface-container-high transition-colors"
              >
                <span
                  className="material-symbols-outlined text-display-lg material-symbols-filled"
                  aria-hidden="true"
                >
                  skip_previous
                </span>
              </button>
              <button
                type="button"
                onClick={onTogglePlayPause}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="w-14 h-14 rounded-full bg-dark-on-surface text-dark-surface inline-flex items-center justify-center hover:scale-105 active:scale-95 transition-transform duration-state-change"
              >
                <span
                  className="material-symbols-outlined text-display-lg material-symbols-filled"
                  aria-hidden="true"
                >
                  {isPlaying ? 'pause' : 'play_arrow'}
                </span>
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Next"
                className="p-gutter-sm rounded-full text-dark-on-surface hover:bg-dark-surface-container-high transition-colors"
              >
                <span
                  className="material-symbols-outlined text-display-lg material-symbols-filled"
                  aria-hidden="true"
                >
                  skip_next
                </span>
              </button>
              <button
                type="button"
                onClick={onToggleRepeat}
                aria-label="Repeat"
                className={`p-gutter-sm rounded-full transition-colors ${
                  repeatEnabled
                    ? 'text-accent'
                    : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  repeat
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* Right: Synced Lyrics (Click any line to seek) */}
        <section className="lg:col-span-7 flex flex-col gap-gutter-xl lg:pl-gutter-xl">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-dark-on-surface-variant uppercase tracking-wider">
              Synced Lyrics · Click line to jump
            </span>
            <span className="font-mono text-mono-sm text-dark-tertiary">Embedded .LRC</span>
          </div>

          <div className="flex flex-col gap-gutter-xl">
            {track.lyrics.map((line, idx) => {
              const active = idx === activeLyricIdx;
              return (
                <button
                  key={`${line.timeSec}-${idx}`}
                  type="button"
                  onClick={() => onSeek(line.timeSec)}
                  className={`text-left font-headline transition-all duration-surface-enter ${
                    active
                      ? 'text-display-lg text-dark-on-surface'
                      : 'text-headline-lg text-dark-on-surface-variant/70 hover:text-dark-on-surface'
                  }`}
                >
                  {line.text}
                </button>
              );
            })}
          </div>
        </section>
      </main>

      {/* Bottom Audio Output Strip */}
      <footer className="flex flex-wrap items-center justify-between gap-gutter-md text-dark-on-surface-variant z-10 pt-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <span
            className="material-symbols-outlined text-title-md text-dark-tertiary"
            aria-hidden="true"
          >
            speaker_group
          </span>
          <span className="font-body text-body-sm">
            Output: {outputDevice} {exclusiveMode ? '(Exclusive Mode)' : ''}
          </span>
        </div>
        <div className="flex items-center gap-gutter-md">
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            volume_up
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={volume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            aria-label="Volume"
            className="w-28 h-1.5 rounded-full accent-accent bg-dark-surface-variant cursor-pointer"
          />
        </div>
      </footer>
    </div>
  );
};
