import React, { useState } from 'react';

interface AlbumArtProps {
  src: string;
  alt: string;
  className?: string;
}

export const AlbumArt: React.FC<AlbumArtProps> = ({ src, alt, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-dark-surface-container-high via-dark-secondary-container/40 to-dark-tertiary-container/30 text-dark-on-surface-variant ${className}`}
        aria-label={alt}
      >
        <span className="material-symbols-outlined text-2xl opacity-75" aria-hidden="true">
          album
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
