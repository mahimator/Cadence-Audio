export type ViewType = 'home' | 'albums' | 'album-detail' | 'folders' | 'favorites' | 'settings';

export type InspectorTab = 'upnext' | 'lyrics' | 'info';

export type MoodFilter = 'all' | 'lossless' | 'focus' | 'latenight' | 'recent';

export interface LyricLine {
  timeSec: number;
  text: string;
}

export interface Track {
  id: string;
  trackNumber: string;
  title: string;
  fileName: string;
  artist: string;
  albumId: string;
  album: string;
  folder: string;
  subfolder: string;
  path: string;
  format: string;
  rate: string;
  bitrate: string;
  size: string;
  durationSec: number;
  durationStr: string;
  mood: MoodFilter;
  favorite: boolean;
  art: string;
  lyrics: LyricLine[];
  synthRootHz?: number;
  synthMood?: 'warm' | 'bright' | 'deep' | 'jazz';
  localObjectUrl?: string;
  localFilePath?: string;
  sampleRate?: number | null;
  bitDepth?: number | null;
  year?: number;
}

export interface Album {
  id: string;
  title: string;
  artist: string;
  year: number;
  folder: string;
  path: string;
  format: string;
  totalSize: string;
  totalDuration: string;
  art: string;
  favorite: boolean;
}

export interface SubfolderInfo {
  name: string;
  fullPath: string;
  fileCount: number;
}

export interface WatchedFolder {
  id: string;
  name: string;
  path: string;
  trackCount: number;
  totalSize: string;
  lastScanned: string;
  status: 'Synced' | 'Scanning' | 'Local';
  subfolders: SubfolderInfo[];
}

export interface EqPreset {
  name: string;
  bands: number[]; // 10 bands in dB (-12 to +12)
}

export interface AudioSettings {
  outputDevice: string;
  exclusiveHogMode: boolean;
  gaplessPlayback: boolean;
  eqPreset: string;
  eqBands: number[];
  volume: number; // 0-100
}
