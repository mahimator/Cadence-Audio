import React from 'react';
import { Album } from '../types/music';
import { AlbumArt } from './AlbumArt';

interface AlbumsViewProps {
  albums: Album[];
  totalTracksCount: number;
  searchQuery: string;
  onOpenAlbum: (albumId: string) => void;
  onPlayAlbum: (albumId: string) => void;
}

export const AlbumsView: React.FC<AlbumsViewProps> = ({
  albums,
  totalTracksCount,
  searchQuery,
  onOpenAlbum,
  onPlayAlbum,
}) => {
  const q = searchQuery.trim().toLowerCase();
  const filtered = albums.filter(
    (a) => !q || a.title.toLowerCase().includes(q) || a.artist.toLowerCase().includes(q)
  );

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div className="flex items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-dark-on-surface-variant uppercase tracking-wider">
            All Watched Directories
          </span>
          <h1 className="font-headline text-display-lg text-dark-on-surface">Albums</h1>
        </div>
        <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
          {filtered.length} albums · {totalTracksCount} tracks
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="p-gutter-xl rounded-lg bg-dark-surface-container border border-dark-outline-variant/30 text-center font-body text-body-sm text-dark-on-surface-variant">
          {albums.length === 0 ? 'No albums indexed yet. Add a music folder from the sidebar.' : 'No albums match this search.'}
        </div>
      ) : (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-gutter-lg items-stretch">
        {filtered.map((album) => (
          <div
            key={album.id}
            className="group p-gutter-md rounded-lg bg-dark-surface-container-low hover:bg-dark-surface-container-high transition-colors duration-card-hover ease-card-hover flex flex-col gap-gutter-sm text-left h-full relative"
          >
            <div
              onClick={() => onOpenAlbum(album.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpenAlbum(album.id);
                }
              }}
              className="relative aspect-square w-full rounded-md overflow-hidden bg-dark-surface-container-highest cursor-pointer"
            >
              <AlbumArt
                src={album.art}
                alt={album.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-card-hover ease-card-hover"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onPlayAlbum(album.id);
                }}
                aria-label={`Play ${album.title}`}
                className="absolute bottom-2 right-2 w-10 h-10 rounded-full bg-accent text-light-on-primary flex items-center justify-center shadow-lg opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-card-hover hover:scale-105"
              >
                <span
                  className="material-symbols-outlined text-headline-md material-symbols-filled"
                  aria-hidden="true"
                >
                  play_arrow
                </span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => onOpenAlbum(album.id)}
              className="flex flex-col gap-gutter-xs min-w-0 w-full text-left"
            >
              <h3 className="font-title text-title-md text-dark-on-surface truncate w-full">
                {album.title}
              </h3>
              <p className="font-body text-body-sm text-dark-on-surface-variant truncate w-full">
                {album.artist}
              </p>
            </button>
          </div>
        ))}
      </div>
      )}
    </div>
  );
};
