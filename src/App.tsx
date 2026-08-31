import React, { useState, useEffect } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { BookingModal } from './components/BookingModal';
import { HomePage } from './pages/HomePage';
import { ThemesPage } from './pages/ThemesPage';
import { ThemeDetailPage } from './pages/ThemeDetailPage';
import { GalleryPage } from './pages/GalleryPage';
import { ServicesPage } from './pages/ServicesPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';
import { Theme, GalleryItem } from './types';
import { subscribeToThemes, subscribeToGallery, seedInitialThemesIfEmpty } from './lib/firebase';
import { INITIAL_THEMES_CATALOG } from './lib/constants';


// Helper component to scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function MainLayout() {
  const [themes, setThemes] = useState<Theme[]>(() => {
    // Initial fallback if offline or waiting
    return INITIAL_THEMES_CATALOG.map((t, idx) => ({
      ...t,
      id: `seed-${idx}`,
    }));
  });
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Booking Modal State
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [selectedThemeName, setSelectedThemeName] = useState<string | undefined>();
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();

  // Subscribe to published themes and gallery photos from Firestore
  useEffect(() => {
    // 1. Ensure initial themes exist in Firestore
    seedInitialThemesIfEmpty().catch((err) => {
      console.warn('Initial seeding check:', err);
    });

    // 2. Real-time subscription to published themes
    const unsubscribeThemes = subscribeToThemes((publishedThemes) => {
      if (publishedThemes && publishedThemes.length > 0) {
        setThemes(publishedThemes);
      }
      setLoading(false);
    }, true);

    // 3. Real-time subscription to custom gallery photos
    const unsubscribeGallery = subscribeToGallery((items) => {
      setGalleryItems(items);
    });

    return () => {
      unsubscribeThemes();
      unsubscribeGallery();
    };
  }, []);


  const handleOpenBooking = (themeName?: string, category?: string) => {
    setSelectedThemeName(themeName);
    setSelectedCategory(category);
    setIsBookingOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-zinc-900 selection:bg-zinc-900 selection:text-white">
      <ScrollToTop />
      {/* Sticky Header */}
      <Header onOpenBooking={handleOpenBooking} />

      {/* Main Page Routes */}
      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                themes={themes}
                galleryItems={galleryItems}
                loading={loading}
                onOpenBooking={handleOpenBooking}
              />
            }
          />
          <Route
            path="/themes"
            element={
              <ThemesPage
                themes={themes}
                loading={loading}
                onOpenBooking={handleOpenBooking}
              />
            }
          />
          <Route
            path="/themes/:id"
            element={
              <ThemeDetailPage
                cachedThemes={themes}
                onOpenBooking={handleOpenBooking}
              />
            }
          />
          <Route
            path="/gallery"
            element={<GalleryPage themes={themes} galleryItems={galleryItems} />}
          />

          <Route
            path="/services"
            element={<ServicesPage onOpenBooking={handleOpenBooking} />}
          />
          <Route
            path="/about"
            element={<AboutPage onOpenBooking={() => handleOpenBooking()} />}
          />
          <Route
            path="/contact"
            element={<ContactPage availableThemes={themes} />}
          />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>

      {/* Minimal Footer */}
      <Footer />

      {/* Floating WhatsApp Contact Button */}
      <FloatingWhatsApp currentThemeName={selectedThemeName} />

      {/* Global Booking / Enquiry Modal */}
      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        initialThemeName={selectedThemeName}
        initialCategory={selectedCategory}
        availableThemes={themes}
      />
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <MainLayout />
    </Router>
  );
}
