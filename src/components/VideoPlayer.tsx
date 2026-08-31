import React from 'react';
import { Play, ExternalLink, Film } from 'lucide-react';

interface VideoPlayerProps {
  url?: string;
  title?: string;
  className?: string;
  aspectRatio?: 'video' | 'square' | 'wide';
}

/**
 * Extracts YouTube embed URL from various YouTube link formats
 * (standard watch, youtu.be short, shorts, embed)
 */
export function getYouTubeEmbedUrl(url: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();

  // youtube.com/watch?v=ID
  const standardMatch = trimmed.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i);
  if (standardMatch && standardMatch[1]) {
    return `https://www.youtube.com/embed/${standardMatch[1]}?rel=0&modestbranding=1`;
  }

  // youtube.com/shorts/ID
  const shortsMatch = trimmed.match(/youtube\.com\/shorts\/([^"&?\/\s]{11})/i);
  if (shortsMatch && shortsMatch[1]) {
    return `https://www.youtube.com/embed/${shortsMatch[1]}?rel=0&modestbranding=1`;
  }

  return null;
}

/**
 * Checks if a URL is a Vimeo link
 */
export function getVimeoEmbedUrl(url: string): string | null {
  if (!url) return null;
  const match = url.trim().match(/vimeo\.com\/(\d+)/i);
  if (match && match[1]) {
    return `https://player.vimeo.com/video/${match[1]}?title=0&byline=0&portrait=0`;
  }
  return null;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  url,
  title = 'Decoration Video Tour',
  className = '',
  aspectRatio = 'video',
}) => {
  if (!url || !url.trim()) {
    return null;
  }

  const cleanUrl = url.trim();
  const ytEmbed = getYouTubeEmbedUrl(cleanUrl);
  const vimeoEmbed = getVimeoEmbedUrl(cleanUrl);

  const aspectClass =
    aspectRatio === 'square'
      ? 'aspect-square'
      : aspectRatio === 'wide'
      ? 'aspect-[21/9]'
      : 'aspect-video';

  return (
    <div className={`relative rounded-2xl overflow-hidden bg-zinc-950 border border-zinc-200/80 shadow-md ${aspectClass} ${className}`}>
      {ytEmbed ? (
        <iframe
          src={ytEmbed}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="w-full h-full border-0"
        />
      ) : vimeoEmbed ? (
        <iframe
          src={vimeoEmbed}
          title={title}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          className="w-full h-full border-0"
        />
      ) : (
        <video
          src={cleanUrl}
          controls
          playsInline
          preload="metadata"
          className="w-full h-full object-contain bg-black"
        >
          <source src={cleanUrl} />
          Your browser does not support the video tag.
        </video>
      )}
    </div>
  );
};
