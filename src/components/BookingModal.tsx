import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, AlertCircle, Loader2, MessageCircle, Calendar } from 'lucide-react';
import { EventType, Theme } from '../types';
import { BUSINESS_INFO } from '../lib/constants';
import { submitBookingEnquiry } from '../lib/firebase';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialThemeName?: string;
  initialCategory?: string;
  availableThemes?: Theme[];
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  initialThemeName = '',
  initialCategory,
  availableThemes = [],
}) => {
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

  // Sync initial values when modal opens
  useEffect(() => {
    if (isOpen) {
      if (initialThemeName) {
        setThemeName(initialThemeName);
      }
      if (initialCategory) {
        const matchingType: Record<string, EventType> = {
          Birthday: 'Birthday',
          Wedding: 'Wedding',
          Surprise: 'Surprise',
          Party: 'Party',
        };
        if (matchingType[initialCategory]) {
          setEventType(matchingType[initialCategory]);
        }
      }
      setSubmitted(false);
      setSubmitError(null);
      setErrors({});
    }
  }, [isOpen, initialThemeName, initialCategory]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Full name is required';
    }

    const cleanMobile = mobileNumber.replace(/\D/g, '');
    if (!cleanMobile) {
      newErrors.mobileNumber = 'Mobile number is required';
    } else if (cleanMobile.length < 10) {
      newErrors.mobileNumber = 'Please enter a valid 10-digit mobile number';
    }

    if (!eventDate) {
      newErrors.eventDate = 'Event date is required';
    } else {
      const selected = new Date(eventDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selected < today) {
        newErrors.eventDate = 'Event date cannot be in the past';
      }
    }

    if (!venue.trim()) {
      newErrors.venue = 'Venue / location in Barnala is required';
    }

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
        themeName: themeName.trim() || 'Custom Decoration',
        eventDate,
        venue: venue.trim(),
        message: message.trim(),
      });

      setSubmitted(true);
    } catch (err: any) {
      console.error('Failed to submit booking enquiry:', err);
      setSubmitError(err.message || 'Failed to submit enquiry. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // WhatsApp formatted string generator
  const getWhatsAppBookingText = () => {
    return [
      `*New Event Decoration Booking - SP Decor*`,
      `👤 *Name:* ${name || 'Customer'}`,
      `📞 *Mobile:* ${mobileNumber || 'Not provided'}`,
      `🎉 *Event Type:* ${eventType}`,
      `✨ *Theme:* ${themeName || 'Custom'}`,
      `📅 *Date:* ${eventDate || 'To be decided'}`,
      `📍 *Venue:* ${venue || 'Barnala'}`,
      message ? `💬 *Notes:* ${message}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-white rounded-2xl border border-zinc-200 shadow-xl overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100">
          <div>
            <h2 id="booking-modal-title" className="text-[20px] font-bold text-zinc-950 tracking-tight">
              {submitted ? 'Enquiry Received' : 'Book Event Decoration'}
            </h2>
            <p className="text-[13px] text-zinc-500">
              SP Decor • Barnala, Punjab
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
            aria-label="Close booking modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 max-h-[80vh] overflow-y-auto">
          {submitted ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-600">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-[20px] font-semibold text-zinc-950">
                  Thank you! Your enquiry has been received.
                </h3>
                <p className="text-[14px] text-zinc-600 max-w-sm mx-auto leading-relaxed">
                  Our SP Decor team will review your requirements for <strong>{venue}</strong> on <strong>{eventDate}</strong> and get in touch shortly.
                </p>
              </div>

              <div className="pt-4 border-t border-zinc-100 flex flex-col sm:flex-row gap-3">
                <a
                  href={BUSINESS_INFO.whatsappUrl(getWhatsAppBookingText())}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[14px] font-medium rounded-lg shadow-xs transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send via WhatsApp</span>
                </a>
                <button
                  onClick={onClose}
                  className="px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-[14px] font-medium rounded-lg transition-colors"
                >
                  Close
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

              {/* Name */}
              <div>
                <label htmlFor="booking-name" className="block text-[13px] font-medium text-zinc-700 mb-1">
                  Full Name *
                </label>
                <input
                  id="booking-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Gurpreet Singh"
                  className={`w-full px-3.5 py-2.5 text-[15px] bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 ${
                    errors.name
                      ? 'border-red-300 focus:ring-red-200'
                      : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-100'
                  }`}
                />
                {errors.name && <p className="text-[12px] text-red-600 mt-1">{errors.name}</p>}
              </div>

              {/* Mobile Number */}
              <div>
                <label htmlFor="booking-mobile" className="block text-[13px] font-medium text-zinc-700 mb-1">
                  Mobile Number (WhatsApp) *
                </label>
                <input
                  id="booking-mobile"
                  type="tel"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className={`w-full px-3.5 py-2.5 text-[15px] bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 ${
                    errors.mobileNumber
                      ? 'border-red-300 focus:ring-red-200'
                      : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-100'
                  }`}
                />
                {errors.mobileNumber && <p className="text-[12px] text-red-600 mt-1">{errors.mobileNumber}</p>}
              </div>

              {/* Event Type & Theme */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="booking-event-type" className="block text-[13px] font-medium text-zinc-700 mb-1">
                    Event Type *
                  </label>
                  <select
                    id="booking-event-type"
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
                  <label htmlFor="booking-theme" className="block text-[13px] font-medium text-zinc-700 mb-1">
                    Theme / Decor Name
                  </label>
                  <input
                    id="booking-theme"
                    type="text"
                    value={themeName}
                    onChange={(e) => setThemeName(e.target.value)}
                    placeholder="e.g. Royal Wedding"
                    list="theme-suggestions"
                    className="w-full px-3.5 py-2.5 text-[14px] bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-100"
                  />
                  <datalist id="theme-suggestions">
                    {availableThemes.map((t) => (
                      <option key={t.id || t.name} value={t.name} />
                    ))}
                  </datalist>
                </div>
              </div>

              {/* Event Date & Venue */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="booking-date" className="block text-[13px] font-medium text-zinc-700 mb-1">
                    Event Date *
                  </label>
                  <input
                    id="booking-date"
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className={`w-full px-3.5 py-2.5 text-[14px] bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 ${
                      errors.eventDate
                        ? 'border-red-300 focus:ring-red-200'
                        : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-100'
                    }`}
                  />
                  {errors.eventDate && <p className="text-[12px] text-red-600 mt-1">{errors.eventDate}</p>}
                </div>

                <div>
                  <label htmlFor="booking-venue" className="block text-[13px] font-medium text-zinc-700 mb-1">
                    Venue / City *
                  </label>
                  <input
                    id="booking-venue"
                    type="text"
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="e.g. Barnala Club / Home"
                    className={`w-full px-3.5 py-2.5 text-[14px] bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 ${
                      errors.venue
                        ? 'border-red-300 focus:ring-red-200'
                        : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-100'
                    }`}
                  />
                  {errors.venue && <p className="text-[12px] text-red-600 mt-1">{errors.venue}</p>}
                </div>
              </div>

              {/* Message */}
              <div>
                <label htmlFor="booking-message" className="block text-[13px] font-medium text-zinc-700 mb-1">
                  Custom Requirements / Message (Optional)
                </label>
                <textarea
                  id="booking-message"
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Any specific color preferences, cake table requirements, or timing..."
                  className="w-full px-3.5 py-2.5 text-[14px] bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-100 resize-none"
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-3 border-t border-zinc-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-[14px] font-medium text-zinc-700 hover:text-zinc-950 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-[14px] font-medium text-white bg-zinc-950 hover:bg-zinc-800 disabled:bg-zinc-400 rounded-lg shadow-xs transition-all active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Calendar className="w-4 h-4" />
                      <span>Submit Enquiry</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
