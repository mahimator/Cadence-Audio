import React from 'react';
import { Album, ViewType } from '../types/music';

interface TopToolbarProps {
  activeView: ViewType;
  canGoBack: boolean;
  canGoForward: boolean;
  onBack: () => void;
  onForward: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onShuffleLibrary: () => void;
  onToggleMiniPlayer: () => void;
  inspectorOpen: boolean;
  onToggleInspector: () => void;
  selectedAlbum?: Album;
  onBackToAlbums: () => void;
  onShowInFinder: (path: string) => void;
  activeFolderBreadcrumb: string;
  onPlayDirectory: () => void;
  onAddFolderClick: () => void;
  onSelectView: (view: ViewType) => void;
}

export const TopToolbar: React.FC<TopToolbarProps> = ({
  activeView,
  canGoBack,
  canGoForward,
  onBack,
  onForward,
  searchQuery,
  onSearchChange,
  onShuffleLibrary,
  onToggleMiniPlayer,
  inspectorOpen,
  onToggleInspector,
  selectedAlbum,
  onBackToAlbums,
  onShowInFinder,
  activeFolderBreadcrumb,
  onPlayDirectory,
  onAddFolderClick,
  onSelectView,
}) => {
  // Contextual toolbar for Album Detail
  if (activeView === 'album-detail' && selectedAlbum) {
    return (
      <header className="sticky top-0 z-20 px-page-margin py-gutter-md bg-dark-surface/80 backdrop-blur-xl border-b border-dark-outline-variant/30 flex items-center justify-between gap-gutter-lg">
        <div className="flex items-center gap-gutter-md min-w-0">
          <button
            type="button"
            onClick={onBackToAlbums}
            aria-label="Back to Albums"
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container-high text-dark-on-surface hover:bg-dark-surface-bright transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              chevron_left
            </span>
            <span className="font-label text-label-lg">Albums</span>
          </button>
          <span className="font-mono text-mono-sm text-dark-on-surface-variant truncate hidden sm:inline">
            {selectedAlbum.path}
          </span>
        </div>
        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => onShowInFinder(selectedAlbum.path)}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container-high text-dark-on-surface hover:bg-dark-surface-bright transition-colors duration-state-change whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              folder_open
            </span>
            <span className="font-label text-label-lg">Show in Finder</span>
          </button>
        </div>
      </header>
    );
  }

  // Contextual toolbar for Local Folder Browser
  if (activeView === 'folders') {
    const parts = activeFolderBreadcrumb.split('/').map((s) => s.trim()).filter(Boolean);
    return (
      <header className="sticky top-0 z-20 px-page-margin py-gutter-md bg-dark-surface/80 backdrop-blur-xl border-b border-dark-outline-variant/30 flex items-center justify-between gap-gutter-lg">
        <div className="flex items-center gap-gutter-sm font-mono text-mono-sm text-dark-on-surface-variant min-w-0 overflow-hidden">
          <span className="material-symbols-outlined text-title-md text-dark-on-surface-variant shrink-0" aria-hidden="true">
            hard_drive
          </span>
          <span className="hidden sm:inline shrink-0">Macintosh HD</span>
          <span className="hidden sm:inline shrink-0">/</span>
          <span className="hidden md:inline shrink-0">Users</span>
          <span className="hidden md:inline shrink-0">/</span>
          <span className="hidden sm:inline shrink-0">Music</span>
          <span className="hidden sm:inline shrink-0">/</span>
          {parts.map((part, idx) => (
            <React.Fragment key={`${part}-${idx}`}>
              {idx > 0 && <span className="shrink-0">/</span>}
              <span className={idx === parts.length - 1 ? 'text-dark-on-surface truncate' : 'shrink-0'}>
                {part}
              </span>
            </React.Fragment>
          ))}
        </div>
        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={onPlayDirectory}
            className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container active:scale-95 transition-all duration-state-change whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md material-symbols-filled" aria-hidden="true">
              play_arrow
            </span>
            <span className="font-label text-label-lg">Play Directory</span>
          </button>
        </div>
      </header>
    );
  }

  // Contextual toolbar for Settings & Audio
  if (activeView === 'settings') {
    return (
      <header className="sticky top-0 z-20 px-page-margin py-gutter-md bg-dark-surface/80 backdrop-blur-xl border-b border-dark-outline-variant/30 flex items-center justify-between gap-gutter-lg">
        <h1 className="font-headline text-headline-lg text-dark-on-surface whitespace-nowrap">
          Settings &amp; Audio
        </h1>
        <button
          type="button"
          onClick={onAddFolderClick}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container active:scale-95 transition-all duration-state-change whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            create_new_folder
          </span>
          <span className="font-label text-label-lg">Add Local Directory</span>
        </button>
      </header>
    );
  }

  // Default Home / Albums / Favorites toolbar
  return (
    <header className="sticky top-0 z-20 px-page-margin py-gutter-md bg-dark-surface/80 backdrop-blur-xl border-b border-dark-outline-variant/30 flex items-center justify-between gap-gutter-lg">
      <div className="flex items-center gap-gutter-md flex-1 min-w-0">
        {/* Mobile Nav Switcher */}
        <div className="flex md:hidden items-center gap-gutter-xs shrink-0">
          <button
            type="button"
            onClick={() => onSelectView('home')}
            aria-label="Home"
            className="w-8 h-8 rounded-full inline-flex items-center justify-center text-dark-on-surface bg-dark-surface-container-high"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">home</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectView('folders')}
            aria-label="Folders"
            className="w-8 h-8 rounded-full inline-flex items-center justify-center text-dark-on-surface-variant bg-dark-surface-container-high"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">folder_open</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectView('settings')}
            aria-label="Settings"
            className="w-8 h-8 rounded-full inline-flex items-center justify-center text-dark-on-surface-variant bg-dark-surface-container-high"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">tune</span>
          </button>
        </div>

        {/* History Chevrons */}
        <div className="hidden md:flex items-center gap-gutter-xs shrink-0">
          <button
            type="button"
            onClick={onBack}
            disabled={!canGoBack}
            aria-label="Back"
            className={`w-8 h-8 rounded-full inline-flex items-center justify-center transition-colors duration-state-change ${
              canGoBack
                ? 'text-dark-on-surface-variant hover:text-dark-on-surface hover:bg-dark-surface-container-high'
                : 'text-dark-on-surface-variant/30 cursor-not-allowed'
            }`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              chevron_left
            </span>
          </button>
          <button
            type="button"
            onClick={onForward}
            disabled={!canGoForward}
            aria-label="Forward"
            className={`w-8 h-8 rounded-full inline-flex items-center justify-center transition-colors duration-state-change ${
              canGoForward
                ? 'text-dark-on-surface-variant hover:text-dark-on-surface hover:bg-dark-surface-container-high'
                : 'text-dark-on-surface-variant/30 cursor-not-allowed'
            }`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              chevron_right
            </span>
          </button>
        </div>

        {/* Searchbar */}
        <form
          role="search"
          onSubmit={(e) => e.preventDefault()}
          className="relative w-full max-w-md flex items-center"
        >
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search local music"
            placeholder="Search tracks, artists, albums, or folders..."
            className="w-full pl-gutter-lg pr-10 py-gutter-sm rounded-full bg-dark-surface-container-high/80 border border-dark-outline-variant/50 text-body-md text-dark-on-surface placeholder:text-dark-on-surface-variant focus:outline-none focus:ring-2 focus:ring-dark-primary focus:border-transparent"
          />
          <button
            type="submit"
            aria-label="Submit search"
            className="absolute right-3 text-dark-on-surface-variant hover:text-dark-on-surface"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              search
            </span>
          </button>
        </form>
      </div>

      {/* Toolbar Right Actions */}
      <div className="flex items-center gap-gutter-sm shrink-0">
        <button
          type="button"
          onClick={onShuffleLibrary}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container active:scale-95 transition-transform duration-state-change ease-state-change whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            shuffle
          </span>
          <span className="font-label text-label-lg hidden sm:inline">Shuffle Library</span>
        </button>

        <button
          type="button"
          onClick={onToggleMiniPlayer}
          aria-label="Toggle Mini-Player"
          title="Switch to Compact Mini-Player"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-dark-surface-container-high text-dark-on-surface-variant hover:text-dark-on-surface hover:bg-dark-surface-bright active:scale-95 transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            picture_in_picture_alt
          </span>
        </button>

        {!inspectorOpen && (
          <button
            type="button"
            onClick={onToggleInspector}
            aria-label="Open Inspector"
            title="Open Inspector"
            className="hidden lg:inline-flex items-center justify-center w-9 h-9 rounded-full bg-dark-surface-container-high text-dark-on-surface-variant hover:text-dark-on-surface hover:bg-dark-surface-bright active:scale-95 transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              dock_to_left
            </span>
          </button>
        )}
      </div>
    </header>
  );
};
