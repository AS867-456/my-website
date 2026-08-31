import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  MessageCircle,
  Clock,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Calendar,
  Instagram,
  ExternalLink,
  Code,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BUSINESS_INFO, DEVELOPER_INFO } from '../lib/constants';
import { EventType, Theme } from '../types';
import { submitBookingEnquiry } from '../lib/firebase';

interface ContactPageProps {
  availableThemes?: Theme[];
}

export const ContactPage: React.FC<ContactPageProps> = ({ availableThemes = [] }) => {
  const [name, setName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [eventType, setEventType] = useState<EventType>('Birthday');
  const [themeName, setThemeName] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [venue, setVenue] = useState('');
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'Full name is required';
    const cleanMobile = mobileNumber.replace(/\D/g, '');
    if (!cleanMobile) {
      newErrors.mobileNumber = 'Mobile number is required';
    } else if (cleanMobile.length < 10) {
      newErrors.mobileNumber = 'Please enter a valid 10-digit mobile number';
    }
    if (!eventDate) newErrors.eventDate = 'Event date is required';
    if (!venue.trim()) newErrors.venue = 'Venue / location in Barnala is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setSubmitError(null);

    try {
      await submitBookingEnquiry({
        name: name.trim(),
        mobileNumber: mobileNumber.trim(),
        eventType,
        themeName: themeName.trim() || 'General Enquiry',
        eventDate,
        venue: venue.trim(),
        message: message.trim(),
      });
      setSubmitted(true);
    } catch (err: any) {
      console.error('Failed to submit enquiry:', err);
      setSubmitError(err.message || 'Failed to submit enquiry. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const whatsappMessage = `*New Event Decoration Enquiry - SP Decor*\n👤 Name: ${name || 'Customer'}\n📞 Mobile: ${mobileNumber || 'N/A'}\n🎉 Event: ${eventType}\n✨ Theme: ${themeName || 'Custom'}\n📅 Date: ${eventDate || 'N/A'}\n📍 Venue: ${venue || 'Barnala'}\n💬 Message: ${message || 'Please contact me.'}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12">
      {/* Header */}
      <div className="max-w-3xl">
        <span className="text-[12px] font-semibold text-zinc-500 uppercase tracking-widest block mb-2">
          Get in Touch
        </span>
        <h1 className="text-[32px] sm:text-[42px] font-bold text-zinc-950 tracking-tight leading-tight">
          Contact SP Decor
        </h1>
        <p className="text-[16px] text-zinc-600 mt-2 leading-relaxed">
          Reach out to book your event decoration in Barnala, Punjab or discuss custom party concepts.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Contact Information */}
        <div className="lg:col-span-5 space-y-8">
          <div className="bg-zinc-50 rounded-2xl border border-zinc-200/80 p-6 sm:p-8 space-y-6">
            <h2 className="text-[20px] font-bold text-zinc-950">
              Contact Information
            </h2>

            <div className="space-y-5 text-[15px]">
              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-zinc-950">Location &amp; Storefront</h3>
                  <p className="text-zinc-600 mt-0.5">{BUSINESS_INFO.fullAddress}</p>
                  <a
                    href={BUSINESS_INFO.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-rose-600 hover:text-rose-700 mt-1.5"
                  >
                    <span>Open in Google Maps</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-pink-50 border border-pink-200 flex items-center justify-center text-pink-600 shrink-0 mt-0.5">
                  <Instagram className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-zinc-950">Instagram</h3>
                  <p className="text-zinc-600 mt-0.5">Follow our latest decoration reels &amp; setups</p>
                  <a
                    href={BUSINESS_INFO.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-pink-600 hover:text-pink-700 mt-1.5"
                  >
                    <span>@{BUSINESS_INFO.instagram}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-zinc-800 shrink-0 mt-0.5">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-zinc-950">Call Directly</h3>
                  <a
                    href={`tel:${BUSINESS_INFO.phoneRaw}`}
                    className="text-zinc-600 hover:text-zinc-950 transition-colors mt-0.5 block font-medium"
                  >
                    {BUSINESS_INFO.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0 mt-0.5">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-zinc-950">WhatsApp Chat</h3>
                  <p className="text-zinc-600 mt-0.5">Instant booking &amp; quote queries</p>
                  <a
                    href={BUSINESS_INFO.whatsappUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-emerald-700 hover:text-emerald-800 mt-1.5"
                  >
                    <span>Chat +91 97798 66841</span>
                    <Send className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-zinc-800 shrink-0 mt-0.5">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-zinc-950">Operating Hours</h3>
                  <p className="text-zinc-600 mt-0.5">{BUSINESS_INFO.workingHours}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Developer credit snippet */}
          <div className="p-4 bg-zinc-900 rounded-xl text-white space-y-3 text-[13px] border border-zinc-800">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Code className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <p className="text-zinc-100 font-semibold">{DEVELOPER_INFO.name}</p>
                  <p className="text-zinc-400 text-[12px]">{DEVELOPER_INFO.role}</p>
                </div>
              </div>
              <Link
                to="/about#developer"
                className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-emerald-400 rounded-lg text-[12px] font-medium transition-colors"
              >
                Profile
              </Link>
            </div>
            <div className="pt-2 border-t border-zinc-800/80 flex flex-wrap items-center gap-3 text-[12px]">
              <a
                href={DEVELOPER_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-pink-400 hover:text-pink-300 font-medium inline-flex items-center gap-1"
              >
                <Instagram className="w-3.5 h-3.5" />
                <span>@{DEVELOPER_INFO.instagramHandle}</span>
              </a>
              <span className="text-zinc-600">•</span>
              <a
                href={`tel:${DEVELOPER_INFO.phoneRaw}`}
                className="text-zinc-300 hover:text-white inline-flex items-center gap-1 font-medium"
              >
                <Phone className="w-3 h-3 text-emerald-400" />
                <span>{DEVELOPER_INFO.phone}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Form Column */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 sm:p-8 shadow-xs">
            <h2 className="text-[22px] font-bold text-zinc-950 mb-1">
              Send an Event Enquiry
            </h2>
            <p className="text-[14px] text-zinc-500 mb-6">
              Fill out your celebration details below and our decorators will contact you.
            </p>

            {submitted ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-14 h-14 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-600">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-[20px] font-semibold text-zinc-950">
                    Thank you! Your enquiry has been received.
                  </h3>
                  <p className="text-[14px] text-zinc-600 max-w-sm mx-auto">
                    We will get back to you with available themes and pricing shortly.
                  </p>
                </div>

                <div className="pt-4 flex flex-col sm:flex-row justify-center gap-3">
                  <a
                    href={BUSINESS_INFO.whatsappUrl(whatsappMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[14px] font-medium rounded-lg transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Send Message on WhatsApp</span>
                  </a>
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setName('');
                      setMobileNumber('');
                      setVenue('');
                      setEventDate('');
                      setMessage('');
                    }}
                    className="px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-[14px] font-medium rounded-lg transition-colors"
                  >
                    Submit Another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {submitError && (
                  <div className="p-3.5 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2.5 text-[13px] text-red-700">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-[13px] font-medium text-zinc-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Jaspreet Kaur"
                      className={`w-full px-3.5 py-2.5 text-[14px] bg-white border rounded-lg focus:outline-none focus:ring-2 ${
                        errors.name
                          ? 'border-red-300 focus:ring-red-200'
                          : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-100'
                      }`}
                    />
                    {errors.name && <p className="text-[12px] text-red-600 mt-1">{errors.name}</p>}
                  </div>

                  <div>
                    <label htmlFor="contact-mobile" className="block text-[13px] font-medium text-zinc-700 mb-1">
                      Mobile Number (WhatsApp) *
                    </label>
                    <input
                      id="contact-mobile"
                      type="tel"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="e.g. 9779866841"
                      className={`w-full px-3.5 py-2.5 text-[14px] bg-white border rounded-lg focus:outline-none focus:ring-2 ${
                        errors.mobileNumber
                          ? 'border-red-300 focus:ring-red-200'
                          : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-100'
                      }`}
                    />
                    {errors.mobileNumber && (
                      <p className="text-[12px] text-red-600 mt-1">{errors.mobileNumber}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-event-type" className="block text-[13px] font-medium text-zinc-700 mb-1">
                      Event Type *
                    </label>
                    <select
                      id="contact-event-type"
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value as EventType)}
                      className="w-full px-3.5 py-2.5 text-[14px] bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-100"
                    >
                      <option value="Birthday">Birthday</option>
                      <option value="Wedding">Wedding</option>
                      <option value="Surprise">Surprise</option>
                      <option value="Engagement">Engagement</option>
                      <option value="Baby Shower">Baby Shower</option>
                      <option value="Party">Party</option>
                      <option value="Other">Other Celebration</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="contact-theme" className="block text-[13px] font-medium text-zinc-700 mb-1">
                      Theme Name (Optional)
                    </label>
                    <input
                      id="contact-theme"
                      type="text"
                      value={themeName}
                      onChange={(e) => setThemeName(e.target.value)}
                      placeholder="e.g. Royal Birthday"
                      list="contact-themes-list"
                      className="w-full px-3.5 py-2.5 text-[14px] bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-100"
                    />
                    <datalist id="contact-themes-list">
                      {availableThemes.map((t) => (
                        <option key={t.id || t.name} value={t.name} />
                      ))}
                    </datalist>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-date" className="block text-[13px] font-medium text-zinc-700 mb-1">
                      Event Date *
                    </label>
                    <input
                      id="contact-date"
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className={`w-full px-3.5 py-2.5 text-[14px] bg-white border rounded-lg focus:outline-none focus:ring-2 ${
                        errors.eventDate
                          ? 'border-red-300 focus:ring-red-200'
                          : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-100'
                      }`}
                    />
                    {errors.eventDate && (
                      <p className="text-[12px] text-red-600 mt-1">{errors.eventDate}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-venue" className="block text-[13px] font-medium text-zinc-700 mb-1">
                      Venue / City in Barnala *
                    </label>
                    <input
                      id="contact-venue"
                      type="text"
                      value={venue}
                      onChange={(e) => setVenue(e.target.value)}
                      placeholder="e.g. Barnala Club / Residence"
                      className={`w-full px-3.5 py-2.5 text-[14px] bg-white border rounded-lg focus:outline-none focus:ring-2 ${
                        errors.venue
                          ? 'border-red-300 focus:ring-red-200'
                          : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-100'
                      }`}
                    />
                    {errors.venue && <p className="text-[12px] text-red-600 mt-1">{errors.venue}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-[13px] font-medium text-zinc-700 mb-1">
                    Special Requests or Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about specific decor ideas, timing, or color palettes..."
                    className="w-full px-3.5 py-2.5 text-[14px] bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-100 resize-none"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 w-full py-3 bg-zinc-950 hover:bg-zinc-800 disabled:bg-zinc-400 text-white text-[14px] font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Submitting Enquiry...</span>
                      </>
                    ) : (
                      <>
                        <Calendar className="w-4 h-4" />
                        <span>Send Booking Enquiry</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
