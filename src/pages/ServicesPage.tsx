import React from 'react';
import { ArrowRight, CheckCircle2, MessageCircle } from 'lucide-react';
import { SERVICES_DATA, BUSINESS_INFO } from '../lib/constants';

interface ServicesPageProps {
  onOpenBooking: (themeName?: string, category?: string) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({ onOpenBooking }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12">
      {/* Header */}
      <div className="max-w-3xl">
        <span className="text-[12px] font-semibold text-zinc-500 uppercase tracking-widest block mb-2">
          What We Offer
        </span>
        <h1 className="text-[32px] sm:text-[42px] font-bold text-zinc-950 tracking-tight leading-tight">
          Event Decoration Services
        </h1>
        <p className="text-[16px] text-zinc-600 mt-2 leading-relaxed">
          From intimate birthday setups to luxury wedding stages in Barnala, Punjab, we turn your special milestones into picture-perfect celebrations.
        </p>
      </div>

      {/* Services Grid (9 services) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {SERVICES_DATA.map((service) => (
          <div
            key={service.id}
            id={`service-${service.id}`}
            className="bg-white rounded-2xl border border-zinc-200/80 overflow-hidden shadow-xs hover:shadow-md hover:border-zinc-300 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="aspect-[16/10] overflow-hidden bg-zinc-100">
                <img
                  src={service.image}
                  alt={service.title}
                  loading="lazy"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Barnala • {service.category}
                  </span>
                  <h2 className="text-[20px] font-bold text-zinc-950 mt-1">
                    {service.title}
                  </h2>
                </div>

                <p className="text-[14px] text-zinc-600 leading-relaxed">
                  {service.description}
                </p>

                <div className="space-y-2 pt-2 border-t border-zinc-100">
                  {service.features.map((feat, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-[13px] text-zinc-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 pt-0 flex items-center justify-between gap-3">
              <button
                onClick={() => onOpenBooking(service.title, service.category)}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-zinc-950 hover:bg-zinc-800 text-white text-[13px] font-medium rounded-lg shadow-xs transition-colors cursor-pointer"
              >
                <span>Enquire Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <a
                href={BUSINESS_INFO.whatsappUrl(
                  `Hello SP Decor, I am inquiring about your ${service.title} in Barnala.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2.5 text-zinc-700 hover:text-emerald-700 bg-zinc-100 hover:bg-zinc-200 text-[13px] font-medium rounded-lg transition-colors"
                title="Direct WhatsApp Chat"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
