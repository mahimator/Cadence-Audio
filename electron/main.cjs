const { app, BrowserWindow, dialog, ipcMain, protocol, shell } = require('electron');
const { Readable } = require('node:stream');
const fs = require('node:fs/promises');
const fsSync = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const AUDIO_EXTENSIONS = new Set(['.flac', '.wav', '.aiff', '.aif', '.alac', '.m4a', '.mp3', '.ogg', '.opus', '.aac']);
const DEFAULT_ART = '';
let mainWindow;
let library = { folders: [], tracks: [], albums: [] };
protocol.registerSchemesAsPrivileged([
  { scheme: 'cadence-audio', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
  { scheme: 'cadence-art', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } },
]);

const watchers = new Map();
const scanTimers = new Map();

function idFor(value) {
  return crypto.createHash('sha1').update(value).digest('hex').slice(0, 16);
}

function formatTime(seconds = 0) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60);
  return minutes + ':' + String(remainder).padStart(2, '0');
}

function formatBytes(bytes = 0) {
  if (bytes < 1024) return bytes + ' B';
  const units = ['KB', 'MB', 'GB', 'TB'];
  let value = bytes / 1024;
  let unit = units[0];
  for (let i = 1; value >= 1024 && i < units.length; i += 1) {
    value /= 1024;
    unit = units[i];
  }
  return value.toFixed(1) + ' ' + unit;
}

function formatRate(sampleRate) {
  if (!sampleRate) return 'Unknown sample rate';
  const khz = sampleRate / 1000;
  return (Number.isInteger(khz) ? khz.toFixed(0) : khz.toFixed(1)) + ' kHz';
}

function isInside(parent, candidate) {
  const relative = path.relative(parent, candidate);
  return relative === '' || (!relative.startsWith('..' + path.sep) && relative !== '..' && !path.isAbsolute(relative));
}

async function readLibrary() {
  try {
    const raw = await fs.readFile(path.join(app.getPath('userData'), 'library.json'), 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.folders) && Array.isArray(parsed.tracks)) {
      library = { folders: parsed.folders, tracks: parsed.tracks, albums: Array.isArray(parsed.albums) ? parsed.albums : [] };
    }
  } catch {
    library = { folders: [], tracks: [], albums: [] };
  }
}

async function saveLibrary() {
  const destination = path.join(app.getPath('userData'), 'library.json');
  const temporary = destination + '.tmp';
  await fs.mkdir(path.dirname(destination), { recursive: true });
  await fs.writeFile(temporary, JSON.stringify(library, null, 2), 'utf8');
  await fs.rename(temporary, destination);
}

async function collectAudioFiles(root) {
  const found = [];
  const stack = [root];
  while (stack.length) {
    const directory = stack.pop();
    let entries;
    try {
      entries = await fs.readdir(directory, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const absolute = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        stack.push(absolute);
      } else if (entry.isFile() && AUDIO_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
        found.push(absolute);
      }
    }
  }
  return found.sort((a, b) => a.localeCompare(b));
}

async function metadataFor(filePath, root, existingFavorite = false) {
  const stat = await fs.stat(filePath);
  const { parseFile } = await import('music-metadata');
  const metadata = await parseFile(filePath, { duration: true, skipCovers: false });
  const common = metadata.common || {};
  const format = metadata.format || {};
  const extension = path.extname(filePath).slice(1).toUpperCase();
  const album = common.album || 'Unknown Album';
  const artist = common.albumartist || common.artist || 'Unknown Artist';
  const albumId = idFor(artist.toLowerCase() + '|' + album.toLowerCase());
  const relativeDirectory = path.relative(root, path.dirname(filePath));
  const subfolder = relativeDirectory ? relativeDirectory.split(path.sep)[0] : 'Root';
  const picture = Array.isArray(common.picture) ? common.picture[0] : null;
  let art = DEFAULT_ART;
  if (picture && picture.data && picture.format && picture.data.length <= 8 * 1024 * 1024) {
    const imageExtensions = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };
    const imageExtension = imageExtensions[picture.format.toLowerCase()];
    if (imageExtension) {
      const imageBytes = Buffer.from(picture.data);
      const imageId = idFor(imageBytes);
      const artworkDirectory = path.join(app.getPath('userData'), 'artwork');
      const artworkPath = path.join(artworkDirectory, imageId + '.' + imageExtension);
      await fs.mkdir(artworkDirectory, { recursive: true });
      try {
        await fs.access(artworkPath);
      } catch {
        await fs.writeFile(artworkPath, imageBytes);
      }
      art = 'cadence-art://local/cover/' + imageId + '.' + imageExtension;
    }
  }
  const durationSec = Math.max(0, Math.round(format.duration || 0));
  const rate = [format.bitsPerSample ? format.bitsPerSample + '-bit' : null, format.sampleRate ? formatRate(format.sampleRate) : null].filter(Boolean).join(' / ') || 'Unknown quality';
  const codec = extension + (format.bitsPerSample && format.sampleRate ? ' ' + format.bitsPerSample + '/' + Math.round(format.sampleRate / 1000) : '');
  return {
    id: idFor(filePath),
    trackNumber: String(common.track && common.track.no || 0).padStart(2, '0'),
    title: common.title || path.basename(filePath, path.extname(filePath)),
    fileName: path.basename(filePath),
    artist: common.artist || common.albumartist || 'Unknown Artist',
    albumId,
    album,
    folder: root,
    subfolder,
    path: filePath,
    localFilePath: filePath,
    format: codec,
    rate,
    bitrate: format.bitrate ? Math.round(format.bitrate / 1000) + ' kbps' : 'Variable bitrate',
    size: formatBytes(stat.size),
    durationSec,
    durationStr: formatTime(durationSec),
    mood: ['FLAC', 'ALAC', 'WAV', 'AIFF', 'AIF'].includes(extension) ? 'lossless' : 'recent',
    favorite: existingFavorite,
    art,
    lyrics: [],
    sampleRate: format.sampleRate || null,
    bitDepth: format.bitsPerSample || null,
    year: common.year || 0,
  };
}

function buildAlbums(tracks) {
  const groups = new Map();
  for (const track of tracks) {
    if (!groups.has(track.albumId)) groups.set(track.albumId, []);
    groups.get(track.albumId).push(track);
  }
  return Array.from(groups.entries()).map(([id, albumTracks]) => {
    const first = albumTracks[0];
    const seconds = albumTracks.reduce((total, track) => total + track.durationSec, 0);
    const bytes = albumTracks.reduce((total, track) => {
      const match = /^([\d.]+)\s*(B|KB|MB|GB|TB)$/i.exec(track.size);
      if (!match) return total;
      const power = { B: 0, KB: 1, MB: 2, GB: 3, TB: 4 }[match[2].toUpperCase()];
      return total + Number(match[1]) * Math.pow(1024, power);
    }, 0);
    return {
      id,
      title: first.album,
      artist: first.artist,
      year: first.year || 0,
      folder: first.folder,
      path: path.dirname(first.path),
      format: first.rate + ' ' + path.extname(first.path).slice(1).toUpperCase(),
      totalSize: formatBytes(bytes),
      totalDuration: Math.floor(seconds / 60) + ' min ' + String(seconds % 60).padStart(2, '0') + ' sec',
      art: first.art,
      favorite: albumTracks.some(track => track.favorite),
    };
  }).sort((a, b) => a.title.localeCompare(b.title));
}

function rebuildFolders() {
  library.folders = library.folders.map(folder => {
    const folderTracks = library.tracks.filter(track => track.folder === folder.path);
    const subfolders = new Map();
    for (const track of folderTracks) {
      const name = track.subfolder || 'Root';
      subfolders.set(name, (subfolders.get(name) || 0) + 1);
    }
    const totalBytes = folderTracks.reduce((total, track) => {
      const match = /^([\d.]+)\s*(B|KB|MB|GB|TB)$/i.exec(track.size);
      if (!match) return total;
      return total + Number(match[1]) * Math.pow(1024, { B: 0, KB: 1, MB: 2, GB: 3, TB: 4 }[match[2].toUpperCase()]);
    }, 0);
    return {
      ...folder,
      trackCount: folderTracks.length,
      totalSize: formatBytes(totalBytes),
      lastScanned: 'Scanned ' + new Date().toLocaleString(),
      status: 'Synced',
      subfolders: Array.from(subfolders.entries()).map(([name, fileCount]) => ({
        name,
        fullPath: path.join(folder.path, name),
        fileCount,
      })),
    };
  });
  library.albums = buildAlbums(library.tracks);
}

async function scanFolder(folderPath) {
  const absoluteRoot = await fs.realpath(folderPath);
  const previous = new Map(library.tracks.filter(track => track.folder === absoluteRoot).map(track => [track.path, track]));
  const files = await collectAudioFiles(absoluteRoot);
  const scanned = [];
  for (const filePath of files) {
    try {
      const prior = previous.get(filePath);
      scanned.push(await metadataFor(filePath, absoluteRoot, Boolean(prior && prior.favorite)));
    } catch (error) {
      console.warn('Cadence skipped unreadable audio file:', filePath, error && error.message);
    }
  }
  library.tracks = library.tracks.filter(track => track.folder !== absoluteRoot).concat(scanned);
  const folderId = idFor(absoluteRoot);
  const existing = library.folders.find(folder => folder.path === absoluteRoot);
  const folder = {
    id: folderId,
    name: path.basename(absoluteRoot) || absoluteRoot,
    path: absoluteRoot,
    trackCount: scanned.length,
    totalSize: '0 B',
    lastScanned: 'Scanned just now',
    status: 'Synced',
    subfolders: [],
  };
  if (existing) {
    library.folders = library.folders.map(item => item.path === absoluteRoot ? folder : item);
  } else {
    library.folders.push(folder);
  }
  rebuildFolders();
  await saveLibrary();
  return library;
}

function publishLibrary() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('library:updated', library);
  }
}

async function watchFolder(folderPath) {
  if (watchers.has(folderPath)) return;
  try {
    const watcher = fsSync.watch(folderPath, { recursive: true }, () => {
      const prior = scanTimers.get(folderPath);
      if (prior) clearTimeout(prior);
      scanTimers.set(folderPath, setTimeout(async () => {
        scanTimers.delete(folderPath);
        try {
          await scanFolder(folderPath);
          publishLibrary();
        } catch (error) {
          console.warn('Cadence folder rescan failed:', error && error.message);
        }
      }, 900));
    });
    watcher.on('error', error => console.warn('Cadence folder watcher error:', error.message));
    watchers.set(folderPath, watcher);
  } catch (error) {
    console.warn('Cadence could not watch folder:', folderPath, error && error.message);
  }
}

async function restoreWatchers() {
  for (const folder of [...library.folders]) {
    try {
      if (fsSync.existsSync(folder.path) && fsSync.statSync(folder.path).isDirectory()) {
        await scanFolder(folder.path);
        await watchFolder(folder.path);
      } else {
        library.folders = library.folders.filter(item => item.id !== folder.id);
        library.tracks = library.tracks.filter(track => track.folder !== folder.path);
      }
    } catch (error) {
      console.warn('Cadence could not restore folder:', folder.path, error && error.message);
    }
  }
  rebuildFolders();
  await saveLibrary();
  publishLibrary();
}

async function chooseMusicFolder() {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Add a music folder to Cadence',
    properties: ['openDirectory'],
  });
  if (result.canceled || !result.filePaths[0]) return null;
  const folderPath = result.filePaths[0];
  await scanFolder(folderPath);
  await watchFolder(await fs.realpath(folderPath));
  publishLibrary();
  return library;
}

function registerIpc() {
  ipcMain.handle('library:get', () => library);
  ipcMain.handle('library:add-folder', chooseMusicFolder);
  ipcMain.handle('library:rescan-folder', async (_event, folderId) => {
    const folder = library.folders.find(item => item.id === folderId);
    if (!folder) throw new Error('Folder is not in the library');
    await scanFolder(folder.path);
    publishLibrary();
    return library;
  });
  ipcMain.handle('library:set-favorite', async (_event, trackId, favorite) => {
    const track = library.tracks.find(item => item.id === trackId);
    if (!track) throw new Error('Track is not in the library');
    track.favorite = Boolean(favorite);
    rebuildFolders();
    await saveLibrary();
    publishLibrary();
    return library;
  });
  ipcMain.handle('library:set-album-favorite', async (_event, albumId, favorite) => {
    const matching = library.tracks.filter(item => item.albumId === albumId);
    if (!matching.length) throw new Error('Album is not in the library');
    for (const track of matching) track.favorite = Boolean(favorite);
    rebuildFolders();
    await saveLibrary();
    publishLibrary();
    return library;
  });
  ipcMain.handle('library:remove-folder', async (_event, folderId) => {
    const folder = library.folders.find(item => item.id === folderId);
    if (!folder) return library;
    const watcher = watchers.get(folder.path);
    if (watcher) watcher.close();
    watchers.delete(folder.path);
    library.folders = library.folders.filter(item => item.id !== folderId);
    library.tracks = library.tracks.filter(track => track.folder !== folder.path);
    rebuildFolders();
    await saveLibrary();
    publishLibrary();
    return library;
  });
  ipcMain.handle('audio:get-url', async (_event, requestedPath) => {
    if (typeof requestedPath !== 'string' || !path.isAbsolute(requestedPath)) {
      throw new Error('Invalid audio path');
    }
    const absolute = await fs.realpath(requestedPath);
    const allowed = library.folders.some(folder => isInside(folder.path, absolute));
    const stat = await fs.stat(absolute);
    if (!stat.isFile() || !allowed || !AUDIO_EXTENSIONS.has(path.extname(absolute).toLowerCase())) {
      throw new Error('Audio file is outside the indexed library');
    }
    return 'cadence-audio://local/audio?path=' + encodeURIComponent(absolute);
  });
  ipcMain.handle('shell:reveal', async (_event, requestedPath) => {
    if (typeof requestedPath !== 'string' || !path.isAbsolute(requestedPath)) return;
    const absolute = await fs.realpath(requestedPath);
    const allowed = library.folders.some(folder => isInside(folder.path, absolute));
    if (allowed) shell.showItemInFolder(absolute);
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1480,
    height: 940,
    minWidth: 980,
    minHeight: 680,
    backgroundColor: '#101114',
    title: 'Cadence',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.webContents.on('will-navigate', (event, destination) => {
    const devOrigin = process.env.CADENCE_DEV_SERVER || '';
    if (devOrigin && destination.startsWith(devOrigin)) return;
    event.preventDefault();
  });
  if (process.env.CADENCE_DEV_SERVER) {
    mainWindow.loadURL(process.env.CADENCE_DEV_SERVER);
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
  mainWindow.on('closed', () => { mainWindow = null; });
}

app.whenReady().then(async () => {
  await readLibrary();
  protocol.handle('cadence-art', async request => {
    try {
      const filename = path.basename(new URL(request.url).pathname);
      const match = /^([a-f0-9]{16})\.(jpg|png|webp|gif)$/.exec(filename);
      if (!match) return new Response('Not found', { status: 404 });
      const artworkPath = path.join(app.getPath('userData'), 'artwork', filename);
      const stat = await fs.stat(artworkPath);
      if (!stat.isFile()) return new Response('Not found', { status: 404 });
      const mime = ({ jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif' })[match[2]];
      return new Response(Readable.toWeb(fsSync.createReadStream(artworkPath)), {
        status: 200,
        headers: { 'Content-Type': mime, 'Content-Length': String(stat.size), 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=31536000, immutable' },
      });
    } catch {
      return new Response('Not found', { status: 404 });
    }
  });
  protocol.handle('cadence-audio', async request => {
    try {
      const requestedPath = new URL(request.url).searchParams.get('path');
      if (!requestedPath || !path.isAbsolute(requestedPath)) return new Response('Not found', { status: 404 });
      const absolute = await fs.realpath(requestedPath);
      const allowed = library.folders.some(folder => isInside(folder.path, absolute));
      if (!allowed || !AUDIO_EXTENSIONS.has(path.extname(absolute).toLowerCase())) return new Response('Forbidden', { status: 403 });
      const stat = await fs.stat(absolute);
      if (!stat.isFile()) return new Response('Not found', { status: 404 });
      const mime = ({ '.flac': 'audio/flac', '.wav': 'audio/wav', '.aiff': 'audio/aiff', '.aif': 'audio/aiff', '.alac': 'audio/mp4', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.opus': 'audio/ogg', '.aac': 'audio/aac' })[path.extname(absolute).toLowerCase()] || 'application/octet-stream';
      const headers = { 'Content-Type': mime, 'Accept-Ranges': 'bytes', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' };
      const range = request.headers.get('range');
      if (range) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(range);
        if (!match) return new Response(null, { status: 416, headers: { ...headers, 'Content-Range': 'bytes */' + stat.size } });
        const start = match[1] ? Number(match[1]) : (match[2] ? Math.max(0, stat.size - Number(match[2])) : 0);
        const end = match[1] && match[2] ? Math.min(Number(match[2]), stat.size - 1) : stat.size - 1;
        if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= stat.size) {
          return new Response(null, { status: 416, headers: { ...headers, 'Content-Range': 'bytes */' + stat.size } });
        }
        headers['Content-Length'] = String(end - start + 1);
        headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + stat.size;
        return new Response(Readable.toWeb(fsSync.createReadStream(absolute, { start, end })), { status: 206, headers });
      }
      headers['Content-Length'] = String(stat.size);
      return new Response(Readable.toWeb(fsSync.createReadStream(absolute)), { status: 200, headers });
    } catch (error) {
      console.warn('Cadence audio request failed:', error && error.message);
      return new Response('Not found', { status: 404 });
    }
  });
  registerIpc();
  createWindow();
  void restoreWatchers();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('before-quit', () => {
  for (const watcher of watchers.values()) watcher.close();
  watchers.clear();
  for (const timer of scanTimers.values()) clearTimeout(timer);
  scanTimers.clear();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
