import React from 'react';
import { EQ_FREQUENCIES, EQ_PRESETS, OUTPUT_DEVICES } from '../data/catalog';
import { AudioSettings, WatchedFolder } from '../types/music';

interface SettingsViewProps {
  watchedFolders: WatchedFolder[];
  audioSettings: AudioSettings;
  onRescanFolder: (folderId: string) => void;
  onRemoveFolder: (folderId: string) => void;
  onUpdateAudioSettings: (partial: Partial<AudioSettings>) => void;
  onEqBandChange: (bandIdx: number, dbValue: number) => void;
  onEqPresetChange: (presetName: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  watchedFolders,
  audioSettings,
  onRescanFolder,
  onRemoveFolder,
  onUpdateAudioSettings,
  onEqBandChange,
  onEqPresetChange,
}) => {
  const formatDb = (db: number) => (db > 0 ? `+${db}dB` : `${db}dB`);

  const handleBarPointer = (
    e: React.PointerEvent<HTMLDivElement>,
    bandIdx: number
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relY = Math.max(0, Math.min(1, 1 - (e.clientY - rect.top) / rect.height));
    const db = Math.round(relY * 12 - 6); // -6 to +6 dB
    onEqBandChange(bandIdx, db);
  };

  return (
    <div className="flex flex-col gap-section max-w-4xl">
      {/* Section 1: Watched Local Directories */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-md text-dark-on-surface">
            Watched Local Directories
          </h2>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Cadence automatically indexes FLAC, ALAC, WAV, AIFF, and MP3 files when folders change.
          </p>
        </div>

        <div className="rounded-lg bg-dark-surface-container border border-dark-outline-variant/40 divide-y divide-dark-outline-variant/30">
          {watchedFolders.map((folder, idx) => (
            <div
              key={folder.id}
              className="p-gutter-lg flex items-center justify-between gap-gutter-md"
            >
              <div className="flex items-center gap-gutter-md min-w-0">
                <span
                  className={`material-symbols-outlined text-headline-md shrink-0 ${
                    idx === 0 ? 'text-accent' : 'text-dark-on-surface-variant'
                  }`}
                  aria-hidden="true"
                >
                  folder
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="font-mono text-mono-sm text-dark-on-surface truncate">
                    {folder.path}
                  </span>
                  <span className="font-body text-body-sm text-dark-on-surface-variant tabular-nums">
                    {folder.trackCount.toLocaleString()} tracks · {folder.lastScanned}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-gutter-sm shrink-0">
                <button
                  type="button"
                  onClick={() => onRescanFolder(folder.id)}
                  className="px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container-highest text-dark-on-surface font-label text-label-lg hover:bg-dark-surface-bright transition-colors duration-state-change"
                >
                  Rescan
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveFolder(folder.id)}
                  aria-label={`Remove ${folder.name}`}
                  className="p-gutter-xs rounded-full text-dark-on-surface-variant hover:text-dark-error transition-colors"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    delete
                  </span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: macOS CoreAudio Output */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-md text-dark-on-surface">
            Audio Output &amp; Playback
          </h2>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Bit-perfect playback via macOS CoreAudio.
          </p>
        </div>

        <div className="rounded-lg bg-dark-surface-container border border-dark-outline-variant/40 divide-y divide-dark-outline-variant/30">
          <div className="p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex flex-col">
              <span className="font-title text-title-md text-dark-on-surface">Output Device</span>
              <span className="font-body text-body-sm text-dark-on-surface-variant">
                Select your active macOS DAC or speakers
              </span>
            </div>
            <select
              aria-label="Output Device"
              value={audioSettings.outputDevice}
              onChange={(e) => onUpdateAudioSettings({ outputDevice: e.target.value })}
              className="rounded-md bg-dark-surface-container-high border border-dark-outline-variant/60 text-body-md text-dark-on-surface px-gutter-md py-gutter-xs focus:outline-none focus:ring-2 focus:ring-dark-primary"
            >
              {OUTPUT_DEVICES.map((device) => (
                <option key={device} value={device}>
                  {device}
                </option>
              ))}
            </select>
          </div>

          <div className="p-gutter-lg flex items-center justify-between gap-gutter-md">
            <div className="flex flex-col">
              <span className="font-title text-title-md text-dark-on-surface">
                Exclusive Hog Mode
              </span>
              <span className="font-body text-body-sm text-dark-on-surface-variant">
                Match hardware sample rate to each local file automatically
              </span>
            </div>
            <input
              type="checkbox"
              checked={audioSettings.exclusiveHogMode}
              onChange={(e) =>
                onUpdateAudioSettings({ exclusiveHogMode: e.target.checked })
              }
              aria-label="Exclusive Hog Mode"
              className="w-5 h-5 rounded accent-accent bg-dark-surface-container-highest border-dark-outline-variant cursor-pointer"
            />
          </div>

          <div className="p-gutter-lg flex items-center justify-between gap-gutter-md">
            <div className="flex flex-col">
              <span className="font-title text-title-md text-dark-on-surface">
                Gapless Playback
              </span>
              <span className="font-body text-body-sm text-dark-on-surface-variant">
                Pre-buffer next track in folder for seamless transitions
              </span>
            </div>
            <input
              type="checkbox"
              checked={audioSettings.gaplessPlayback}
              onChange={(e) =>
                onUpdateAudioSettings({ gaplessPlayback: e.target.checked })
              }
              aria-label="Gapless Playback"
              className="w-5 h-5 rounded accent-accent bg-dark-surface-container-highest border-dark-outline-variant cursor-pointer"
            />
          </div>
        </div>
      </section>

      {/* Section 3: Interactive 10-Band Equalizer */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-dark-on-surface">Equalizer</h2>
            <p className="font-body text-body-sm text-dark-on-surface-variant">
              Preset: {audioSettings.eqPreset} · Drag or click any frequency band
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <select
              aria-label="Equalizer Preset"
              value={audioSettings.eqPreset}
              onChange={(e) => onEqPresetChange(e.target.value)}
              className="rounded-md bg-dark-surface-container-high border border-dark-outline-variant/60 text-body-sm text-dark-on-surface px-gutter-md py-gutter-xs focus:outline-none focus:ring-2 focus:ring-dark-primary"
            >
              {EQ_PRESETS.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name}
                </option>
              ))}
              {audioSettings.eqPreset === 'Custom' && (
                <option value="Custom">Custom</option>
              )}
            </select>
            <span className="px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container-high font-mono text-mono-sm text-dark-tertiary">
              Active
            </span>
          </div>
        </div>

        <div className="p-gutter-xl rounded-lg bg-dark-surface-container border border-dark-outline-variant/40 grid grid-cols-5 sm:grid-cols-10 gap-gutter-md text-center select-none">
          {EQ_FREQUENCIES.map((freq, idx) => {
            const db = audioSettings.eqBands[idx] ?? 0;
            const percentHeight = Math.round(((db + 6) / 12) * 100);
            const isHighlighted = db >= 2 || db <= -2;
            return (
              <div key={freq} className="flex flex-col items-center gap-gutter-sm">
                <span
                  className={`font-mono text-mono-sm tabular-nums ${
                    isHighlighted ? 'text-dark-primary' : 'text-dark-on-surface-variant'
                  }`}
                >
                  {formatDb(db)}
                </span>
                <div
                  role="slider"
                  tabIndex={0}
                  aria-label={`${freq} Hz band`}
                  aria-valuemin={-6}
                  aria-valuemax={6}
                  aria-valuenow={db}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    handleBarPointer(e, idx);
                  }}
                  onPointerMove={(e) => {
                    if (e.buttons === 1) handleBarPointer(e, idx);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
                      e.preventDefault();
                      onEqBandChange(idx, Math.min(6, db + 1));
                    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
                      e.preventDefault();
                      onEqBandChange(idx, Math.max(-6, db - 1));
                    }
                  }}
                  className="h-24 w-6 flex justify-center cursor-ns-resize py-0.5 focus-visible:outline-2 focus-visible:outline-accent rounded"
                >
                  <div className="h-full w-1.5 rounded-full bg-dark-surface-container-highest relative overflow-hidden">
                    <div
                      style={{ height: `${Math.max(8, percentHeight)}%` }}
                      className={`absolute bottom-0 w-full rounded-full transition-all duration-state-change ${
                        isHighlighted ? 'bg-accent' : 'bg-dark-on-surface-variant'
                      }`}
                    />
                  </div>
                </div>
                <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                  {freq}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
