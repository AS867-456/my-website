import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Palette,
  Clock,
  HeartHandshake,
  MessageCircle,
  Calendar,
  Layers,
  Camera,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Video as VideoIcon,
  Settings,
} from 'lucide-react';
import { Theme, ServiceItem, GalleryItem, HeroSettings } from '../types';
import { ThemeCard } from '../components/ThemeCard';
import { Lightbox } from '../components/Lightbox';
import { BUSINESS_INFO, HERO_IMAGE, SERVICES_DATA, DEFAULT_HERO_SETTINGS } from '../lib/constants';
import { subscribeToHeroSettings } from '../lib/firebase';

interface HomePageProps {
  themes: Theme[];
  galleryItems?: GalleryItem[];
  loading: boolean;
  onOpenBooking: (themeName?: string, category?: string) => void;
}

function getYouTubeEmbedUrl(url: string): string | null {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11
    ? `https://www.youtube.com/embed/${match[2]}?autoplay=1&mute=1&loop=1&playlist=${match[2]}&controls=0&showinfo=0&rel=0`
    : null;
}

export const HomePage: React.FC<HomePageProps> = ({ themes, galleryItems = [], loading, onOpenBooking }) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [heroSettings, setHeroSettings] = useState<HeroSettings>(DEFAULT_HERO_SETTINGS);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const unsub = subscribeToHeroSettings((settings) => {
      setHeroSettings(settings);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (heroSettings.mediaType === 'video' && videoRef.current) {
      videoRef.current.defaultMuted = true;
      videoRef.current.muted = isMuted;
      videoRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch((e) => {
        console.log('Autoplay muted attempt:', e);
      });
    }
  }, [heroSettings.mediaUrl, heroSettings.videoUrl, heroSettings.mediaType, isMuted]);

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (videoRef.current) {
      const nextMuted = !videoRef.current.muted;
      videoRef.current.muted = nextMuted;
      setIsMuted(nextMuted);
    }
  };

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play().then(() => setIsPlaying(true)).catch(console.error);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  // Sort themes: featured first, then most recently created/updated
  const sortedThemes = [...themes].sort((a, b) => {
    const aTime = a.updatedAt || a.createdAt || 0;
    const bTime = b.updatedAt || b.createdAt || 0;
    if (a.featured && !b.featured) return -1;
    if (!a.featured && b.featured) return 1;
    return bTime - aTime;
  });

  const featuredThemes = sortedThemes.filter((t) => t.featured);
  // Show top featured or top recent setups (up to 6)
  const displayThemes = featuredThemes.length >= 3 ? featuredThemes.slice(0, 6) : sortedThemes.slice(0, 6);

  // Gallery preview items: custom uploaded gallery photos first, then theme photos
  const galleryImages: string[] = [];
  galleryItems.forEach((g) => {
    if (g.url && !galleryImages.includes(g.url)) {
      galleryImages.push(g.url);
    }
  });

  sortedThemes.forEach((t) => {
    if (t.coverImage && !galleryImages.includes(t.coverImage)) {
      galleryImages.push(t.coverImage);
    }
    if (t.images && t.images.length) {
      t.images.forEach((img) => {
        if (img && !galleryImages.includes(img)) galleryImages.push(img);
      });
    }
  });
  const previewGallery = galleryImages.slice(0, 8);


  const categories = [
    {
      name: 'Birthday',
      label: 'Birthday Decoration',
      description: 'Themed arches, balloon art, and glowing backdrop numbers',
      image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=600&q=80',
      count: themes.filter((t) => t.category === 'Birthday').length || '16+',
    },
    {
      name: 'Wedding',
      label: 'Wedding Decoration',
      description: 'Regal mandaps, floral stages, and luxury entrance pathways',
      image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80',
      count: themes.filter((t) => t.category === 'Wedding').length || '10+',
    },
    {
      name: 'Surprise',
      label: 'Surprise Decoration',
      description: 'Intimate room setups, romantic candlelight, and anniversaries',
      image: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=600&q=80',
      count: themes.filter((t) => t.category === 'Surprise').length || '8+',
    },
    {
      name: 'Party',
      label: 'Party Decoration',
      description: 'Baby showers, ring ceremonies, and milestone celebrations',
      image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=600&q=80',
      count: themes.filter((t) => t.category === 'Party').length || '6+',
    },
  ];

  const whyChooseUs = [
    {
      icon: Palette,
      title: 'Creative Designs',
      desc: 'Bespoke, trendsetting event decor customized to your exact aesthetic vision and theme.',
    },
    {
      icon: Clock,
      title: 'Professional Setup',
      desc: 'Punctual, seamless venue transformations handled by our experienced on-site Barnala team.',
    },
    {
      icon: Layers,
      title: 'Custom Themes',
      desc: 'From royal weddings to intimate candlelight surprises, every prop is curated with precision.',
    },
    {
      icon: HeartHandshake,
      title: 'Memorable Celebrations',
      desc: 'Obsessive attention to detail ensuring picture-perfect memories for you and your guests.',
    },
  ];

  const highlights = [
    'Professional Decoration',
    'Creative Themes',
    'Custom Decoration',
    'Event Setup',
    'Customer-Focused Service',
  ];

  return (
    <div className="space-y-24 sm:space-y-32 pb-16">
      {/* 1. HERO SECTION */}
      <section className="relative pt-8 sm:pt-14 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-100 border border-zinc-200/80 text-[13px] font-medium text-zinc-800">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Premier Event Stylists in Barnala, Punjab</span>
              </div>

              <h1 className="text-[34px] sm:text-[46px] lg:text-[54px] font-bold text-zinc-950 tracking-tight leading-[1.12]">
                Make Every Celebration Beautiful
              </h1>

              <p className="text-[17px] sm:text-[19px] text-zinc-600 font-normal leading-relaxed max-w-xl">
                Beautiful Birthday, Wedding, Surprise &amp; Party Decorations in Barnala.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/themes"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-zinc-950 hover:bg-zinc-800 text-white text-[15px] font-medium rounded-xl shadow-xs transition-all active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
                >
                  <span>Explore Themes</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  onClick={() => onOpenBooking()}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-white hover:bg-zinc-50 text-zinc-900 text-[15px] font-medium border border-zinc-300 rounded-xl transition-all active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book Now</span>
                </button>
              </div>

              {/* Trust Indicators */}
              <div className="pt-6 border-t border-zinc-100 flex flex-wrap items-center gap-8 text-[13px] text-zinc-500">
                <div>
                  <span className="font-bold text-zinc-900 text-[18px] block">500+</span>
                  <span>Events Styled</span>
                </div>
                <div className="w-px h-8 bg-zinc-200" />
                <div>
                  <span className="font-bold text-zinc-900 text-[18px] block">100%</span>
                  <span>Custom Themes</span>
                </div>
                <div className="w-px h-8 bg-zinc-200" />
                <div>
                  <span className="font-bold text-zinc-900 text-[18px] block">Barnala</span>
                  <span>On-time Delivery</span>
                </div>
              </div>
            </div>

            {/* Right Hero Visual (Dynamic Image or Video) */}
            <div className="lg:col-span-5 relative group">
              <div className="relative aspect-[4/5] sm:aspect-[1/1] lg:aspect-[4/5] rounded-2xl overflow-hidden border border-zinc-200/80 shadow-md bg-zinc-950">
                {heroSettings.mediaType === 'video' ? (
                  getYouTubeEmbedUrl(heroSettings.videoUrl || heroSettings.mediaUrl) ? (
                    <iframe
                      src={getYouTubeEmbedUrl(heroSettings.videoUrl || heroSettings.mediaUrl)!}
                      title="SP Decor Hero Video"
                      className="w-full h-full object-cover border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <div className="relative w-full h-full">
                      <video
                        ref={videoRef}
                        src={heroSettings.videoUrl || heroSettings.mediaUrl}
                        poster={heroSettings.posterUrl || HERO_IMAGE}
                        autoPlay
                        loop
                        muted={isMuted}
                        playsInline
                        preload="auto"
                        disablePictureInPicture
                        className="w-full h-full object-cover object-center"
                      />
                      {/* Video Controls Overlay */}
                      <div className="absolute top-4 right-4 flex items-center gap-2 z-20">
                        <button
                          type="button"
                          onClick={togglePlay}
                          className="p-2 rounded-full bg-zinc-950/70 hover:bg-zinc-950/90 text-white backdrop-blur-md transition-all shadow-md cursor-pointer"
                          aria-label={isPlaying ? 'Pause video' : 'Play video'}
                          title={isPlaying ? 'Pause video' : 'Play video'}
                        >
                          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={toggleMute}
                          className="p-2 rounded-full bg-zinc-950/70 hover:bg-zinc-950/90 text-white backdrop-blur-md transition-all shadow-md cursor-pointer"
                          aria-label={isMuted ? 'Unmute video audio' : 'Mute video audio'}
                          title={isMuted ? 'Unmute audio' : 'Mute audio'}
                        >
                          {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
                        </button>
                      </div>
                    </div>
                  )
                ) : (
                  <img
                    src={heroSettings.mediaUrl || HERO_IMAGE}
                    alt={heroSettings.badgeTitle || "SP Decor Premium Event Setup in Barnala"}
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-zinc-950/20 to-transparent pointer-events-none" />

                <div className="absolute bottom-5 left-5 right-5 text-white z-10">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider bg-white/20 backdrop-blur-md rounded-md">
                      {heroSettings.badgeCategory || "Barnala Premier Setup"}
                    </span>
                    {heroSettings.mediaType === 'video' && (
                      <span className="px-2 py-1 text-[10px] font-medium tracking-wide bg-rose-600/90 backdrop-blur-md rounded-md inline-flex items-center gap-1">
                        <VideoIcon className="w-3 h-3" />
                        <span>Featured Reel</span>
                      </span>
                    )}
                  </div>
                  <p className="text-[17px] font-semibold mt-2 tracking-tight">
                    {heroSettings.badgeTitle || "SP Decor Premium Event Setup in Barnala"}
                  </p>
                  <p className="text-[13px] text-zinc-300">
                    {heroSettings.badgeSubtitle || "Custom Stage & Backdrop Installation with fresh florals & warm illumination"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED THEMES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-[12px] font-semibold text-zinc-500 uppercase tracking-widest block mb-1">
              Curated Collections
            </span>
            <h2 className="text-[26px] sm:text-[32px] font-bold text-zinc-950 tracking-tight">
              Featured Themes
            </h2>
          </div>
          <Link
            to="/themes"
            className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-zinc-950 hover:text-zinc-700 transition-colors group"
          >
            <span>View all themes</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-80 bg-zinc-100 rounded-xl animate-pulse border border-zinc-200/60"
              />
            ))}
          </div>
        ) : displayThemes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayThemes.map((theme) => (
              <ThemeCard
                key={theme.id}
                theme={theme}
                onBookNow={(t) => onOpenBooking(t.name, t.category)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-zinc-50 rounded-2xl border border-zinc-200/60">
            <p className="text-zinc-600">No themes found. Please check back shortly.</p>
          </div>
        )}
      </section>

      {/* 3. CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center max-w-2xl mx-auto">
          <span className="text-[12px] font-semibold text-zinc-500 uppercase tracking-widest block mb-1">
            Celebration Categories
          </span>
          <h2 className="text-[26px] sm:text-[32px] font-bold text-zinc-950 tracking-tight">
            Tailored For Every Milestone
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              to={`/themes?category=${cat.name}`}
              className="group relative rounded-xl overflow-hidden border border-zinc-200/80 bg-white hover:border-zinc-300 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col"
            >
              <div className="aspect-[4/3] overflow-hidden bg-zinc-100">
                <img
                  src={cat.image}
                  alt={cat.label}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-[18px] font-semibold text-zinc-950 group-hover:text-zinc-700 transition-colors">
                      {cat.label}
                    </h3>
                    <span className="text-[12px] font-medium text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded">
                      {cat.count}
                    </span>
                  </div>
                  <p className="text-[13px] text-zinc-500 leading-relaxed mb-3">
                    {cat.description}
                  </p>
                </div>
                <div className="flex items-center text-[13px] font-semibold text-zinc-900 group-hover:text-zinc-600 transition-colors">
                  <span>Browse {cat.name}</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. SERVICES */}
      <section className="bg-zinc-50/70 border-y border-zinc-200/70 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-[12px] font-semibold text-zinc-500 uppercase tracking-widest block mb-1">
                Our Services
              </span>
              <h2 className="text-[26px] sm:text-[32px] font-bold text-zinc-950 tracking-tight">
                Event Decoration Services in Barnala
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-zinc-950 hover:text-zinc-700 transition-colors group"
            >
              <span>View all 9 services</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SERVICES_DATA.slice(0, 6).map((service: ServiceItem) => (
              <div
                key={service.id}
                className="bg-white rounded-xl border border-zinc-200/80 p-6 flex flex-col justify-between shadow-xs hover:shadow-md hover:border-zinc-300 transition-all"
              >
                <div>
                  <div className="aspect-[16/9] rounded-lg overflow-hidden mb-4 bg-zinc-100">
                    <img
                      src={service.image}
                      alt={service.title}
                      loading="lazy"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <h3 className="text-[18px] font-semibold text-zinc-950 mb-2">
                    {service.title}
                  </h3>
                  <p className="text-[14px] text-zinc-500 leading-relaxed mb-4">
                    {service.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-zinc-100 flex items-center justify-between">
                  <button
                    onClick={() => onOpenBooking(service.title, service.category as string)}
                    className="inline-flex items-center gap-1 text-[13px] font-medium text-zinc-950 hover:text-zinc-700 cursor-pointer"
                  >
                    <span>Enquire Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <a
                    href={BUSINESS_INFO.whatsappUrl(`Hello SP Decor, I want to enquire about ${service.title} in Barnala.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 text-zinc-400 hover:text-emerald-600 transition-colors"
                    title="Enquire on WhatsApp"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. GALLERY PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-[12px] font-semibold text-zinc-500 uppercase tracking-widest block mb-1">
              Visual Portfolio
            </span>
            <h2 className="text-[26px] sm:text-[32px] font-bold text-zinc-950 tracking-tight">
              Recent Decorations Gallery
            </h2>
          </div>
          <Link
            to="/gallery"
            className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-zinc-950 hover:text-zinc-700 transition-colors group"
          >
            <span>Explore Full Gallery</span>
            <Camera className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {previewGallery.map((img, idx) => (
            <div
              key={idx}
              onClick={() => {
                setLightboxIndex(idx);
                setLightboxOpen(true);
              }}
              className="group relative aspect-square rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200/70 cursor-pointer"
            >
              <img
                src={img}
                alt={`SP Decor event decoration ${idx + 1}`}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-zinc-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="p-2 bg-white/90 rounded-full text-zinc-900 shadow-sm">
                  <Camera className="w-4 h-4" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. ABOUT SP DECOR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-zinc-50 rounded-2xl border border-zinc-200/80 p-8 sm:p-12 lg:p-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <span className="text-[12px] font-semibold text-zinc-500 uppercase tracking-widest block">
                About SP Decor
              </span>

              <h2 className="text-[28px] sm:text-[36px] font-bold text-zinc-950 tracking-tight leading-tight">
                Crafting Unforgettable Moments in Barnala
              </h2>

              <p className="text-[16px] text-zinc-600 leading-relaxed">
                SP Decor creates beautiful and memorable decoration setups for birthdays, weddings, surprises and special celebrations in Barnala.
              </p>

              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {highlights.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-[14px] font-medium text-zinc-800">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-[14px] font-semibold text-zinc-950 hover:text-zinc-700 transition-colors"
                >
                  <span>Read our story</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="pt-3 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
                <img
                  src="https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1200&q=80"
                  alt="SP Decor event setup and styling"
                  className="w-full h-[340px] sm:h-[380px] object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-white rounded-xl border border-zinc-200/80 p-6 space-y-4 shadow-xs">
                <h3 className="text-[16px] font-bold text-zinc-950">
                  Quick Consultation
                </h3>
                <p className="text-[14px] text-zinc-500 leading-relaxed">
                  Located in Barnala, Punjab. We provide complete end-to-end stage design, lighting, balloons, and floral styling.
                </p>
                <div className="pt-2">
                  <a
                    href={BUSINESS_INFO.whatsappUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-2.5 bg-zinc-950 hover:bg-zinc-800 text-white text-[14px] font-medium rounded-lg transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Chat on WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. WHY CHOOSE US */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[12px] font-semibold text-zinc-500 uppercase tracking-widest block mb-1">
            The SP Decor Difference
          </span>
          <h2 className="text-[26px] sm:text-[32px] font-bold text-zinc-950 tracking-tight">
            Why Choose Us
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {whyChooseUs.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-xl border border-zinc-200/80 p-6 flex flex-col justify-between shadow-xs hover:border-zinc-300 transition-colors"
              >
                <div>
                  <div className="w-10 h-10 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-900 mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-[16px] font-bold text-zinc-950 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-[14px] text-zinc-500 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7.5 GOOGLE REVIEWS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[12px] font-semibold text-zinc-500 uppercase tracking-widest block mb-1">
            Client Trust & Feedback
          </span>
          <h2 className="text-[26px] sm:text-[32px] font-bold text-zinc-950 tracking-tight">
            Google Reviews
          </h2>
        </div>

        <div className="bg-white border border-zinc-200/80 rounded-2xl p-8 sm:p-12 shadow-xs">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-10 pb-10 border-b border-zinc-200/60">
            <div className="flex flex-col items-center md:items-start">
              <div className="text-[64px] font-bold text-zinc-950 mb-2">
                4.8
              </div>
              <div className="flex items-center gap-1 mb-3">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="text-amber-400 text-2xl">★</span>
                ))}
              </div>
              <p className="text-[15px] text-zinc-600 font-medium">
                Based on 27 Google reviews
              </p>
            </div>
            <div className="text-center md:text-right flex-1">
              <p className="text-[16px] text-zinc-700 leading-relaxed mb-4">
                Our clients consistently praise our creative designs, professional execution, and attention to detail in creating memorable celebrations in Barnala.
              </p>
              <a
                href="https://www.google.com/maps/search/Sp.decor+balloon+and+flower+decoration+Barnala"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[14px] font-semibold text-zinc-950 hover:text-zinc-700 transition-colors"
              >
                <span>View all reviews on Google</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: "Priya Sharma",
                rating: 5,
                text: "Absolutely stunning decorations! SP Decor transformed our wedding venue into a dream setup. Professional team and excellent service!",
                category: "Wedding"
              },
              {
                name: "Raj Kumar",
                rating: 5,
                text: "Best birthday decoration service in Barnala! They created exactly what I imagined. Highly recommended for anyone in Punjab.",
                category: "Birthday"
              },
              {
                name: "Anjali Patel",
                rating: 5,
                text: "Amazing surprise decoration setup! Every detail was perfect. The team was punctual and very friendly. Thank you SP Decor!",
                category: "Surprise"
              }
            ].map((review, idx) => (
              <div
                key={idx}
                className="bg-zinc-50 rounded-lg border border-zinc-200/60 p-6 flex flex-col"
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="text-[15px] font-semibold text-zinc-950 mb-0.5">
                      {review.name}
                    </h4>
                    <span className="text-[12px] text-zinc-500 font-medium">
                      {review.category}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 mb-3">
                  {[...Array(review.rating)].map((_, i) => (
                    <span key={i} className="text-amber-400 text-sm">★</span>
                  ))}
                </div>
                <p className="text-[14px] text-zinc-600 leading-relaxed italic">
                  "{review.text}"
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. BOOKING CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-zinc-950 text-white rounded-2xl p-8 sm:p-12 lg:p-14 text-center relative overflow-hidden">
          <div className="max-w-2xl mx-auto space-y-6 relative z-10">
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-white/10 rounded-full text-[12px] font-medium tracking-wide">
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>Ready for your special day?</span>
            </span>

            <h2 className="text-[28px] sm:text-[40px] font-bold tracking-tight leading-tight">
              Let&apos;s Design Your Dream Decoration in Barnala
            </h2>

            <p className="text-[15px] sm:text-[17px] text-zinc-300 leading-relaxed">
              Book our professional decorators for your upcoming birthday, wedding, surprise, or celebration.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3.5">
              <button
                onClick={() => onOpenBooking()}
                className="px-6 py-3.5 bg-white hover:bg-zinc-100 text-zinc-950 text-[15px] font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Book Your Event Now
              </button>

              <a
                href={BUSINESS_INFO.whatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[15px] font-semibold rounded-xl transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Enquiry</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 9. CONTACT BRIEF */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border border-zinc-200/80 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 bg-white">
          <div>
            <h3 className="text-[20px] font-bold text-zinc-950 mb-1">
              Have Questions or Special Requirements?
            </h3>
            <p className="text-[14px] text-zinc-500">
              Visit our Barnala studio or reach out directly for immediate assistance.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/contact"
              className="px-5 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-[14px] font-medium rounded-lg transition-colors"
            >
              Contact Page
            </Link>
            <a
              href={`tel:${BUSINESS_INFO.phoneRaw}`}
              className="px-5 py-2.5 bg-zinc-950 hover:bg-zinc-800 text-white text-[14px] font-medium rounded-lg transition-colors"
            >
              Call Us
            </a>
          </div>
        </div>
      </section>

      {/* Lightbox */}
      <Lightbox
        images={previewGallery}
        currentIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onPrev={() => setLightboxIndex((prev) => (prev > 0 ? prev - 1 : previewGallery.length - 1))}
        onNext={() => setLightboxIndex((prev) => (prev < previewGallery.length - 1 ? prev + 1 : 0))}
        title="SP Decor Event Gallery"
      />
    </div>
  );
};
