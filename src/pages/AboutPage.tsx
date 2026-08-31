import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import aboutImage from '../about.png';
import {
  ShieldCheck,
  Award,
  Sparkles,
  MapPin,
  MessageCircle,
  Users,
  CheckCircle2,
  Calendar,
  Instagram,
  Code,
  Laptop,
  Cpu,
  ExternalLink,
  Phone,
} from 'lucide-react';
import { BUSINESS_INFO, DEVELOPER_INFO } from '../lib/constants';

interface AboutPageProps {
  onOpenBooking: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onOpenBooking }) => {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const element = document.getElementById(location.hash.replace('#', ''));
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 50);
      }
    }
  }, [location.hash]);

  const highlights = [
    {
      title: 'Professional Decoration',
      desc: 'sumit kumar nExpert planners and experienced craftsmen delivering refined setups across Barnala.',
    },
    {
      title: 'Creative Themes',
      desc: 'Modern, Instagram-ready aesthetics from royal florals to bespoke character setups.',
    },
    {
      title: 'Custom Decoration',
      desc: 'Tailored dimensions, colors, and personalized monograms matching your venue perfectly.',
    },
    {
      title: 'Event Setup',
      desc: 'Hassle-free, punctual on-site installation and same-day takedown service.',
    },
    {
      title: 'Customer-Focused Service',
      desc: 'Transparent pricing, responsive communication, and 100% satisfaction commitment.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-16">
      {/* Hero Story */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-100 border border-zinc-200/80 text-[12px] font-semibold text-zinc-800 uppercase tracking-wider">
            <MapPin className="w-3.5 h-3.5 text-rose-500" />
            <span>Barnala, Punjab, India</span>
          </div>
          <h1 className="text-[34px] sm:text-[46px] font-bold text-zinc-950 tracking-tight leading-tight">
            About SP Decor
          </h1>
          <p className="text-[18px] sm:text-[20px] text-zinc-700 leading-relaxed font-normal">
            Sumit panday Decor creates beautiful and memorable decoration setups for birthdays, weddings, surprises and special celebrations in Barnala.
          </p>
          <p className="text-[15px] text-zinc-600 leading-relaxed">
            Founded with a passion for bringing joyous occasions to life, we combine high-grade materials, authentic florals, atmospheric illumination, and organic balloon artistry to make every celebration stand out. Whether you are hosting an intimate home birthday or a grand banquet reception, our team handles every design detail from concept to execution.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={onOpenBooking}
              className="px-6 py-3 bg-zinc-950 hover:bg-zinc-800 text-white text-[14px] font-medium rounded-xl transition-colors cursor-pointer"
            >
              Book Decoration
            </button>
            <a
              href={BUSINESS_INFO.whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-[14px] font-medium rounded-xl transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Direct</span>
            </a>
            <a
              href={BUSINESS_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 bg-white hover:bg-zinc-50 text-zinc-900 border border-zinc-300 text-[14px] font-medium rounded-xl transition-colors"
            >
              <Instagram className="w-4 h-4 text-pink-600" />
              <span>@{BUSINESS_INFO.instagram}</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-zinc-100 border border-zinc-200/80 shadow-md">
            <img
              src={aboutImage}
              alt="SP Decor Celebration Setup in Barnala"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/60 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <span className="text-[12px] font-semibold uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded">
                Our Mission
              </span>
              <p className="text-[17px] font-medium mt-2">
                Making every moment celebratory and stress-free for families across Barnala.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Core Highlights */}
      <div className="space-y-8">
        <div className="max-w-2xl">
          <span className="text-[12px] font-semibold text-zinc-500 uppercase tracking-widest block mb-1">
            Our Standards
          </span>
          <h2 className="text-[26px] sm:text-[32px] font-bold text-zinc-950 tracking-tight">
            Key Highlights
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {highlights.map((item, idx) => (
            <div
              key={idx}
              className="bg-white rounded-xl border border-zinc-200/80 p-6 space-y-3 shadow-xs hover:border-zinc-300 transition-colors"
            >
              <div className="w-9 h-9 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-900">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>
              <h3 className="text-[17px] font-bold text-zinc-950">
                {item.title}
              </h3>
              <p className="text-[14px] text-zinc-500 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Location / Google Maps Section */}
      <div className="p-8 sm:p-10 bg-zinc-50 rounded-2xl border border-zinc-200/80 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-3">
          <div className="flex items-center gap-2 text-zinc-900 font-bold text-[18px]">
            <MapPin className="w-5 h-5 text-rose-500" />
            <span>Serving Barnala &amp; Surrounding Punjab Regions</span>
          </div>
          <p className="text-[15px] text-zinc-600 leading-relaxed">
            We provide prompt on-location decoration delivery across Barnala, Dhanaula, Handiaya, Mehal Kalan, Tapa, and nearby banquet venues.
          </p>
          <div className="flex flex-wrap items-center gap-4 text-[14px] text-zinc-700 pt-2">
            <span className="inline-flex items-center gap-1.5 font-medium">
              📍 <span className="font-semibold text-zinc-950">{BUSINESS_INFO.fullAddress}</span>
            </span>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
          <a
            href={BUSINESS_INFO.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-zinc-950 text-white text-[14px] font-semibold rounded-xl hover:bg-zinc-800 transition-colors shadow-xs"
          >
            <MapPin className="w-4 h-4 text-rose-400" />
            <span>Open Google Maps</span>
            <ExternalLink className="w-3.5 h-3.5 text-zinc-400" />
          </a>
          <a
            href={BUSINESS_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-white text-zinc-900 text-[14px] font-semibold border border-zinc-300 rounded-xl hover:bg-zinc-50 transition-colors"
          >
            <Instagram className="w-4 h-4 text-pink-500" />
            <span>Instagram: @{BUSINESS_INFO.instagram}</span>
          </a>
        </div>
      </div>

      {/* Developer Attribution Card */}
      <div id="developer" className="relative overflow-hidden rounded-[28px] border border-zinc-200/90 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black text-white p-8 sm:p-10 lg:p-12 shadow-2xl shadow-zinc-900/25">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 flex flex-col items-center sm:items-start text-center sm:text-left lg:pr-2">
            <div className="relative group">
              <div className="w-40 h-52 sm:w-48 sm:h-64 lg:w-60 lg:h-72 rounded-[24px] overflow-hidden border-2 border-zinc-700/80 bg-zinc-800 shadow-2xl shadow-black/30 ring-1 ring-white/10">
                <img
                  src={DEVELOPER_INFO.avatar}
                  alt={`${DEVELOPER_INFO.name} portrait`}
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/40 via-transparent to-transparent" />
                <div className="absolute bottom-2 left-2 right-2 bg-zinc-950/80 backdrop-blur-xs py-1.5 px-2.5 rounded text-[11px] font-semibold text-emerald-400 text-center uppercase tracking-wide">
                  Software Developer
                </div>
              </div>
              <div className="absolute -bottom-2 -right-2 bg-emerald-600 text-white p-1.5 rounded-lg shadow-md border border-zinc-900">
                <Code className="w-4 h-4" />
              </div>
            </div>

            <div className="mt-4">
              <h3 className="text-[22px] font-bold text-white tracking-tight">
                {DEVELOPER_INFO.name}
              </h3>
              <p className="text-[13px] font-medium text-emerald-400 uppercase tracking-wider mt-0.5">
                Software Developer
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4 lg:pl-2 lg:text-left text-center sm:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/30 text-[12px] font-medium text-emerald-300">
              <Laptop className="w-3.5 h-3.5" />
              <span>Creator &amp; Software Developer of this Website</span>
            </div>

            <h2 className="text-[24px] sm:text-[30px] font-bold text-white tracking-tight leading-tight">
              Crafted &amp; Engineered by {DEVELOPER_INFO.name}
            </h2>

            <p className="text-[15px] text-zinc-300 leading-relaxed font-normal max-w-xl ml-auto lg:ml-0">
              Designed and developed the full digital storefront, real-time Firestore database synchronization, self-service media pipeline, live booking management, and high-performance user experience for SP Decor Barnala.
            </p>

            <div className="flex flex-wrap gap-2 pt-1 justify-center sm:justify-start">
              <span className="px-3 py-1 bg-zinc-800/80 text-zinc-200 rounded-lg text-[12px] font-medium border border-zinc-700/60">
                React 18 &amp; TypeScript
              </span>
              <span className="px-3 py-1 bg-zinc-800/80 text-zinc-200 rounded-lg text-[12px] font-medium border border-zinc-700/60">
                Firebase Firestore &amp; Auth
              </span>
              <span className="px-3 py-1 bg-zinc-800/80 text-zinc-200 rounded-lg text-[12px] font-medium border border-zinc-700/60">
                Cloudinary Media Pipeline
              </span>
              <span className="px-3 py-1 bg-zinc-800/80 text-zinc-200 rounded-lg text-[12px] font-medium border border-zinc-700/60">
                Tailwind CSS Design System
              </span>
            </div>

            <div className="pt-3 flex flex-wrap items-center gap-3 justify-center sm:justify-start">
              <a
                href={DEVELOPER_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-[13px] font-medium rounded-xl transition-all shadow-sm"
              >
                <Instagram className="w-4 h-4" />
                <span>Instagram: @{DEVELOPER_INFO.instagramHandle}</span>
              </a>
              <a
                href={DEVELOPER_INFO.whatsappUrl('Hello Ashu Yadav, I saw the SP Decor Barnala website you developed.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[13px] font-medium rounded-xl transition-colors shadow-xs"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp: {DEVELOPER_INFO.phone}</span>
              </a>
              <a
                href={`tel:${DEVELOPER_INFO.phoneRaw}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-[13px] font-medium rounded-xl border border-zinc-700 transition-colors"
              >
                <Phone className="w-4 h-4 text-emerald-400" />
                <span>Call: {DEVELOPER_INFO.phone}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
