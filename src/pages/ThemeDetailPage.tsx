import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  MessageCircle,
  Sparkles,
  Play,
  CheckCircle2,
  Share2,
  ChevronRight,
  ShieldCheck,
  Clock,
  Eye,
  Camera,
} from 'lucide-react';
import { Theme } from '../types';
import { getThemeById } from '../lib/firebase';
import { Lightbox } from '../components/Lightbox';
import { VideoPlayer } from '../components/VideoPlayer';
import { BUSINESS_INFO } from '../lib/constants';

interface ThemeDetailPageProps {
  onOpenBooking: (themeName?: string, category?: string) => void;
  cachedThemes?: Theme[];
}

export const ThemeDetailPage: React.FC<ThemeDetailPageProps> = ({
  onOpenBooking,
  cachedThemes = [],
}) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [theme, setTheme] = useState<Theme | null>(() => {
    return cachedThemes.find((t) => t.id === id) || null;
  });
  const [loading, setLoading] = useState(!theme);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function loadTheme() {
      if (!id) return;
      const foundInCache = cachedThemes.find((t) => t.id === id);
      if (foundInCache) {
        setTheme(foundInCache);
        setLoading(false);
        return;
      }

      setLoading(true);
      const fetched = await getThemeById(id);
      if (isMounted) {
        setTheme(fetched);
        setLoading(false);
      }
    }
    loadTheme();
    return () => {
      isMounted = false;
    };
  }, [id, cachedThemes]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="h-6 w-32 bg-zinc-200 animate-pulse rounded mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 h-[450px] bg-zinc-100 animate-pulse rounded-2xl" />
          <div className="lg:col-span-5 space-y-4">
            <div className="h-8 w-3/4 bg-zinc-200 animate-pulse rounded" />
            <div className="h-6 w-1/3 bg-zinc-200 animate-pulse rounded" />
            <div className="h-24 bg-zinc-100 animate-pulse rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!theme) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="text-[28px] font-bold text-zinc-950">Theme Not Found</h1>
        <p className="text-[15px] text-zinc-600">
          The decoration theme you are looking for may have been removed or is temporarily unavailable.
        </p>
        <Link
          to="/themes"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-zinc-950 text-white text-[14px] font-medium rounded-lg"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Themes</span>
        </Link>
      </div>
    );
  }

  // Aggregate gallery list
  const allImages = [
    theme.coverImage,
    ...(theme.images || []).filter((img) => img && img !== theme.coverImage),
  ].filter(Boolean);

  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(theme.price);

  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: `${theme.name} - SP Decor Barnala`,
          text: `Check out ${theme.name} event decoration setup by SP Decor in Barnala:`,
          url: window.location.href,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const whatsappMessage = `Hello SP Decor, I am interested in booking the "${theme.name}" (${theme.category}) decoration in Barnala. Price: ${formattedPrice}. Please share available dates.`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center justify-between">
        <nav className="flex items-center gap-2 text-[14px] text-zinc-500" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-zinc-950 transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/themes" className="hover:text-zinc-950 transition-colors">
            Themes
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-zinc-950 font-medium truncate max-w-xs">{theme.name}</span>
        </nav>

        <button
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors cursor-pointer"
          aria-label="Share theme"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>{copied ? 'Link Copied!' : 'Share'}</span>
        </button>
      </div>

      {/* Main Theme Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column: Visual Media & Gallery */}
        <div className="lg:col-span-7 space-y-4">
          {/* Main Display Image */}
          <div
            onClick={() => {
              setSelectedImageIndex(selectedImageIndex);
              setLightboxOpen(true);
            }}
            className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-zinc-100 border border-zinc-200/80 shadow-xs cursor-pointer"
          >
            <img
              src={allImages[selectedImageIndex] || theme.coverImage}
              alt={`${theme.name} main view`}
              className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-zinc-950/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/90 backdrop-blur-xs rounded-full text-[13px] font-semibold text-zinc-900 shadow-md">
                <Camera className="w-4 h-4" />
                <span>View Fullscreen Lightbox</span>
              </span>
            </div>

            {/* Badges */}
            <div className="absolute top-4 left-4 flex gap-2">
              <span className="px-3 py-1 text-[12px] font-semibold uppercase tracking-wider bg-white/95 backdrop-blur-xs text-zinc-900 rounded-md border border-zinc-200 shadow-xs">
                {theme.category}
              </span>
              {theme.featured && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[12px] font-semibold bg-zinc-950 text-white rounded-md shadow-xs">
                  <Sparkles className="w-3 h-3" />
                  Featured
                </span>
              )}
            </div>
          </div>

          {/* Thumbnails row */}
          {allImages.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 pt-1">
              {allImages.map((imgUrl, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`relative aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                    selectedImageIndex === idx
                      ? 'border-zinc-950 ring-2 ring-zinc-950/20'
                      : 'border-transparent hover:border-zinc-300 opacity-70 hover:opacity-100'
                  }`}
                  aria-label={`Select photo ${idx + 1}`}
                >
                  <img
                    src={imgUrl}
                    alt={`${theme.name} thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Video Section (if available) */}
          {theme.videoUrl && (
            <div className="pt-6 border-t border-zinc-100 space-y-3">
              <div className="flex items-center gap-2">
                <Play className="w-4 h-4 text-zinc-950" />
                <h3 className="text-[16px] font-bold text-zinc-950">Decoration Video Tour</h3>
              </div>
              <VideoPlayer url={theme.videoUrl} title={`${theme.name} Video Tour`} />
            </div>
          )}
        </div>

        {/* Right Column: Theme Details & Booking Card */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-[13px] text-zinc-500 font-medium">
              <span>Barnala, Punjab</span>
              <span>•</span>
              <span>{theme.category} Decoration</span>
            </div>

            <h1 className="text-[28px] sm:text-[34px] font-bold text-zinc-950 tracking-tight leading-tight">
              {theme.name}
            </h1>

            <div className="flex items-baseline gap-3 pt-1">
              <span className="text-[28px] font-bold text-zinc-950 tracking-tight">
                {formattedPrice}
              </span>
              <span className="text-[13px] text-zinc-500">
                (Complete setup &amp; dismantle included)
              </span>
            </div>
          </div>

          <div className="p-5 bg-zinc-50 rounded-xl border border-zinc-200/80 space-y-3">
            <h2 className="text-[14px] font-semibold text-zinc-950 tracking-wider uppercase">
              Description &amp; Setup Details
            </h2>
            <p className="text-[15px] text-zinc-600 leading-relaxed">
              {theme.description}
            </p>
          </div>

          {/* What's Included */}
          <div className="space-y-3 pt-2">
            <h3 className="text-[14px] font-semibold text-zinc-950 tracking-wider uppercase">
              Package Inclusions
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[14px] text-zinc-700">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>On-site venue setup</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Illumination &amp; LEDs</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Custom signage / props</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Same-day cleanup</span>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="pt-4 space-y-3">
            <button
              onClick={() => onOpenBooking(theme.name, theme.category)}
              className="flex items-center justify-center gap-2 w-full py-3.5 bg-zinc-950 hover:bg-zinc-800 text-white text-[15px] font-medium rounded-xl shadow-xs transition-all active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              <span>Book This Theme</span>
            </button>

            <a
              href={BUSINESS_INFO.whatsappUrl(whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[15px] font-medium rounded-xl shadow-xs transition-all active:scale-[0.98]"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Enquiry</span>
            </a>
          </div>

          {/* Trust Guarantees */}
          <div className="pt-4 border-t border-zinc-100 grid grid-cols-2 gap-4 text-[13px] text-zinc-500">
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-zinc-400 mt-0.5 shrink-0" />
              <span>Timely setup before your guests arrive</span>
            </div>
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-zinc-400 mt-0.5 shrink-0" />
              <span>100% Quality &amp; fresh floral guarantee</span>
            </div>
          </div>
        </div>
      </div>

      {/* Accessible Lightbox */}
      <Lightbox
        images={allImages}
        currentIndex={selectedImageIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onPrev={() =>
          setSelectedImageIndex((prev) => (prev > 0 ? prev - 1 : allImages.length - 1))
        }
        onNext={() =>
          setSelectedImageIndex((prev) => (prev < allImages.length - 1 ? prev + 1 : 0))
        }
        title={theme.name}
      />
    </div>
  );
};
