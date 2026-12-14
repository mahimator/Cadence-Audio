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

const IS_DESKTOP = typeof window !== 'undefined' && Boolean(window.cadence);

const EMPTY_TRACK: Track = {
  id: 'empty', trackNumber: '', title: 'Nothing playing', fileName: '', artist: 'Add a music folder to begin',
  albumId: 'empty', album: 'Your library', folder: '', subfolder: '', path: '', format: '', rate: '', bitrate: '',
  size: '', durationSec: 0, durationStr: '0:00', mood: 'all', favorite: false, art: '', lyrics: [],
};

const EMPTY_ALBUM: Album = {
  id: 'empty', title: 'Your library', artist: 'Cadence', year: 0, folder: '', path: '', format: '',
  totalSize: '0 B', totalDuration: '0 min', art: '', favorite: false,
};

export default function App() {
  const [tracks, setTracks] = useState<Track[]>(IS_DESKTOP ? [] : INITIAL_TRACKS);
  const [albums, setAlbums] = useState<Album[]>(IS_DESKTOP ? [] : INITIAL_ALBUMS);
  const [watchedFolders, setWatchedFolders] = useState<WatchedFolder[]>(IS_DESKTOP ? [] : INITIAL_WATCHED_FOLDERS);

  const [history, setHistory] = useState<HistoryEntry[]>([{ view: 'home' }]);
  const [historyIdx, setHistoryIdx] = useState<number>(0);

  const [selectedAlbumId, setSelectedAlbumId] = useState<string>('midnight-frequencies');
  const [activeFolderPath, setActiveFolderPath] = useState<string>(IS_DESKTOP ? '' : '~/Music/Lossless');
  const [activeSubfolder, setActiveSubfolder] = useState<string | null>(null);

  const [currentTrackId, setCurrentTrackId] = useState<string>(IS_DESKTOP ? '' : INITIAL_TRACKS[0].id);
  const [isPlaying, setIsPlaying] = useState<boolean>(!IS_DESKTOP);
  const [elapsedSec, setElapsedSec] = useState<number>(IS_DESKTOP ? 0 : 108);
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
    tracks.find((t) => t.id === currentTrackId) || tracks[0] || EMPTY_TRACK;
  const selectedAlbum =
    albums.find((a) => a.id === selectedAlbumId) || albums[0] || EMPTY_ALBUM;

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


  // Load the persisted desktop library and keep the UI in sync with folder watchers.
  useEffect(() => {
    const bridge = window.cadence;
    if (!bridge) return;
    let active = true;
    const applyLibrary = (library: { tracks: Track[]; albums: Album[]; folders: WatchedFolder[] }) => {
      if (!active) return;
      setTracks(library.tracks);
      setAlbums(library.albums);
      setWatchedFolders(library.folders);
      setCurrentTrackId((current) => library.tracks.some((track) => track.id === current) ? current : (library.tracks[0]?.id || ''));
      if (library.tracks.length === 0) {
        audioEngine.stopAll();
        setIsPlaying(false);
        setElapsedSec(0);
      }
    };
    const unsubscribe = bridge.onLibraryUpdated(applyLibrary);
    bridge.getLibrary().then(applyLibrary).catch((error: unknown) => {
      showToast(error instanceof Error ? error.message : 'Could not load the local library');
    });
    return () => { active = false; unsubscribe(); };
  }, [showToast]);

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
      void audioEngine.playTrack(track, startSec).catch((error: unknown) => {
        setIsPlaying(false);
        showToast(error instanceof Error ? error.message : 'Could not play this audio file');
      });
    },
    [audioSettings.eqBands, audioSettings.volume, showToast]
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
    if (tracks.length === 0) { showToast('Add a music folder before starting playback'); return; }
    audioUnlockedRef.current = true;
    setIsPlaying((prev) => {
      const next = !prev;
      if (next) {
        audioEngine.setEqBands(audioSettings.eqBands);
        audioEngine.setVolume(audioSettings.volume);
        void audioEngine.playTrack(currentTrack, elapsedSec).catch((error: unknown) => {
          setIsPlaying(false);
          showToast(error instanceof Error ? error.message : 'Could not resume playback');
        });
      } else {
        audioEngine.stopAll();
      }
      return next;
    });
  }, [audioSettings.eqBands, audioSettings.volume, currentTrack, elapsedSec, showToast, tracks.length]);

  const handleNextTrack = useCallback(() => {
    if (tracks.length === 0) return;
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
    if (tracks.length === 0) return;
    const idx = tracks.findIndex((t) => t.id === currentTrackId);
    const prevIdx = (idx - 1 + tracks.length) % tracks.length;
    startPlaybackForTrack(tracks[prevIdx], 0);
  }, [currentTrackId, elapsedSec, startPlaybackForTrack, tracks]);

  const handleSeek = (sec: number) => {
    setElapsedSec(sec);
    audioEngine.seek(sec);
  };

  // File playback follows the real media clock; the built-in demo synth uses a UI clock.
  useEffect(() => {
    if (!isPlaying) return;
    const isLocalFile = Boolean(currentTrack.localFilePath || currentTrack.localObjectUrl);
    const timer = window.setInterval(() => {
      if (isLocalFile) {
        const actualTime = audioEngine.getCurrentTime();
        const actualDuration = audioEngine.getDuration() || currentTrack.durationSec;
        setElapsedSec(actualTime);
        if (actualDuration > 0 && actualTime >= actualDuration - 0.25) {
          if (repeatEnabled) {
            audioEngine.seek(0);
            setElapsedSec(0);
          } else {
            handleNextTrack();
          }
        }
        return;
      }
      setElapsedSec((prev) => {
        if (prev + 1 >= currentTrack.durationSec) {
          if (repeatEnabled) return 0;
          window.setTimeout(() => handleNextTrack(), 0);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, currentTrack.durationSec, currentTrack.localFilePath, currentTrack.localObjectUrl, repeatEnabled, handleNextTrack]);

  const handleShuffleLibrary = () => {
    if (tracks.length === 0) { showToast('Add a music folder before shuffling'); return; }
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
    const track = tracks.find((item) => item.id === trackId);
    if (!track) return;
    const favorite = !track.favorite;
    setTracks((prev) => prev.map((item) => item.id === trackId ? { ...item, favorite } : item));
    if (window.cadence && track.localFilePath) {
      void window.cadence.setFavorite(trackId, favorite).catch((error: unknown) => {
        showToast(error instanceof Error ? error.message : 'Could not save favorite');
      });
    }
  };

  const handleToggleAlbumFavorite = (albumId: string) => {
    const album = albums.find((item) => item.id === albumId);
    if (!album) return;
    const favorite = !album.favorite;
    setAlbums((prev) => prev.map((item) => item.id === albumId ? { ...item, favorite } : item));
    setTracks((prev) => prev.map((track) => track.albumId === albumId ? { ...track, favorite } : track));
    if (window.cadence) {
      void window.cadence.setAlbumFavorite(albumId, favorite).then((library) => {
        setTracks(library.tracks); setAlbums(library.albums); setWatchedFolders(library.folders);
      }).catch((error: unknown) => showToast(error instanceof Error ? error.message : 'Could not save album favorite'));
    }
  };

  const handlePlayDirectory = () => {
    if (tracks.length === 0) { showToast('Add a music folder first'); return; }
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
    if (window.cadence) {
      void window.cadence.addMusicFolder().then((library) => {
        if (!library) return;
        setTracks(library.tracks);
        setAlbums(library.albums);
        setWatchedFolders(library.folders);
        if (library.tracks[0]) startPlaybackForTrack(library.tracks[0], 0);
        showToast('Indexed ' + library.tracks.length + ' audio files');
      }).catch((error: unknown) => showToast(error instanceof Error ? error.message : 'Could not add that folder'));
      return;
    }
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
    if (window.cadence) {
      void window.cadence.rescanFolder(folderId).then((library) => {
        setTracks(library.tracks); setAlbums(library.albums); setWatchedFolders(library.folders);
        showToast('Folder scan complete');
      }).catch((error: unknown) => showToast(error instanceof Error ? error.message : 'Folder scan failed'));
      return;
    }
    showToast('Folder rescanning is available in the desktop app');
  };

  const handleRemoveFolder = (folderId: string) => {
    if (window.cadence) {
      void window.cadence.removeFolder(folderId).then((library) => {
        setTracks(library.tracks); setAlbums(library.albums); setWatchedFolders(library.folders);
        if (!library.tracks.some((track) => track.id === currentTrackId)) {
          audioEngine.stopAll(); setIsPlaying(false); setElapsedSec(0); setCurrentTrackId(library.tracks[0]?.id || '');
        }
        showToast('Folder removed from library');
      }).catch((error: unknown) => showToast(error instanceof Error ? error.message : 'Could not remove folder'));
      return;
    }
    setWatchedFolders((prev) => prev.filter((f) => f.id !== folderId));
    showToast('Removed folder from library index');
  };

  const handleRevealPath = (filePath: string) => {
    if (window.cadence) {
      void window.cadence.revealInFinder(filePath).catch((error: unknown) => showToast(error instanceof Error ? error.message : 'Could not reveal this file'));
    } else {
      showToast('File location: ' + filePath);
    }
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
    ? `${watchedFolders.find((f) => f.path === activeFolderPath)?.name || 'Library'} / ${activeSubfolder}`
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
          onShowInFinder={handleRevealPath}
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
            onShowInFinder={handleRevealPath}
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
