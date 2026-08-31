import React, { useState, useMemo } from 'react';
import { Camera, Sparkles, Filter, Play, CheckCircle2 } from 'lucide-react';
import { Theme, CategoryType, GalleryItem, GalleryCategory } from '../types';
import { Lightbox } from '../components/Lightbox';

interface GalleryPageProps {
  themes: Theme[];
  galleryItems?: GalleryItem[];
}

export const GalleryPage: React.FC<GalleryPageProps> = ({ themes, galleryItems = [] }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const categories: string[] = [
    'All',
    'Birthday',
    'Wedding',
    'Baby Shower',
    'Haldi & Mehndi',
    'Surprise',
    'Engagement',
    'Party',
    'Stage & Lighting',
  ];

  // Collect all gallery items: standalone uploaded items FIRST (most recent), then theme items
  const mediaItems = useMemo(() => {
    const list: {
      url: string;
      title: string;
      category: string;
      description?: string;
      featured?: boolean;
      isCustom?: boolean;
      themeId?: string;
    }[] = [];

    const seenUrls = new Set<string>();

    // 1. Custom uploaded gallery photos (Top Priority)
    galleryItems.forEach((item) => {
      if (item.url && !seenUrls.has(item.url)) {
        seenUrls.add(item.url);
        list.push({
          url: item.url,
          title: item.title || `${item.category} Decor Setup`,
          category: item.category || 'General',
          description: item.description,
          featured: item.featured,
          isCustom: true,
        });
      }
    });

    // 2. Themes catalog photos
    themes.forEach((theme) => {
      if (theme.coverImage && !seenUrls.has(theme.coverImage)) {
        seenUrls.add(theme.coverImage);
        list.push({
          url: theme.coverImage,
          title: theme.name,
          category: theme.category,
          featured: theme.featured,
          themeId: theme.id,
        });
      }
      if (theme.images && theme.images.length) {
        theme.images.forEach((img) => {
          if (img && !seenUrls.has(img)) {
            seenUrls.add(img);
            list.push({
              url: img,
              title: `${theme.name} Decor Angle`,
              category: theme.category,
              themeId: theme.id,
            });
          }
        });
      }
    });

    return list;
  }, [themes, galleryItems]);

  const filteredMedia = useMemo(() => {
    if (selectedCategory === 'All') return mediaItems;
    return mediaItems.filter((item) => {
      const cat = item.category.toLowerCase();
      const sel = selectedCategory.toLowerCase();
      return cat.includes(sel) || sel.includes(cat);
    });
  }, [mediaItems, selectedCategory]);

  const rawImages = filteredMedia.map((m) => m.url);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-3xl">
          <span className="text-[12px] font-semibold text-zinc-500 uppercase tracking-widest block mb-2">
            Real Events • Barnala &amp; Punjab
          </span>
          <h1 className="text-[32px] sm:text-[42px] font-bold text-zinc-950 tracking-tight leading-tight">
            Decoration Showcase &amp; Gallery
          </h1>
          <p className="text-[16px] text-zinc-600 mt-2 leading-relaxed">
            Browse our original decoration setups, balloon artistry, floral stages, and celebratory backdrops created for real clients.
          </p>
        </div>

        <div className="text-right shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 rounded-full text-[13px] font-semibold text-zinc-800">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            {mediaItems.length} Real Event Photos
          </span>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          const count =
            cat === 'All'
              ? mediaItems.length
              : mediaItems.filter((m) => {
                  const c = m.category.toLowerCase();
                  const s = cat.toLowerCase();
                  return c.includes(s) || s.includes(c);
                }).length;

          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 text-[13px] sm:text-[14px] font-medium rounded-xl transition-all shrink-0 cursor-pointer flex items-center gap-2 ${
                active
                  ? 'bg-zinc-950 text-white shadow-xs'
                  : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700'
              }`}
            >
              <span>{cat}</span>
              {count > 0 && (
                <span
                  className={`text-[11px] px-1.5 py-0.2 rounded-md ${
                    active ? 'bg-zinc-800 text-zinc-200' : 'bg-zinc-200 text-zinc-600'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Media Grid */}
      {filteredMedia.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredMedia.map((item, idx) => (
            <div
              key={idx}
              onClick={() => {
                setLightboxIndex(idx);
                setLightboxOpen(true);
              }}
              className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-zinc-100 border border-zinc-200/80 cursor-pointer shadow-2xs hover:shadow-lg transition-all duration-300"
            >
              <img
                src={item.url}
                alt={item.title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />

              {item.featured && (
                <span className="absolute top-2.5 right-2.5 px-2 py-0.5 text-[10px] font-bold bg-amber-400 text-zinc-950 rounded-md shadow-xs flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5" />
                  Featured
                </span>
              )}

              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-zinc-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3.5 text-white">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                  {item.category}
                </span>
                <p className="text-[13px] font-semibold truncate leading-snug">{item.title}</p>
                {item.description && (
                  <p className="text-[11px] text-zinc-300 truncate mt-0.5">{item.description}</p>
                )}
                <span className="text-[10px] text-zinc-400 mt-1">Click to view full screen</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-zinc-50 rounded-2xl border border-zinc-200">
          <Camera className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
          <p className="text-zinc-700 font-medium">No decoration photos in this category yet.</p>
          <p className="text-[13px] text-zinc-500 mt-1">
            New photos uploaded from the Admin panel will appear here immediately.
          </p>
        </div>
      )}

      {/* Lightbox */}
      <Lightbox
        images={rawImages}
        currentIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onPrev={() =>
          setLightboxIndex((prev) => (prev > 0 ? prev - 1 : rawImages.length - 1))
        }
        onNext={() =>
          setLightboxIndex((prev) => (prev < rawImages.length - 1 ? prev + 1 : 0))
        }
        title={filteredMedia[lightboxIndex]?.title}
      />
    </div>
  );
};

