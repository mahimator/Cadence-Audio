import React from 'react';
import { ViewType, WatchedFolder } from '../types/music';

interface SidebarProps {
  activeView: ViewType;
  onSelectView: (view: ViewType) => void;
  watchedFolders: WatchedFolder[];
  activeFolderPath: string;
  onSelectFolder: (folderPath: string) => void;
  onAddFolderClick: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  watchedFolders,
  activeFolderPath,
  onSelectFolder,
  onAddFolderClick,
}) => {
  const navItems: { id: ViewType; label: string; icon: string }[] = [
    { id: 'home', label: 'Home', icon: 'home' },
    { id: 'albums', label: 'Albums', icon: 'album' },
    { id: 'folders', label: 'Local Folders', icon: 'folder_open' },
    { id: 'favorites', label: 'Favorites', icon: 'favorite' },
    { id: 'settings', label: 'Settings & Audio', icon: 'tune' },
  ];

  const isNavActive = (id: ViewType) => {
    if (id === 'albums' && activeView === 'album-detail') return true;
    return activeView === id;
  };

  return (
    <aside className="hidden md:flex w-64 shrink-0 min-h-screen bg-dark-surface-container-lowest border-r border-dark-outline-variant/40 flex-col justify-between p-gutter-lg select-none">
      <div className="flex flex-col gap-gutter-xl">
        {/* macOS Window Traffic Lights & Brand */}
        <div className="flex items-center justify-between pt-gutter-xs">
          <div className="flex items-center gap-gutter-sm" aria-label="Window controls">
            <span className="w-3 h-3 rounded-full bg-light-primary-container inline-block" />
            <span className="w-3 h-3 rounded-full bg-dark-tertiary-container inline-block" />
            <span className="w-3 h-3 rounded-full bg-dark-tertiary inline-block" />
          </div>
          <span className="font-mono text-mono-sm text-dark-on-surface-variant">Cadence 2.4</span>
        </div>

        {/* Primary Navigation */}
        <nav aria-label="Library navigation" className="flex flex-col gap-gutter-xs">
          <p className="px-gutter-md font-label text-label-sm text-dark-on-surface-variant uppercase tracking-wider mb-gutter-xs">
            Library
          </p>
          <ul className="flex flex-col gap-gutter-xs">
            {navItems.map((item) => {
              const active = isNavActive(item.id);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onSelectView(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded transition-colors duration-state-change whitespace-nowrap ${
                      active
                        ? 'bg-dark-surface-container-high text-dark-on-surface'
                        : 'text-dark-on-surface-variant hover:text-dark-on-surface hover:bg-dark-surface-container'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-title-md ${
                        active ? 'text-accent material-symbols-filled' : ''
                      }`}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span className="font-label text-label-lg">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Watched Local Directories */}
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between px-gutter-md">
            <p className="font-label text-label-sm text-dark-on-surface-variant uppercase tracking-wider">
              Watched Folders
            </p>
            <button
              type="button"
              onClick={onAddFolderClick}
              aria-label="Add local folder"
              title="Add local audio folder"
              className="p-gutter-xs rounded-full text-dark-on-surface-variant hover:text-dark-on-surface hover:bg-dark-surface-container transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
            </button>
          </div>
          <ul className="flex flex-col gap-gutter-xs">
            {watchedFolders.map((folder, index) => {
              const isSelected = activeView === 'folders' && activeFolderPath === folder.path;
              const isFirst = index === 0;
              return (
                <li key={folder.id}>
                  <button
                    type="button"
                    onClick={() => onSelectFolder(folder.path)}
                    className={`w-full flex items-center justify-between px-gutter-md py-gutter-sm rounded text-left transition-colors duration-state-change ${
                      isSelected
                        ? 'bg-dark-surface-container text-dark-on-surface'
                        : 'text-dark-on-surface-variant hover:text-dark-on-surface hover:bg-dark-surface-container'
                    }`}
                  >
                    <span className="flex items-center gap-gutter-md min-w-0">
                      <span
                        className={`material-symbols-outlined text-title-md shrink-0 ${
                          isSelected || isFirst ? 'text-accent' : ''
                        }`}
                        aria-hidden="true"
                      >
                        folder
                      </span>
                      <span className="font-body text-body-md truncate">{folder.name}</span>
                    </span>
                    <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                      {folder.trackCount.toLocaleString()}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Sidebar Footer: Sync / CoreAudio Status */}
      <div className="pt-gutter-lg border-t border-dark-outline-variant/40 flex flex-col gap-gutter-sm">
        {activeView === 'settings' ? (
          <div className="flex items-center justify-between">
            <span className="font-body text-body-sm text-dark-on-surface-variant">Audio Output</span>
            <span className="font-mono text-mono-sm text-dark-tertiary">System Default</span>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <span className="font-body text-body-sm text-dark-on-surface-variant">
              {watchedFolders.length} folders indexed
            </span>
            <span className="font-mono text-mono-sm text-dark-tertiary">Live</span>
          </div>
        )}
        <button
          type="button"
          onClick={onAddFolderClick}
          className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-full bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant/60 hover:bg-dark-surface-bright active:scale-95 transition-transform duration-state-change ease-state-change whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            create_new_folder
          </span>
          <span className="font-label text-label-lg">Add Folder</span>
        </button>
      </div>
    </aside>
  );
};
