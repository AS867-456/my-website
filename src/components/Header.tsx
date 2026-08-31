import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, MessageCircle, Calendar, Sparkles, Lock, Instagram } from 'lucide-react';
import { BUSINESS_INFO } from '../lib/constants';

interface HeaderProps {
  onOpenBooking: (themeName?: string, category?: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenBooking }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navRef = useRef<HTMLDivElement>(null);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Themes', path: '/themes' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'Services', path: '/services' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Close on escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-zinc-100 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 rounded-md p-1 -ml-1"
            aria-label="SP Decor Home"
          >
            <div className="w-9 h-9 rounded-lg bg-zinc-950 text-white flex items-center justify-center font-bold tracking-tighter text-lg shadow-xs group-hover:bg-zinc-800 transition-colors">
              SP
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-zinc-950 text-[18px] tracking-tight leading-none group-hover:text-zinc-700 transition-colors">
                SP Decor
              </span>
              <span className="text-[11px] text-zinc-500 font-medium tracking-wider uppercase mt-1">
                Barnala • Event Decor
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav
            ref={navRef}
            className="hidden md:flex items-center gap-8"
            aria-label="Primary Navigation"
          >
            {navLinks.map((link) => {
              const active = isActive(link.path);
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`text-[15px] font-medium transition-colors py-1 relative focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 rounded-sm ${
                    active
                      ? 'text-zinc-950 font-semibold'
                      : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                  aria-current={active ? 'page' : undefined}
                >
                  {link.name}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-zinc-900 rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="hidden sm:flex items-center gap-2.5">
            <a
              href={BUSINESS_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium text-pink-600 hover:text-pink-700 bg-pink-50/70 hover:bg-pink-100/70 border border-pink-200/60 rounded-lg transition-colors"
              title="Instagram @sp._.pandit_"
            >
              <Instagram className="w-4 h-4 text-pink-600" />
              <span className="hidden xl:inline">@{BUSINESS_INFO.instagram}</span>
            </a>

            <a
              href={BUSINESS_INFO.whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 text-[14px] font-medium text-zinc-700 hover:text-zinc-950 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200/80 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
              aria-label="WhatsApp SP Decor"
            >
              <MessageCircle className="w-4 h-4 text-emerald-600" />
              <span>WhatsApp</span>
            </a>

            <button
              onClick={() => onOpenBooking()}
              className="inline-flex items-center gap-2 px-4 py-2 text-[14px] font-medium text-white bg-zinc-950 hover:bg-zinc-800 rounded-lg shadow-xs transition-all active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 cursor-pointer"
              aria-label="Book event decoration"
            >
              <Calendar className="w-4 h-4" />
              <span>Book Now</span>
            </button>

            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[13px] font-medium text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
              title="Admin Portal (Google Sign-In / Password)"
              aria-label="Open Admin Dashboard"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Admin</span>
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center gap-2 sm:hidden">
            <button
              onClick={() => onOpenBooking()}
              className="px-3 py-1.5 text-[13px] font-medium text-white bg-zinc-950 hover:bg-zinc-800 rounded-md transition-colors"
            >
              Book
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close main menu' : 'Open main menu'}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" aria-hidden="true" />
              ) : (
                <Menu className="w-6 h-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          className="sm:hidden border-b border-zinc-200 bg-white px-4 pt-2 pb-6 space-y-3 animate-in slide-in-from-top duration-200"
          id="mobile-navigation"
        >
          <div className="space-y-1">
            {navLinks.map((link) => {
              const active = isActive(link.path);
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`block px-3 py-2.5 rounded-lg text-[16px] font-medium transition-colors ${
                    active
                      ? 'bg-zinc-100 text-zinc-950 font-semibold'
                      : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950'
                  }`}
                  aria-current={active ? 'page' : undefined}
                >
                  {link.name}
                </Link>
              );
            })}
            <Link
              to="/admin"
              className="block px-3 py-2.5 rounded-lg text-[15px] font-medium text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900"
            >
              Admin Dashboard
            </Link>
          </div>

          <div className="pt-3 border-t border-zinc-100 flex flex-col gap-2">
            <div className="grid grid-cols-2 gap-2">
              <a
                href={BUSINESS_INFO.whatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-3 py-2.5 text-[14px] font-medium text-zinc-800 bg-zinc-50 border border-zinc-200 rounded-lg text-center"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>WhatsApp</span>
              </a>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenBooking();
                }}
                className="flex items-center justify-center gap-2 px-3 py-2.5 text-[14px] font-medium text-white bg-zinc-950 rounded-lg text-center cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Now</span>
              </button>
            </div>

            <a
              href={BUSINESS_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-3 py-2 text-[13px] font-medium text-pink-700 bg-pink-50 border border-pink-200 rounded-lg text-center"
            >
              <Instagram className="w-4 h-4 text-pink-600" />
              <span>Instagram: @{BUSINESS_INFO.instagram}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
