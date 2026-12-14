import React from 'react';
import { Track, WatchedFolder } from '../types/music';
import { AlbumArt } from './AlbumArt';

interface FoldersViewProps {
  watchedFolders: WatchedFolder[];
  activeFolderPath: string;
  activeSubfolder: string | null;
  tracks: Track[];
  currentTrackId: string;
  onSelectSubfolder: (subfolder: string | null) => void;
  onPlayTrack: (trackId: string) => void;
}

export const FoldersView: React.FC<FoldersViewProps> = ({
  watchedFolders,
  activeFolderPath,
  activeSubfolder,
  tracks,
  currentTrackId,
  onSelectSubfolder,
  onPlayTrack,
}) => {
  const folder =
    watchedFolders.find((f) => f.path === activeFolderPath) || watchedFolders[0];

  if (!folder) {
    return (
      <div className="p-gutter-xl rounded-lg bg-dark-surface-container border border-dark-outline-variant/30 text-center flex flex-col items-center gap-gutter-sm">
        <span className="material-symbols-outlined text-3xl text-dark-on-surface-variant" aria-hidden="true">folder_open</span>
        <h1 className="font-headline text-headline-md text-dark-on-surface">No music folders indexed</h1>
        <p className="font-body text-body-sm text-dark-on-surface-variant">
          Add a folder from the sidebar to scan your FLAC and other local audio files.
        </p>
      </div>
    );
  }

  const folderTracks = tracks.filter((t) => {
    const matchFolder = t.folder === folder.path;
    const matchSub = !activeSubfolder || t.subfolder === activeSubfolder;
    return matchFolder && matchSub;
  });

  const listToShow = folderTracks;
  const headingTitle = activeSubfolder ? activeSubfolder : folder.name;

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-display-lg text-dark-on-surface">
            {headingTitle}
          </h1>
          <p className="font-body text-body-md text-dark-on-surface-variant">
            {folder.subfolders.length} subfolders · {folder.trackCount.toLocaleString()} audio files · Watching this folder for changes
          </p>
        </div>
        {activeSubfolder && (
          <button
            type="button"
            onClick={() => onSelectSubfolder(null)}
            className="px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container-high text-dark-on-surface hover:bg-dark-surface-bright font-label text-label-lg transition-colors duration-state-change"
          >
            All {folder.name} Files
          </button>
        )}
      </div>

      {/* Subfolders Grid */}
      {folder.subfolders.length > 0 && (
        <section className="grid grid-cols-2 md:grid-cols-4 gap-gutter-md">
          {folder.subfolders.map((sub, idx) => {
            const isSelected = activeSubfolder === sub.name;
            const isAccent = isSelected || (!activeSubfolder && idx === 0);
            return (
              <button
                key={sub.name}
                type="button"
                onClick={() => onSelectSubfolder(isSelected ? null : sub.name)}
                className={`p-gutter-md rounded-lg border flex items-center gap-gutter-md text-left transition-colors duration-state-change ${
                  isSelected
                    ? 'bg-dark-surface-container-high border-dark-outline-variant'
                    : 'bg-dark-surface-container hover:bg-dark-surface-container-high border-dark-outline-variant/30'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-headline-lg material-symbols-filled shrink-0 ${
                    isAccent ? 'text-accent' : 'text-dark-on-surface-variant'
                  }`}
                  aria-hidden="true"
                >
                  folder
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="font-title text-title-md text-dark-on-surface truncate">
                    {sub.name}
                  </span>
                  <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                    {sub.fileCount} files
                  </span>
                </div>
              </button>
            );
          })}
        </section>
      )}

      {/* File List */}
      <section className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant/30 overflow-hidden">
        <div className="grid grid-cols-12 gap-gutter-md px-gutter-lg py-gutter-sm border-b border-dark-outline-variant/30 font-label text-label-sm text-dark-on-surface-variant uppercase tracking-wider">
          <div className="col-span-5">File Name</div>
          <div className="col-span-3">Artist / Album</div>
          <div className="col-span-2">Codec</div>
          <div className="col-span-1">Size</div>
          <div className="col-span-1 text-right">Time</div>
        </div>
        <div className="divide-y divide-dark-outline-variant/20">
          {listToShow.length === 0 ? (
            <div className="p-gutter-xl text-center font-body text-body-sm text-dark-on-surface-variant">
              No supported audio files were found in this folder.
            </div>
          ) : listToShow.map((track) => {
            const isCurrent = track.id === currentTrackId;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => onPlayTrack(track.id)}
                className={`w-full grid grid-cols-12 gap-gutter-md items-center px-gutter-lg py-gutter-md text-left transition-colors duration-state-change ${
                  isCurrent
                    ? 'bg-dark-surface-container-high'
                    : 'hover:bg-dark-surface-container'
                }`}
              >
                <div className="col-span-5 flex items-center gap-gutter-md min-w-0">
                  <AlbumArt
                    src={track.art}
                    alt={track.album}
                    className="w-9 h-9 rounded-sm object-cover shrink-0"
                  />
                  <span
                    className={`font-mono text-mono-sm truncate ${
                      isCurrent ? 'text-dark-primary' : 'text-dark-on-surface'
                    }`}
                  >
                    {track.fileName}
                  </span>
                </div>
                <div className="col-span-3 font-body text-body-sm text-dark-on-surface-variant truncate">
                  {track.artist} · {track.album}
                </div>
                <div className="col-span-2 font-mono text-mono-sm text-dark-on-surface-variant truncate">
                  {track.format}
                </div>
                <div className="col-span-1 font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                  {track.size}
                </div>
                <div className="col-span-1 text-right font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                  {track.durationStr}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
