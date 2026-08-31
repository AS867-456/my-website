import React, { useState } from 'react';
import {
  Sparkles,
  X,
  Loader2,
  Check,
  AlertCircle,
  Wand2,
  DollarSign,
  Image as ImageIcon,
  HelpCircle,
  ArrowRight,
} from 'lucide-react';
import { CategoryType, Theme } from '../types';

interface AIDecorGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyTheme: (generatedTheme: Partial<Theme>) => void;
}

const POPULAR_PROMPTS = [
  'Royal Rajwada Wedding Mandap with Red Roses & Crystal Chandeliers',
  'Yellow Marigold Haldi Ceremony Backdrop with Brass Urlis',
  'Pastel Pink & Chrome Gold 1st Birthday Carousel Balloon Arch',
  'Luxury Romantic Rooftop Anniversary Candlelight Cabana',
  'Neon Glow DJ Cocktail Party Setup with Disco Accents',
  'Ring Ceremony Stage with Floral Circular Arch & Fairy Lights',
  'Baby Shower Pastel Blue & Ivory Balloon Garland with Teddy Props',
];

export const AIDecorGeneratorModal: React.FC<AIDecorGeneratorModalProps> = ({
  isOpen,
  onClose,
  onApplyTheme,
}) => {
  const [prompt, setPrompt] = useState('');
  const [category, setCategory] = useState<CategoryType>('Wedding');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<any | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async (customPrompt?: string) => {
    const textToUse = (customPrompt || prompt).trim();
    if (!textToUse) {
      setErrorMsg('Please enter a theme idea or click one of the suggested presets.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setResult(null);

    try {
      const response = await fetch('/api/generate-theme-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: textToUse, category }),
      });

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const data = await response.json();
      if (data && data.theme) {
        setResult(data.theme);
      } else {
        throw new Error('Could not parse AI response');
      }
    } catch (err: any) {
      console.error('AI Generation error:', err);
      setErrorMsg(err.message || 'Failed to generate theme. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (!result) return;
    onApplyTheme({
      name: result.name || 'AI Generated Theme',
      category: result.category || category || 'Wedding',
      price: Number(result.price) || 20000,
      description: result.description || '',
      coverImage: result.coverImage || '',
      images: result.images || [],
      videoUrl: result.videoUrl || '',
      published: true,
      featured: false,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/75 backdrop-blur-xs animate-in fade-in"
    >
      <div className="relative w-full max-w-2xl bg-white rounded-2xl border border-zinc-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between bg-zinc-950 text-white">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-400/20 border border-amber-400/40 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <h2 className="text-[17px] font-bold tracking-tight">AI Decor Theme & Media Generator</h2>
              <p className="text-[12px] text-zinc-400">
                Powered by Gemini AI • Instantly crafts names, descriptions, pricing & curated photos
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Quick Idea Chips */}
          <div>
            <label className="block text-[12px] font-semibold text-zinc-600 uppercase tracking-wider mb-2">
              Popular Event Decor Ideas (Click to Try):
            </label>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_PROMPTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setPrompt(p);
                    handleGenerate(p);
                  }}
                  className="px-2.5 py-1 text-[11px] font-medium bg-zinc-100 hover:bg-amber-50 hover:text-amber-900 hover:border-amber-300 border border-zinc-200 rounded-lg transition-colors text-left cursor-pointer"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Prompt Input Form */}
          <div className="space-y-3 pt-2 border-t border-zinc-100">
            <div>
              <label className="block text-[13px] font-medium text-zinc-800 mb-1">
                Describe the theme or customer requirement:
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleGenerate();
                  }}
                  placeholder="e.g. Lavender & White floral ring ceremony stage with LED name board"
                  className="flex-1 px-3.5 py-2.5 text-[14px] bg-white border border-zinc-300 rounded-xl focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
                />
                <button
                  type="button"
                  onClick={() => handleGenerate()}
                  disabled={loading || !prompt.trim()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-zinc-950 hover:bg-zinc-800 text-white text-[13px] font-medium rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                  ) : (
                    <Wand2 className="w-4 h-4 text-amber-400" />
                  )}
                  <span>{loading ? 'Generating...' : 'Generate'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-[13px] flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Generated Result Preview */}
          {result && (
            <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl space-y-4 animate-in fade-in">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-zinc-950 text-white uppercase tracking-wider">
                    {result.category || 'Theme'}
                  </span>
                  <h3 className="text-[18px] font-bold text-zinc-950 mt-1">{result.name}</h3>
                  <p className="text-[16px] font-bold text-emerald-700 mt-0.5">
                    ₹{Number(result.price || 0).toLocaleString('en-IN')}
                  </p>
                </div>

                {result.coverImage && (
                  <div className="w-24 h-24 rounded-lg overflow-hidden border border-zinc-300 shrink-0">
                    <img
                      src={result.coverImage}
                      alt="Cover preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div>
                <p className="text-[13px] text-zinc-700 leading-relaxed">{result.description}</p>
              </div>

              {/* Gallery Photos Curated by AI */}
              {result.images && result.images.length > 0 && (
                <div>
                  <label className="block text-[12px] font-semibold text-zinc-600 uppercase tracking-wider mb-2">
                    Curated Gallery Images ({result.images.length}):
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {result.images.map((imgUrl: string, idx: number) => (
                      <div
                        key={idx}
                        className="aspect-[4/3] rounded-lg overflow-hidden border border-zinc-200 bg-zinc-100"
                      >
                        <img
                          src={imgUrl}
                          alt={`Preview ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Inclusions */}
              {result.inclusions && result.inclusions.length > 0 && (
                <div className="pt-2 border-t border-zinc-200/60">
                  <p className="text-[12px] font-semibold text-zinc-700 mb-1">Inclusions:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[12px] text-zinc-600">
                    {result.inclusions.map((inc: string, i: number) => (
                      <div key={i} className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{inc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-zinc-200 bg-zinc-50 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-[13px] font-medium text-zinc-600 hover:text-zinc-950 cursor-pointer"
          >
            Cancel
          </button>

          {result && (
            <button
              type="button"
              onClick={handleApply}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-zinc-950 hover:bg-zinc-800 text-white text-[13px] font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4 text-emerald-400" />
              <span>Apply &amp; Fill Theme Form</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
