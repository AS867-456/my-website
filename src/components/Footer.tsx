import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, MessageCircle, Heart, ArrowUpRight, Instagram, Code, ExternalLink } from 'lucide-react';
import { BUSINESS_INFO, DEVELOPER_INFO } from '../lib/constants';

export const Footer: React.FC = () => {
  const quickLinks = [
    { name: 'Home', path: '/' },
    { name: 'Themes', path: '/themes' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'Services', path: '/services' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' },
    { name: 'Admin Portal', path: '/admin' },
  ];

  const categories = [
    { name: 'Birthday Decoration', path: '/themes?category=Birthday' },
    { name: 'Wedding Decoration', path: '/themes?category=Wedding' },
    { name: 'Surprise Decoration', path: '/themes?category=Surprise' },
    { name: 'Party Decoration', path: '/themes?category=Party' },
  ];

  return (
    <footer className="bg-zinc-50 border-t border-zinc-200/80 pt-16 pb-12 text-zinc-600 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 lg:gap-12 mb-12">
          {/* Brand Col */}
          <div className="md:col-span-1 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-zinc-950 text-white flex items-center justify-center font-bold text-sm">
                SP
              </div>
              <span className="font-bold text-zinc-950 text-[18px] tracking-tight">
                SP Decor
              </span>
            </Link>
            <p className="text-[14px] text-zinc-500 leading-relaxed">
              Premium event decoration & planning storefront creating memorable celebrations in Barnala, Punjab.
            </p>
            <div className="space-y-2.5 pt-1 text-[14px]">
              <a
                href={BUSINESS_INFO.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2 text-zinc-600 hover:text-zinc-950 transition-colors group"
                title="View location on Google Maps"
              >
                <MapPin className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
                <span className="group-hover:underline underline-offset-2">Barnala, Punjab, India (Google Maps)</span>
              </a>
              <div className="flex items-center gap-2 text-zinc-600">
                <Phone className="w-4 h-4 text-zinc-400 shrink-0" />
                <a
                  href={`tel:${BUSINESS_INFO.phoneRaw}`}
                  className="hover:text-zinc-950 transition-colors font-medium"
                >
                  {BUSINESS_INFO.phone}
                </a>
              </div>
              <a
                href={BUSINESS_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-zinc-600 hover:text-pink-600 transition-colors group"
              >
                <Instagram className="w-4 h-4 text-pink-500 shrink-0" />
                <span className="font-medium group-hover:underline">@{BUSINESS_INFO.instagram}</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-[14px] font-semibold text-zinc-950 tracking-wider uppercase mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-[14px]">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className="hover:text-zinc-950 transition-colors inline-flex items-center gap-1 group"
                  >
                    <span>{link.name}</span>
                    <ArrowUpRight className="w-3 h-3 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-[14px] font-semibold text-zinc-950 tracking-wider uppercase mb-4">
              Themes
            </h3>
            <ul className="space-y-2.5 text-[14px]">
              {categories.map((cat) => (
                <li key={cat.name}>
                  <Link
                    to={cat.path}
                    className="hover:text-zinc-950 transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* WhatsApp / Booking CTA */}
          <div className="space-y-4">
            <h3 className="text-[14px] font-semibold text-zinc-950 tracking-wider uppercase mb-4">
              Direct Enquiry &amp; Location
            </h3>
            <p className="text-[14px] text-zinc-500 leading-relaxed">
              Have a custom event concept in mind? Connect directly on WhatsApp with our Barnala team.
            </p>
            <a
              href={BUSINESS_INFO.whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 text-[14px] font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg shadow-xs transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
            <a
              href={BUSINESS_INFO.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full px-4 py-2 text-[13px] font-medium text-zinc-700 bg-white hover:bg-zinc-100 border border-zinc-200 rounded-lg transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-rose-500" />
              <span>Open in Google Maps</span>
              <ExternalLink className="w-3 h-3 text-zinc-400" />
            </a>
          </div>
        </div>

        {/* Developer Credit & Copyright Bar */}
        <div className="pt-8 border-t border-zinc-200/60 flex flex-col md:flex-row items-center justify-between gap-4 text-[13px] text-zinc-500">
          <p>© {new Date().getFullYear()} SP Decor • Barnala, Punjab. All rights reserved.</p>

          {/* Developer Attribution */}
          <div className="flex flex-wrap items-center gap-2 text-zinc-600 bg-white px-3.5 py-1.5 rounded-full border border-zinc-200 shadow-2xs">
            <Code className="w-3.5 h-3.5 text-zinc-700" />
            <span>Website designed &amp; developed by</span>
            <Link
              to="/about#developer"
              className="font-semibold text-zinc-950 hover:text-emerald-700 transition-colors inline-flex items-center gap-1"
            >
              <span>{DEVELOPER_INFO.name}</span>
              <span className="text-[11px] bg-zinc-100 text-zinc-700 px-1.5 py-0.5 rounded border border-zinc-200">Developer</span>
            </Link>
            <span className="text-zinc-300">•</span>
            <a
              href={DEVELOPER_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-pink-600 hover:text-pink-700 font-medium inline-flex items-center gap-1"
              title="Developer Instagram @ashu___yadav7"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span>@{DEVELOPER_INFO.instagramHandle}</span>
            </a>
          </div>

          <div className="flex items-center gap-1">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-zinc-400 fill-zinc-400" />
            <span>for memorable celebrations</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
