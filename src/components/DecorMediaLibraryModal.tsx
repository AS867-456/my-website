import React, { useState } from 'react';
import { X, Check, Image as ImageIcon, Sparkles, Filter } from 'lucide-react';
import { CategoryType } from '../types';

interface DecorMediaLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectImage: (imageUrl: string, target: 'cover' | 'gallery') => void;
  onSelectVideo?: (videoUrl: string) => void;
}

interface MediaItem {
  id: string;
  title: string;
  category: CategoryType | 'Haldi & Mehendi' | 'Reception' | 'Baby Shower';
  url: string;
  type: 'image' | 'video';
}

const STOCK_MEDIA: MediaItem[] = [
  // Weddings & Grand Stages
  {
    id: 'w1',
    title: 'Royal Red & Gold Palace Mandap',
    category: 'Wedding',
    url: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80',
    type: 'image',
  },
  {
    id: 'w2',
    title: 'Grand Floral Archway & Crystal Chandelier',
    category: 'Wedding',
    url: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
    type: 'image',
  },
  {
    id: 'w3',
    title: 'Traditional Yellow Marigold Phulkari Setup',
    category: 'Haldi & Mehendi',
    url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=80',
    type: 'image',
  },
  {
    id: 'w4',
    title: 'Ivory Draping with Rose Petal Walkway',
    category: 'Wedding',
    url: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1200&q=80',
    type: 'image',
  },
  {
    id: 'w5',
    title: 'Luxury Reception Stage with Fairy Lights',
    category: 'Reception',
    url: 'https://images.unsplash.com/photo-1545232979-fbf6d87e0766?auto=format&fit=crop&w=1200&q=80',
    type: 'image',
  },
  {
    id: 'w6',
    title: 'Bohemian Sunset Floral Mandap',
    category: 'Wedding',
    url: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1200&q=80',
    type: 'image',
  },

  // Birthdays & Kids
  {
    id: 'b1',
    title: 'Pastel Dream Organic Balloon Arch',
    category: 'Birthday',
    url: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=80',
    type: 'image',
  },
  {
    id: 'b2',
    title: 'Carnival & Carousel Birthday Wonderland',
    category: 'Birthday',
    url: 'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1200&q=80',
    type: 'image',
  },
  {
    id: 'b3',
    title: 'Gold & Black Luxury 1st Birthday Arch',
    category: 'Birthday',
    url: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1200&q=80',
    type: 'image',
  },
  {
    id: 'b4',
    title: 'Sweet Rainbow & Cake Table Styling',
    category: 'Baby Shower',
    url: 'https://images.unsplash.com/photo-1464349153735-7db50ed83c84?auto=format&fit=crop&w=1200&q=80',
    type: 'image',
  },
  {
    id: 'b5',
    title: 'Sparkling Confetti & Chrome Balloons',
    category: 'Birthday',
    url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
    type: 'image',
  },

  // Surprises & Romantic Anniversaries
  {
    id: 's1',
    title: 'Candlelight Cabana & Rose Petal Pathway',
    category: 'Surprise',
    url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
    type: 'image',
  },
  {
    id: 's2',
    title: 'Warm Fairy Light Canopy with Marquee Letters',
    category: 'Surprise',
    url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80',
    type: 'image',
  },
  {
    id: 's3',
    title: 'Boho Sunset Rooftop Dinner Setup',
    category: 'Surprise',
    url: 'https://images.unsplash.com/photo-1478147427282-58a87a120781?auto=format&fit=crop&w=1200&q=80',
    type: 'image',
  },

  // Parties & Cocktails
  {
    id: 'p1',
    title: 'Neon Glow DJ Night & Disco Balloons',
    category: 'Party',
    url: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
    type: 'image',
  },
  {
    id: 'p2',
    title: 'Warm Outdoor Bistro Lighting & Rustic Tables',
    category: 'Party',
    url: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1200&q=80',
    type: 'image',
  },
];

export const DecorMediaLibraryModal: React.FC<DecorMediaLibraryModalProps> = ({
  isOpen,
  onClose,
  onSelectImage,
  onSelectVideo,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedTarget, setSelectedTarget] = useState<'cover' | 'gallery'>('cover');

  if (!isOpen) return null;

  const categories = ['All', 'Wedding', 'Haldi & Mehendi', 'Birthday', 'Baby Shower', 'Surprise', 'Party'];

  const filteredMedia = STOCK_MEDIA.filter((item) => {
    if (activeCategory === 'All') return true;
    if (activeCategory === 'Wedding' && (item.category === 'Wedding' || item.category === 'Reception')) return true;
    if (activeCategory === 'Birthday' && (item.category === 'Birthday' || item.category === 'Baby Shower')) return true;
    return item.category === activeCategory;
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/75 backdrop-blur-xs animate-in fade-in"
    >
      <div className="relative w-full max-w-4xl bg-white rounded-2xl border border-zinc-200 shadow-2xl overflow-hidden max-h-[88vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <h2 className="text-[18px] font-bold text-zinc-950">SP Decor High-Definition Stock Media</h2>
            </div>
            <p className="text-[12px] text-zinc-500 mt-0.5">
              Click any photo to immediately add it as your Theme Cover or into Gallery
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar: Category Filter & Target Choice */}
        <div className="px-6 py-3 border-b border-zinc-100 bg-zinc-50/50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1 text-[12px] font-medium rounded-lg transition-colors cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-zinc-950 text-white'
                    : 'bg-white text-zinc-600 hover:bg-zinc-100 border border-zinc-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-[12px] font-medium bg-zinc-100 p-1 rounded-lg">
            <span className="text-zinc-500 pl-1.5">Apply as:</span>
            <button
              type="button"
              onClick={() => setSelectedTarget('cover')}
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                selectedTarget === 'cover'
                  ? 'bg-white text-zinc-950 font-semibold shadow-2xs'
                  : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              Primary Cover
            </button>
            <button
              type="button"
              onClick={() => setSelectedTarget('gallery')}
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                selectedTarget === 'gallery'
                  ? 'bg-white text-zinc-950 font-semibold shadow-2xs'
                  : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              + Add to Gallery
            </button>
          </div>
        </div>

        {/* Media Grid */}
        <div className="p-6 overflow-y-auto flex-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {filteredMedia.map((media) => (
            <div
              key={media.id}
              onClick={() => {
                onSelectImage(media.url, selectedTarget);
                onClose();
              }}
              className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200 hover:border-zinc-900 cursor-pointer transition-all shadow-2xs hover:shadow-md"
            >
              <img
                src={media.url}
                alt={media.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-2.5 flex flex-col justify-between">
                <span className="self-end px-2 py-0.5 rounded text-[10px] font-semibold bg-white/90 text-zinc-950">
                  {media.category}
                </span>
                <div>
                  <p className="text-[11px] font-medium text-white line-clamp-1">{media.title}</p>
                  <p className="text-[10px] text-amber-300 font-bold mt-0.5">
                    Click to Use as {selectedTarget === 'cover' ? 'Cover' : 'Gallery'}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-zinc-100 bg-zinc-50 text-right">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-zinc-200 hover:bg-zinc-300 text-zinc-800 text-[13px] font-medium rounded-lg cursor-pointer transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
