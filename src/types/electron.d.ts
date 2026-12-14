import type { Album, Track, WatchedFolder } from './music';

declare global {
  interface Window {
    cadence?: {
      getLibrary(): Promise<{ folders: WatchedFolder[]; tracks: Track[]; albums: Album[] }>;
      addMusicFolder(): Promise<{ folders: WatchedFolder[]; tracks: Track[]; albums: Album[] } | null>;
      rescanFolder(folderId: string): Promise<{ folders: WatchedFolder[]; tracks: Track[]; albums: Album[] }>;
      removeFolder(folderId: string): Promise<{ folders: WatchedFolder[]; tracks: Track[]; albums: Album[] }>;
      setFavorite(trackId: string, favorite: boolean): Promise<{ folders: WatchedFolder[]; tracks: Track[]; albums: Album[] }>;
      setAlbumFavorite(albumId: string, favorite: boolean): Promise<{ folders: WatchedFolder[]; tracks: Track[]; albums: Album[] }>;
      getAudioUrl(filePath: string): Promise<string>;
      revealInFinder(filePath: string): Promise<void>;
      onLibraryUpdated(callback: (library: { folders: WatchedFolder[]; tracks: Track[]; albums: Album[] }) => void): () => void;
    };
  }
}

export {};
