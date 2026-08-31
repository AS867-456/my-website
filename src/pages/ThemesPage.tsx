import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Sparkles, Filter, X } from 'lucide-react';
import { Theme, CategoryType } from '../types';
import { ThemeCard } from '../components/ThemeCard';

interface ThemesPageProps {
  themes: Theme[];
  loading: boolean;
  onOpenBooking: (themeName?: string, category?: string) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

export const ThemesPage: React.FC<ThemesPageProps> = ({ themes, loading, onOpenBooking }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = (searchParams.get('category') as CategoryType | 'All') || 'All';
  const initialSearch = searchParams.get('search') || '';

  const [selectedCategory, setSelectedCategory] = useState<CategoryType | 'All'>(initialCat);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  // Sync category with URL
  useEffect(() => {
    const cat = searchParams.get('category') as CategoryType | 'All';
    if (cat && ['All', 'Birthday', 'Wedding', 'Surprise', 'Party'].includes(cat)) {
      setSelectedCategory(cat);
    }
  }, [searchParams]);

  const handleCategoryChange = (cat: CategoryType | 'All') => {
    setSelectedCategory(cat);
    if (cat === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams);
  };

  const categories: (CategoryType | 'All')[] = ['All', 'Birthday', 'Wedding', 'Surprise', 'Party'];

  // Filter and sort themes
  const filteredThemes = useMemo(() => {
    return themes.filter((theme) => {
      // Must be published
      if (!theme.published) return false;

      // Category filter
      if (selectedCategory !== 'All' && theme.category !== selectedCategory) {
        return false;
      }

      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = theme.name.toLowerCase().includes(q);
        const matchesDesc = theme.description.toLowerCase().includes(q);
        const matchesCat = theme.category.toLowerCase().includes(q);
        if (!matchesName && !matchesDesc && !matchesCat) return false;
      }

      return true;
    });
  }, [themes, selectedCategory, searchQuery]);

  const sortedThemes = useMemo(() => {
    const list = [...filteredThemes];
    switch (sortBy) {
      case 'featured':
        return list.sort((a, b) => {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          return (b.createdAt || 0) - (a.createdAt || 0);
        });
      case 'price-asc':
        return list.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return list.sort((a, b) => b.price - a.price);
      case 'name-asc':
        return list.sort((a, b) => a.name.localeCompare(b.name));
      default:
        return list;
    }
  }, [filteredThemes, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8">
      {/* Header Banner */}
      <div className="max-w-3xl">
        <span className="text-[12px] font-semibold text-zinc-500 uppercase tracking-widest block mb-2">
          Event Decoration Catalog
        </span>
        <h1 className="text-[32px] sm:text-[42px] font-bold text-zinc-950 tracking-tight leading-tight">
          Explore Decoration Themes
        </h1>
        <p className="text-[16px] text-zinc-600 mt-2 leading-relaxed">
          Browse our bespoke decor setups for birthdays, weddings, surprises, and parties in Barnala.
        </p>
      </div>

      {/* Filter and Search Controls */}
      <div className="space-y-4 pt-2">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => handleCategoryChange(cat)}
                  className={`px-4 py-2 text-[14px] font-medium rounded-lg transition-all shrink-0 cursor-pointer ${
                    active
                      ? 'bg-zinc-950 text-white shadow-xs'
                      : 'bg-zinc-100/80 hover:bg-zinc-200/80 text-zinc-700'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Search & Sort Controls */}
          <div className="flex items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search themes..."
                className="w-full pl-9 pr-8 py-2 text-[14px] bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-100"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Sort Select */}
            <div className="relative shrink-0">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="appearance-none pl-3 pr-8 py-2 text-[14px] font-medium text-zinc-800 bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-100 cursor-pointer"
                aria-label="Sort themes"
              >
                <option value="featured">Featured First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
              <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Results count & Active filters info */}
        <div className="flex items-center justify-between text-[13px] text-zinc-500 pt-1">
          <span>
            Showing <strong>{sortedThemes.length}</strong> {sortedThemes.length === 1 ? 'theme' : 'themes'}
            {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
          </span>
          {(searchQuery || selectedCategory !== 'All') && (
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
                setSearchParams({});
              }}
              className="text-zinc-900 font-medium hover:underline flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Themes Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-96 rounded-xl bg-zinc-100 animate-pulse border border-zinc-200/60"
            />
          ))}
        </div>
      ) : sortedThemes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
          {sortedThemes.map((theme) => (
            <ThemeCard
              key={theme.id}
              theme={theme}
              onBookNow={(t) => onOpenBooking(t.name, t.category)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-zinc-50 rounded-2xl border border-zinc-200/80 space-y-4">
          <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center mx-auto text-zinc-400">
            <Filter className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-[18px] font-semibold text-zinc-950">No matching themes found</h3>
            <p className="text-[14px] text-zinc-500 max-w-sm mx-auto">
              We couldn&apos;t find any themes matching your query. Try selecting a different category or clearing search terms.
            </p>
          </div>
          <button
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
              setSearchParams({});
            }}
            className="px-4 py-2 bg-zinc-950 text-white text-[13px] font-medium rounded-lg"
          >
            Show All Themes
          </button>
        </div>
      )}
    </div>
  );
};
