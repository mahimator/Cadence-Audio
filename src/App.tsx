import React, { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from './audio/audioEngine';
import { AlbumDetailView } from './components/AlbumDetailView';
import { AlbumsView } from './components/AlbumsView';
import { FavoritesView } from './components/FavoritesView';
import { FoldersView } from './components/FoldersView';
import { HomeView } from './components/HomeView';
import { InspectorDrawer } from './components/InspectorDrawer';
import { MiniPlayerModal } from './components/MiniPlayerModal';
import { NowPlayingFullScreen } from './components/NowPlayingFullScreen';
import { PlaybackBar } from './components/PlaybackBar';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { TopToolbar } from './components/TopToolbar';
import {
  ART_URLS,
  EQ_PRESETS,
  INITIAL_ALBUMS,
  INITIAL_TRACKS,
  INITIAL_WATCHED_FOLDERS,
  OUTPUT_DEVICES,
} from './data/catalog';
import {
  Album,
  AudioSettings,
  InspectorTab,
  MoodFilter,
  Track,
  ViewType,
  WatchedFolder,
} from './types/music';

interface HistoryEntry {
  view: ViewType;
  albumId?: string;
  folderPath?: string;
}

export default function App() {
  const [tracks, setTracks] = useState<Track[]>(INITIAL_TRACKS);
  const [albums, setAlbums] = useState<Album[]>(INITIAL_ALBUMS);
  const [watchedFolders, setWatchedFolders] = useState<WatchedFolder[]>(INITIAL_WATCHED_FOLDERS);

  const [history, setHistory] = useState<HistoryEntry[]>([{ view: 'home' }]);
  const [historyIdx, setHistoryIdx] = useState<number>(0);

  const [selectedAlbumId, setSelectedAlbumId] = useState<string>('midnight-frequencies');
  const [activeFolderPath, setActiveFolderPath] = useState<string>('~/Music/Lossless');
  const [activeSubfolder, setActiveSubfolder] = useState<string | null>(null);

  const [currentTrackId, setCurrentTrackId] = useState<string>(INITIAL_TRACKS[0].id);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [elapsedSec, setElapsedSec] = useState<number>(108);
  const [shuffleEnabled, setShuffleEnabled] = useState<boolean>(false);
  const [repeatEnabled, setRepeatEnabled] = useState<boolean>(false);

  const [moodFilter, setMoodFilter] = useState<MoodFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [inspectorOpen, setInspectorOpen] = useState<boolean>(true);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('upnext');
  const [miniPlayerOpen, setMiniPlayerOpen] = useState<boolean>(false);
  const [fullScreenOpen, setFullScreenOpen] = useState<boolean>(false);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const audioUnlockedRef = useRef<boolean>(false);

  const [audioSettings, setAudioSettings] = useState<AudioSettings>({
    outputDevice: OUTPUT_DEVICES[0],
    exclusiveHogMode: true,
    gaplessPlayback: true,
    eqPreset: 'Late Night Warmth',
    eqBands: [...EQ_PRESETS[0].bands],
    volume: 78,
  });

  const currentEntry = history[historyIdx] || { view: 'home' };
  const activeView = currentEntry.view;

  const currentTrack =
    tracks.find((t) => t.id === currentTrackId) || tracks[0];
  const selectedAlbum =
    albums.find((a) => a.id === selectedAlbumId) || albums[0];

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2600);
  }, []);

  const navigateTo = useCallback(
    (entry: HistoryEntry) => {
      if (entry.albumId) setSelectedAlbumId(entry.albumId);
      if (entry.folderPath) {
        setActiveFolderPath(entry.folderPath);
        setActiveSubfolder(null);
      }
      setHistory((prev) => {
        const sliced = prev.slice(0, historyIdx + 1);
        return [...sliced, entry];
      });
      setHistoryIdx((prev) => prev + 1);
    },
    [historyIdx]
  );

  const handleBack = () => {
    if (historyIdx > 0) {
      const nextIdx = historyIdx - 1;
      const target = history[nextIdx];
      if (target.albumId) setSelectedAlbumId(target.albumId);
      if (target.folderPath) setActiveFolderPath(target.folderPath);
      setHistoryIdx(nextIdx);
    }
  };

  const handleForward = () => {
    if (historyIdx < history.length - 1) {
      const nextIdx = historyIdx + 1;
      const target = history[nextIdx];
      if (target.albumId) setSelectedAlbumId(target.albumId);
      if (target.folderPath) setActiveFolderPath(target.folderPath);
      setHistoryIdx(nextIdx);
    }
  };

  // Sync EQ & volume to Web Audio engine
  useEffect(() => {
    audioEngine.setEqBands(audioSettings.eqBands);
  }, [audioSettings.eqBands]);

  useEffect(() => {
    audioEngine.setVolume(audioSettings.volume);
  }, [audioSettings.volume]);

  const startPlaybackForTrack = useCallback(
    (track: Track, startSec = 0) => {
      audioUnlockedRef.current = true;
      setCurrentTrackId(track.id);
      setElapsedSec(startSec);
      setIsPlaying(true);
      audioEngine.setEqBands(audioSettings.eqBands);
      audioEngine.setVolume(audioSettings.volume);
      audioEngine.playTrack(track, startSec);
    },
    [audioSettings.eqBands, audioSettings.volume]
  );

  const handlePlayTrack = useCallback(
    (trackId: string) => {
      const target = tracks.find((t) => t.id === trackId);
      if (target) {
        startPlaybackForTrack(target, 0);
      }
    },
    [tracks, startPlaybackForTrack]
  );

  const handleTogglePlayPause = useCallback(() => {
    audioUnlockedRef.current = true;
    setIsPlaying((prev) => {
      const next = !prev;
      if (next) {
        audioEngine.setEqBands(audioSettings.eqBands);
        audioEngine.setVolume(audioSettings.volume);
        audioEngine.playTrack(currentTrack, elapsedSec);
      } else {
        audioEngine.stopAll();
      }
      return next;
    });
  }, [audioSettings.eqBands, audioSettings.volume, currentTrack, elapsedSec]);

  const handleNextTrack = useCallback(() => {
    const idx = tracks.findIndex((t) => t.id === currentTrackId);
    let nextIdx = (idx + 1) % tracks.length;
    if (shuffleEnabled && tracks.length > 1) {
      do {
        nextIdx = Math.floor(Math.random() * tracks.length);
      } while (nextIdx === idx);
    }
    startPlaybackForTrack(tracks[nextIdx], 0);
  }, [currentTrackId, shuffleEnabled, startPlaybackForTrack, tracks]);

  const handlePrevTrack = useCallback(() => {
    if (elapsedSec > 5) {
      setElapsedSec(0);
      audioEngine.seek(0);
      return;
    }
    const idx = tracks.findIndex((t) => t.id === currentTrackId);
    const prevIdx = (idx - 1 + tracks.length) % tracks.length;
    startPlaybackForTrack(tracks[prevIdx], 0);
  }, [currentTrackId, elapsedSec, startPlaybackForTrack, tracks]);

  const handleSeek = (sec: number) => {
    setElapsedSec(sec);
    audioEngine.seek(sec);
  };

  // Simulated playback clock & track auto-advance
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        if (prev + 1 >= currentTrack.durationSec) {
          if (repeatEnabled) {
            return 0;
          }
          // Advance cleanly on next tick
          window.setTimeout(() => handleNextTrack(), 0);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, currentTrack.durationSec, repeatEnabled, handleNextTrack]);

  const handleShuffleLibrary = () => {
    setShuffleEnabled(true);
    const randomTrack = tracks[Math.floor(Math.random() * tracks.length)];
    startPlaybackForTrack(randomTrack, 0);
    showToast('Shuffling local library');
  };

  const handlePlayAlbum = (albumId: string) => {
    const albumTracks = tracks
      .filter((t) => t.albumId === albumId)
      .sort((a, b) => a.trackNumber.localeCompare(b.trackNumber, undefined, { numeric: true }));
    if (albumTracks.length > 0) {
      startPlaybackForTrack(albumTracks[0], 0);
    }
  };

  const handleShuffleAlbum = (albumId: string) => {
    const albumTracks = tracks.filter((t) => t.albumId === albumId);
    if (albumTracks.length > 0) {
      const pick = albumTracks[Math.floor(Math.random() * albumTracks.length)];
      setShuffleEnabled(true);
      startPlaybackForTrack(pick, 0);
      showToast('Shuffling album tracks');
    }
  };

  const handleToggleTrackFavorite = (trackId: string) => {
    setTracks((prev) =>
      prev.map((t) => (t.id === trackId ? { ...t, favorite: !t.favorite } : t))
    );
  };

  const handleToggleAlbumFavorite = (albumId: string) => {
    setAlbums((prev) =>
      prev.map((a) => (a.id === albumId ? { ...a, favorite: !a.favorite } : a))
    );
  };

  const handlePlayDirectory = () => {
    const folderTracks = tracks.filter(
      (t) =>
        t.folder === activeFolderPath &&
        (!activeSubfolder || t.subfolder === activeSubfolder)
    );
    const target = folderTracks[0] || tracks[0];
    startPlaybackForTrack(target, 0);
    showToast(`Playing ${activeSubfolder || activeFolderPath}`);
  };

  const handleOpenInspectorTab = (tab: InspectorTab) => {
    setInspectorOpen(true);
    setInspectorTab(tab);
  };

  const handleAddFolderClick = () => {
    fileInputRef.current?.click();
  };

  const handleLocalFilesSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    const audioFiles = files.filter((f) =>
      /\.(mp3|flac|wav|m4a|alac|aiff|ogg|aac)$/i.test(f.name)
    );
    if (audioFiles.length === 0) {
      showToast('Select FLAC, WAV, ALAC, or MP3 files to index');
      return;
    }

    const folderLabel = 'Imported Local';
    const folderPath = `~/Music/${folderLabel}`;

    const newTracks: Track[] = audioFiles.map((file, idx) => {
      const objectUrl = URL.createObjectURL(file);
      const ext = file.name.split('.').pop()?.toUpperCase() || 'AUDIO';
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      return {
        id: `local-${Date.now()}-${idx}`,
        trackNumber: String(idx + 1).padStart(2, '0'),
        title: cleanName,
        fileName: file.name,
        artist: 'Local Disk File',
        albumId: 'local-imports',
        album: folderLabel,
        folder: folderPath,
        subfolder: 'Imported',
        path: `${folderPath}/${file.name}`,
        format: ext,
        rate: '44.1 kHz / Local',
        bitrate: 'Lossless / VBR',
        size: `${sizeMb} MB`,
        durationSec: 210,
        durationStr: '3:30',
        mood: 'recent',
        favorite: false,
        art: ART_URLS.midnightFrequencies,
        localObjectUrl: objectUrl,
        lyrics: [
          { timeSec: 0, text: `Playing local file: ${file.name}` },
          { timeSec: 45, text: 'No embedded .LRC lyrics found in file tags' },
        ],
      };
    });

    setTracks((prev) => [...newTracks, ...prev]);
    setWatchedFolders((prev) => {
      const exists = prev.some((f) => f.path === folderPath);
      if (exists) {
        return prev.map((f) =>
          f.path === folderPath
            ? {
                ...f,
                trackCount: f.trackCount + newTracks.length,
                lastScanned: 'Last scanned just now',
              }
            : f
        );
      }
      return [
        ...prev,
        {
          id: `folder-${Date.now()}`,
          name: folderLabel,
          path: folderPath,
          trackCount: newTracks.length,
          totalSize: `${(
            audioFiles.reduce((acc, f) => acc + f.size, 0) /
            (1024 * 1024)
          ).toFixed(1)} MB`,
          lastScanned: 'Last scanned just now',
          status: 'Synced',
          subfolders: [
            { name: 'Imported', fullPath: `${folderLabel} / Imported`, fileCount: newTracks.length },
          ],
        },
      ];
    });

    startPlaybackForTrack(newTracks[0], 0);
    showToast(`Indexed ${newTracks.length} local audio file${newTracks.length > 1 ? 's' : ''}`);
    e.target.value = '';
  };

  const handleRescanFolder = (folderId: string) => {
    setWatchedFolders((prev) =>
      prev.map((f) =>
        f.id === folderId ? { ...f, lastScanned: 'Last scanned just now' } : f
      )
    );
    showToast('Folder rescanned via FSEvents');
  };

  const handleRemoveFolder = (folderId: string) => {
    if (watchedFolders.length <= 1) {
      showToast('At least one watched directory is required');
      return;
    }
    setWatchedFolders((prev) => prev.filter((f) => f.id !== folderId));
    showToast('Removed folder from library index');
  };

  const handleEqBandChange = (bandIdx: number, dbValue: number) => {
    setAudioSettings((prev) => {
      const nextBands = [...prev.eqBands];
      nextBands[bandIdx] = dbValue;
      return {
        ...prev,
        eqPreset: 'Custom',
        eqBands: nextBands,
      };
    });
  };

  const handleEqPresetChange = (presetName: string) => {
    const preset = EQ_PRESETS.find((p) => p.name === presetName);
    if (!preset) return;
    setAudioSettings((prev) => ({
      ...prev,
      eqPreset: preset.name,
      eqBands: [...preset.bands],
    }));
    showToast(`Equalizer preset: ${preset.name}`);
  };

  const activeFolderBreadcrumb = activeSubfolder
    ? `${watchedFolders.find((f) => f.path === activeFolderPath)?.name || 'Lossless'} / ${activeSubfolder}`
    : watchedFolders.find((f) => f.path === activeFolderPath)?.name || 'Lossless';

  const showInspector =
    inspectorOpen &&
    (activeView === 'home' || activeView === 'albums' || activeView === 'favorites');

  return (
    <div className="min-h-screen w-full flex bg-dark-surface text-dark-on-surface relative">
      {/* Hidden native local audio file selector */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="audio/*,.flac,.alac,.wav,.aiff,.mp3,.m4a,.ogg"
        onChange={handleLocalFilesSelected}
        className="hidden"
        aria-hidden="true"
      />

      {/* Left Translucent macOS Sidebar */}
      <Sidebar
        activeView={activeView}
        onSelectView={(view) => navigateTo({ view })}
        watchedFolders={watchedFolders}
        activeFolderPath={activeFolderPath}
        onSelectFolder={(folderPath) =>
          navigateTo({ view: 'folders', folderPath })
        }
        onAddFolderClick={handleAddFolderClick}
      />

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col relative">
        <TopToolbar
          activeView={activeView}
          canGoBack={historyIdx > 0}
          canGoForward={historyIdx < history.length - 1}
          onBack={handleBack}
          onForward={handleForward}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onShuffleLibrary={handleShuffleLibrary}
          onToggleMiniPlayer={() => setMiniPlayerOpen((prev) => !prev)}
          inspectorOpen={inspectorOpen}
          onToggleInspector={() => setInspectorOpen((prev) => !prev)}
          selectedAlbum={selectedAlbum}
          onBackToAlbums={() => navigateTo({ view: 'albums' })}
          onShowInFinder={(path) => showToast(`Revealed in macOS Finder: ${path}`)}
          activeFolderBreadcrumb={activeFolderBreadcrumb}
          onPlayDirectory={handlePlayDirectory}
          onAddFolderClick={handleAddFolderClick}
          onSelectView={(view) => navigateTo({ view })}
        />

        {/* Scrollable Stage + Optional Right Inspector */}
        <div className="flex-1 flex min-w-0">
          <main className="flex-1 min-w-0 px-page-margin pt-gutter-xl pb-32 flex flex-col gap-section">
            {activeView === 'home' && (
              <HomeView
                tracks={tracks}
                albums={albums}
                watchedFolders={watchedFolders}
                currentTrackId={currentTrack.id}
                isPlaying={isPlaying}
                moodFilter={moodFilter}
                searchQuery={searchQuery}
                onMoodChange={setMoodFilter}
                onPlayTrack={handlePlayTrack}
                onPlayAlbum={handlePlayAlbum}
                onOpenAlbum={(albumId) =>
                  navigateTo({ view: 'album-detail', albumId })
                }
                onShuffleAll={handleShuffleLibrary}
                onOpenFolder={(folderPath) =>
                  navigateTo({ view: 'folders', folderPath })
                }
                onSeeAllAlbums={() => navigateTo({ view: 'albums' })}
                onBrowseTree={() => navigateTo({ view: 'folders' })}
              />
            )}

            {activeView === 'albums' && (
              <AlbumsView
                albums={albums}
                totalTracksCount={tracks.length}
                searchQuery={searchQuery}
                onOpenAlbum={(albumId) =>
                  navigateTo({ view: 'album-detail', albumId })
                }
                onPlayAlbum={handlePlayAlbum}
              />
            )}

            {activeView === 'album-detail' && (
              <AlbumDetailView
                album={selectedAlbum}
                tracks={tracks.filter((t) => t.albumId === selectedAlbum.id)}
                currentTrackId={currentTrack.id}
                isPlaying={isPlaying}
                onPlayTrack={handlePlayTrack}
                onPlayAlbum={handlePlayAlbum}
                onShuffleAlbum={handleShuffleAlbum}
                onToggleAlbumFavorite={handleToggleAlbumFavorite}
              />
            )}

            {activeView === 'folders' && (
              <FoldersView
                watchedFolders={watchedFolders}
                activeFolderPath={activeFolderPath}
                activeSubfolder={activeSubfolder}
                tracks={tracks}
                currentTrackId={currentTrack.id}
                onSelectSubfolder={setActiveSubfolder}
                onPlayTrack={handlePlayTrack}
              />
            )}

            {activeView === 'favorites' && (
              <FavoritesView
                tracks={tracks}
                currentTrackId={currentTrack.id}
                searchQuery={searchQuery}
                onPlayTrack={handlePlayTrack}
                onToggleFavorite={handleToggleTrackFavorite}
              />
            )}

            {activeView === 'settings' && (
              <SettingsView
                watchedFolders={watchedFolders}
                audioSettings={audioSettings}
                onRescanFolder={handleRescanFolder}
                onRemoveFolder={handleRemoveFolder}
                onUpdateAudioSettings={(partial) =>
                  setAudioSettings((prev) => ({ ...prev, ...partial }))
                }
                onEqBandChange={handleEqBandChange}
                onEqPresetChange={handleEqPresetChange}
              />
            )}
          </main>

          {/* Right-hand Inspector Drawer */}
          <InspectorDrawer
            open={showInspector}
            activeTab={inspectorTab}
            onTabChange={setInspectorTab}
            onClose={() => setInspectorOpen(false)}
            currentTrack={currentTrack}
            elapsedSec={elapsedSec}
            queueTracks={tracks}
            onPlayTrack={handlePlayTrack}
            onSeek={handleSeek}
            onShowInFinder={(path) => showToast(`Revealed in macOS Finder: ${path}`)}
          />
        </div>

        {/* Floating Glassmorphic Playback Bar (Hidden on Settings when full focus, or kept across library views - shown everywhere except Full Screen!) */}
        {activeView !== 'settings' && (
          <PlaybackBar
            track={currentTrack}
            isPlaying={isPlaying}
            elapsedSec={elapsedSec}
            shuffleEnabled={shuffleEnabled}
            repeatEnabled={repeatEnabled}
            onTogglePlayPause={handleTogglePlayPause}
            onPrev={handlePrevTrack}
            onNext={handleNextTrack}
            onSeek={handleSeek}
            onToggleShuffle={() => setShuffleEnabled((prev) => !prev)}
            onToggleRepeat={() => setRepeatEnabled((prev) => !prev)}
            onToggleFavorite={() => handleToggleTrackFavorite(currentTrack.id)}
            onOpenInspectorTab={handleOpenInspectorTab}
            onOpenFullScreen={() => setFullScreenOpen(true)}
          />
        )}
      </div>

      {/* Compact macOS Mini-Player Overlay Mode */}
      <MiniPlayerModal
        open={miniPlayerOpen}
        track={currentTrack}
        isPlaying={isPlaying}
        onExpand={() => setMiniPlayerOpen(false)}
        onTogglePlayPause={handleTogglePlayPause}
        onPrev={handlePrevTrack}
        onNext={handleNextTrack}
      />

      {/* Full-Screen Now Playing & Synced Lyrics Stage */}
      <NowPlayingFullScreen
        open={fullScreenOpen}
        track={currentTrack}
        isPlaying={isPlaying}
        elapsedSec={elapsedSec}
        shuffleEnabled={shuffleEnabled}
        repeatEnabled={repeatEnabled}
        outputDevice={audioSettings.outputDevice}
        exclusiveMode={audioSettings.exclusiveHogMode}
        volume={audioSettings.volume}
        onClose={() => setFullScreenOpen(false)}
        onTogglePlayPause={handleTogglePlayPause}
        onPrev={handlePrevTrack}
        onNext={handleNextTrack}
        onSeek={handleSeek}
        onToggleShuffle={() => setShuffleEnabled((prev) => !prev)}
        onToggleRepeat={() => setRepeatEnabled((prev) => !prev)}
        onToggleFavorite={() => handleToggleTrackFavorite(currentTrack.id)}
        onVolumeChange={(vol) =>
          setAudioSettings((prev) => ({ ...prev, volume: vol }))
        }
      />

      {/* Toast Feedback */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-16 right-6 z-50 px-gutter-lg py-gutter-sm rounded-full bg-dark-inverse-surface text-dark-inverse-on-surface font-label text-label-lg shadow-xl"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
