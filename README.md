# Cadence

Cadence is a desktop music-library and playback app built with React, Vite and Electron.

## Desktop MVP

- Electron desktop shell with context isolation, sandboxed preload, and no renderer Node.js access.
- Add local music folders and persist the indexed library between launches.
- Scan local audio files and extract embedded title, artist, album, track number, duration, sample rate, bit depth, bitrate, release year and cover artwork.
- FLAC playback through Chromium's media pipeline, with seeking and the existing equalizer chain.
- Persistent track and album favorites.
- Watch indexed folders for additions, removals and metadata changes.
- Reveal a track's location in Finder or the system file manager.

The desktop app uses the system default audio output. Bit-perfect DAC output, exclusive device access, native sample-rate switching and gapless pre-buffering are not implemented.

## Development

```sh
npm install
npm run app:dev
```

Run the web preview with `npm run dev`. Build the renderer with `npm run build`.

Package installers:

```sh
npm run dist:mac
npm run dist:win
npm run dist:linux
```

The desktop library is stored in Electron's user-data directory. Indexed files remain in their original folders; removing a folder from Cadence only removes it from the library index and does not delete user files.

Cover images are extracted into a deduplicated artwork cache rather than embedded in the library database, keeping large FLAC libraries from inflating the persisted index.
