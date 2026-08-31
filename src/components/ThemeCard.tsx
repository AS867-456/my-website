import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Calendar, ArrowRight, Play } from 'lucide-react';
import { Theme } from '../types';
import { getOptimizedImageUrl } from '../lib/cloudinary';

interface ThemeCardProps {
  theme: Theme;
  onBookNow: (theme: Theme) => void;
}

export const ThemeCard: React.FC<ThemeCardProps> = ({ theme, onBookNow }) => {
  const optimizedCover = getOptimizedImageUrl(theme.coverImage, {
    width: 600,
    crop: 'fill',
  });

  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(theme.price);

  return (
    <div
      id={`theme-card-${theme.id}`}
      className="group bg-white rounded-xl border border-zinc-200/80 hover:border-zinc-300 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col overflow-hidden"
    >
      {/* Image container */}
      <Link
        to={`/themes/${theme.id}`}
        className="relative block aspect-[4/3] overflow-hidden bg-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
        aria-label={`View details for ${theme.name}`}
      >
        <img
          src={optimizedCover || theme.coverImage}
          alt={theme.name}
          loading="lazy"
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            // Fallback image if broken
            (e.target as HTMLImageElement).src =
              'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80';
          }}
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="px-2.5 py-1 text-[11px] font-medium tracking-wide uppercase bg-white/95 backdrop-blur-xs text-zinc-900 rounded-md shadow-xs border border-zinc-200/60">
            {theme.category}
          </span>
          {theme.featured && (
            <span className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium tracking-wide bg-zinc-950 text-white rounded-md shadow-xs">
              <Sparkles className="w-2.5 h-2.5" />
              Featured
            </span>
          )}
        </div>

        {/* Video indicator if available */}
        {theme.videoUrl && (
          <div className="absolute bottom-3 right-3 bg-zinc-950/80 backdrop-blur-xs text-white p-1.5 rounded-full shadow-xs">
            <Play className="w-3.5 h-3.5 fill-white" />
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-baseline justify-between gap-2 mb-2">
            <Link
              to={`/themes/${theme.id}`}
              className="text-[18px] font-semibold text-zinc-950 hover:text-zinc-700 tracking-tight transition-colors line-clamp-1"
            >
              {theme.name}
            </Link>
            <span className="text-[16px] font-bold text-zinc-900 shrink-0">
              {formattedPrice}
            </span>
          </div>

          <p className="text-[14px] text-zinc-500 leading-relaxed line-clamp-2 mb-4">
            {theme.description}
          </p>
        </div>

        {/* Actions */}
        <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-2">
          <Link
            to={`/themes/${theme.id}`}
            className="inline-flex items-center gap-1 text-[13px] font-medium text-zinc-600 hover:text-zinc-950 transition-colors py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 rounded"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>

          <button
            onClick={() => onBookNow(theme)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-white bg-zinc-950 hover:bg-zinc-800 rounded-lg shadow-xs transition-colors active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Book Now</span>
          </button>
        </div>
      </div>
    </div>
  );
};
