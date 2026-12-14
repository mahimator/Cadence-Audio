const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('cadence', {
  getLibrary: () => ipcRenderer.invoke('library:get'),
  addMusicFolder: () => ipcRenderer.invoke('library:add-folder'),
  rescanFolder: folderId => ipcRenderer.invoke('library:rescan-folder', folderId),
  removeFolder: folderId => ipcRenderer.invoke('library:remove-folder', folderId),
  setFavorite: (trackId, favorite) => ipcRenderer.invoke('library:set-favorite', trackId, favorite),
  setAlbumFavorite: (albumId, favorite) => ipcRenderer.invoke('library:set-album-favorite', albumId, favorite),
  getAudioUrl: filePath => ipcRenderer.invoke('audio:get-url', filePath),
  revealInFinder: filePath => ipcRenderer.invoke('shell:reveal', filePath),
  onLibraryUpdated: callback => {
    const listener = (_event, library) => callback(library);
    ipcRenderer.on('library:updated', listener);
    return () => ipcRenderer.removeListener('library:updated', listener);
  },
});
