import React, { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { BUSINESS_INFO } from '../lib/constants';

interface FloatingWhatsAppProps {
  currentThemeName?: string;
}

export const FloatingWhatsApp: React.FC<FloatingWhatsAppProps> = ({ currentThemeName }) => {
  const [isOpen, setIsOpen] = useState(false);

  const customMessage = currentThemeName
    ? `Hello SP Decor, I would like to enquire about the "${currentThemeName}" decoration setup for my event in Barnala.`
    : 'Hello SP Decor, I would like to discuss an event decoration booking in Barnala.';

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Quick popup hint */}
      {isOpen && (
        <div className="mb-3 w-72 bg-white rounded-xl shadow-lg border border-zinc-200/80 p-4 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-zinc-100">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[13px] font-semibold text-zinc-900">SP Decor Support</span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-zinc-400 hover:text-zinc-700 p-1 rounded-md"
              aria-label="Close message popup"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-[13px] text-zinc-600 mb-3">
            Plan your special event decoration in Barnala with our team.
          </p>
          <a
            href={BUSINESS_INFO.whatsappUrl(customMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-[13px] font-medium rounded-lg transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Open WhatsApp</span>
          </a>
        </div>
      )}

      {/* Main floating pill/button */}
      <div className="flex items-center gap-2">
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="hidden sm:inline-flex items-center px-3 py-1.5 bg-white text-zinc-800 text-[13px] font-medium rounded-full shadow-md border border-zinc-200 hover:bg-zinc-50 transition-all cursor-pointer"
          >
            Need help? Chat with us
          </button>
        )}
        <a
          href={BUSINESS_INFO.whatsappUrl(customMessage)}
          target="_blank"
          rel="noopener noreferrer"
          className="w-13 h-13 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-200 active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
          aria-label="Contact SP Decor on WhatsApp"
        >
          <MessageCircle className="w-6 h-6 fill-white text-emerald-600" />
        </a>
      </div>
    </div>
  );
};
