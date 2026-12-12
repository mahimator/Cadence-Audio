import React from 'react';
import { InspectorTab, Track } from '../types/music';
import { AlbumArt } from './AlbumArt';

interface InspectorDrawerProps {
  open: boolean;
  activeTab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
  onClose: () => void;
  currentTrack: Track;
  elapsedSec: number;
  queueTracks: Track[];
  onPlayTrack: (trackId: string) => void;
  onSeek: (sec: number) => void;
  onShowInFinder: (path: string) => void;
}

export const InspectorDrawer: React.FC<InspectorDrawerProps> = ({
  open,
  activeTab,
  onTabChange,
  onClose,
  currentTrack,
  elapsedSec,
  queueTracks,
  onPlayTrack,
  onSeek,
  onShowInFinder,
}) => {
  if (!open) return null;

  // Determine currently active lyric line index
  let activeLyricIdx = 0;
  currentTrack.lyrics.forEach((line, idx) => {
    if (elapsedSec >= line.timeSec) {
      activeLyricIdx = idx;
    }
  });

  return (
    <aside className="hidden lg:flex w-80 shrink-0 border-l border-dark-outline-variant/40 bg-dark-surface-container-lowest/90 p-gutter-lg pb-32 flex-col gap-gutter-lg">
      <div className="flex flex-col gap-gutter-lg">
        {/* Horizontal Segmented Tabs */}
        <div
          role="tablist"
          aria-label="Now Playing Inspector"
          className="flex items-center gap-gutter-xs p-gutter-xs rounded-md bg-dark-surface-container-low"
        >
          {(
            [
              { id: 'upnext', label: 'Up Next' },
              { id: 'lyrics', label: 'Lyrics' },
              { id: 'info', label: 'Info' },
            ] as { id: InspectorTab; label: string }[]
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onTabChange(tab.id)}
                className={`flex-1 py-gutter-xs px-gutter-sm rounded-sm transition-colors duration-state-change whitespace-nowrap ${
                  active
                    ? 'bg-dark-surface-container-highest text-dark-on-surface'
                    : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                <span className="font-label text-label-lg">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Panel: Up Next Queue */}
        {activeTab === 'upnext' && (
          <div role="tabpanel" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-dark-on-surface-variant uppercase tracking-wider">
                Playing from local folder
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close inspector"
                className="text-dark-on-surface-variant hover:text-dark-on-surface"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div className="flex flex-col gap-gutter-xs max-h-[calc(100vh-260px)] overflow-y-auto pr-1">
              {queueTracks.slice(0, 8).map((track) => {
                const isCurrent = track.id === currentTrack.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => onPlayTrack(track.id)}
                    className={`w-full flex items-center gap-gutter-md p-gutter-sm rounded transition-colors duration-state-change text-left ${
                      isCurrent ? 'bg-dark-surface-container-high' : 'hover:bg-dark-surface-container'
                    }`}
                  >
                    <AlbumArt
                      src={track.art}
                      alt={track.album}
                      className="w-10 h-10 rounded-sm object-cover shrink-0"
                    />
                    <div className="flex flex-col min-w-0 flex-1">
                      <span
                        className={`font-title text-title-md truncate ${
                          isCurrent ? 'text-dark-primary' : 'text-dark-on-surface'
                        }`}
                      >
                        {track.title}
                      </span>
                      <span className="font-body text-body-sm text-dark-on-surface-variant truncate">
                        {track.artist}
                      </span>
                    </div>
                    <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums shrink-0">
                      {track.durationStr}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Panel: Synced Lyrics */}
        {activeTab === 'lyrics' && (
          <div role="tabpanel" className="flex flex-col gap-gutter-lg">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-dark-on-surface-variant uppercase tracking-wider">
                Embedded LRC Lyrics
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close inspector"
                className="text-dark-on-surface-variant hover:text-dark-on-surface"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div className="flex flex-col gap-gutter-lg py-gutter-sm">
              {currentTrack.lyrics.map((line, idx) => {
                const active = idx === activeLyricIdx;
                return (
                  <button
                    key={`${line.timeSec}-${idx}`}
                    type="button"
                    onClick={() => onSeek(line.timeSec)}
                    className={`text-left font-headline text-headline-md transition-all duration-surface-enter origin-left ${
                      active
                        ? 'text-dark-on-surface scale-[1.02]'
                        : 'text-dark-on-surface-variant/50 hover:text-dark-on-surface-variant'
                    }`}
                  >
                    {line.text}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Panel: Track Metadata & Local File Path */}
        {activeTab === 'info' && (
          <div role="tabpanel" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-dark-on-surface-variant uppercase tracking-wider">
                File Metadata
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close inspector"
                className="text-dark-on-surface-variant hover:text-dark-on-surface"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div className="p-gutter-md rounded-md bg-dark-surface-container flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-dark-on-surface-variant">Local Path</span>
                <span className="font-mono text-mono-sm text-dark-on-surface break-all">
                  {currentTrack.path}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">Format</span>
                  <span className="font-mono text-mono-sm text-dark-on-surface">{currentTrack.format}</span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">Sample Rate</span>
                  <span className="font-mono text-mono-sm text-dark-on-surface">{currentTrack.rate}</span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">Bitrate</span>
                  <span className="font-mono text-mono-sm text-dark-on-surface">{currentTrack.bitrate}</span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">File Size</span>
                  <span className="font-mono text-mono-sm text-dark-on-surface">{currentTrack.size}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onShowInFinder(currentTrack.path)}
                className="w-full py-gutter-sm rounded-full bg-dark-surface-container-highest text-dark-on-surface hover:bg-dark-surface-bright font-label text-label-lg transition-colors duration-state-change"
              >
                Show in Finder
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
