import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // 1. Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: Date.now() });
  });

  // 2. AI Decor Theme Generator using Gemini API
  app.post('/api/generate-theme-ai', async (req, res) => {
    try {
      const { prompt, category } = req.body;

      if (!prompt || typeof prompt !== 'string') {
        res.status(400).json({ error: 'Prompt is required' });
        return;
      }

      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        // High quality fallback presets if API key is not configured in secrets
        const fallbackTheme = getSmartFallbackTheme(prompt, category);
        res.json({
          success: true,
          theme: fallbackTheme,
          source: 'curated_catalog',
        });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemInstruction = `
You are an expert Indian event decorator and creative planner for "SP Decor" based in Barnala, Punjab.
Your goal is to generate a comprehensive, realistic decoration package theme for events like Weddings, Birthdays, Anniversaries, Haldi/Mehendi, Baby Showers, Surprise Parties, or Corporate events.

Return ONLY a valid JSON object strictly matching this schema:
{
  "name": "Catchy, elegant theme name (e.g. Royal Rajwada Golden Mandap, Pastel Floral Dream 1st Birthday, Boho Chic Haldi Setup)",
  "category": "One of: Birthday, Wedding, Surprise, Party",
  "price": estimated reasonable price in Indian Rupees as a number (e.g. 12000, 25000, 45000, 80000),
  "description": "2-3 rich sentences detailing the canopy fabric, organic flower types (marigold/roses/orchids), balloon arches, neon signs, LED fairy lights, wooden props, and entrance welcome board included in the setup.",
  "inclusions": ["List of 4-6 specific items included like 'Grand floral arch', 'Custom LED Neon sign', 'Stage carpet & 2 royal sofa chairs', 'Ambient warm spot lighting', 'Welcome easel board with couple/baby name'"],
  "coverImage": "A high quality Unsplash or CDN event decoration image URL suitable for this theme",
  "images": ["Array of 3-5 high-resolution decor photo URLs showing close-ups, stage backdrop, entrance arch, and table centerpieces"],
  "videoUrl": "Optional sample video URL (e.g. https://www.youtube.com/watch?v=dQw4w9WgXcQ or direct mp4/Cloudinary link)"
}
`;

      const promptText = `
User Request: "${prompt}"
Preferred Category (if any): "${category || 'Any'}"

Generate a luxury, commercially viable event decoration package for SP Decor Barnala with curated high-definition decor photography URLs.
Return strictly valid JSON only without markdown formatting.
`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemInstruction}\n\n${promptText}` }],
          },
        ],
        config: {
          responseMimeType: 'application/json',
          temperature: 0.7,
        },
      });

      const responseText = response.text || '{}';
      const parsed = JSON.parse(responseText);

      // Ensure curated valid image URLs
      if (!parsed.coverImage || !parsed.coverImage.startsWith('http')) {
        const fallbacks = getThemeImagesByCategory(parsed.category || category || 'Wedding');
        parsed.coverImage = fallbacks[0];
        parsed.images = fallbacks.slice(1);
      }

      res.json({
        success: true,
        theme: parsed,
        source: 'gemini_ai',
      });
    } catch (err: any) {
      console.error('Gemini AI generation error:', err);
      // Return smart fallback so the user always gets a stunning theme
      const fallback = getSmartFallbackTheme(req.body.prompt || 'Royal Wedding', req.body.category);
      res.json({
        success: true,
        theme: fallback,
        source: 'fallback',
        errorNotice: err.message,
      });
    }
  });

  // 3. Vite middleware for development & static files in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

// Curated high quality event decoration photos
function getThemeImagesByCategory(category: string): string[] {
  const cat = (category || '').toLowerCase();
  if (cat.includes('birth') || cat.includes('baby') || cat.includes('kid')) {
    return [
      'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1464349153735-7db50ed83c84?auto=format&fit=crop&w=1200&q=80',
    ];
  } else if (cat.includes('surprise') || cat.includes('anniversary') || cat.includes('romantic')) {
    return [
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1478147427282-58a87a120781?auto=format&fit=crop&w=1200&q=80',
    ];
  } else if (cat.includes('party') || cat.includes('cocktail') || cat.includes('dj')) {
    return [
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1200&q=80',
    ];
  } else {
    // Wedding / Haldi / Royal
    return [
      'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1200&q=80',
    ];
  }
}

function getSmartFallbackTheme(prompt: string, category?: string) {
  const p = prompt.toLowerCase();
  if (p.includes('haldi') || p.includes('mehendi')) {
    return {
      name: 'Sun-Kissed Yellow Marigold Haldi Decor',
      category: 'Wedding',
      price: 18000,
      description:
        'Vibrant traditional Punjabi Haldi celebration stage featuring natural yellow & orange marigold floral draping, brass urlis with flower petals, traditional Punjabi phulkari umbrellas, wooden stools, and dhol prop accents.',
      inclusions: [
        'Pure marigold flower curtains & backdrop',
        'Large brass urli with rose & marigold petals',
        'Phulkari cushions and wooden diwan seating',
        'Warm ambient lighting & yellow focus spotlights',
        'Customized Haldi Mubarak welcome easel board',
      ],
      coverImage: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=80',
      images: [
        'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1200&q=80',
      ],
      videoUrl: '',
    };
  }

  if (p.includes('birth') || p.includes('kid') || p.includes('baby')) {
    return {
      name: 'Pastel Dream Carousel Birthday Wonderland',
      category: 'Birthday',
      price: 15000,
      description:
        'Magical organic balloon arch featuring double-stuffed pastel pink, lilac, and chrome gold balloons, custom circular arch backdrop, 3D character cutouts, acrylic plinths, and warm LED neon birthday sign.',
      inclusions: [
        'Multi-tiered organic balloon garland (200+ balloons)',
        'Personalized round wooden backdrop with name decal',
        'Set of 3 cylinder cake pedestal plinths',
        'Custom warm white LED Neon sign',
        'Floor balloon clouds with warm fairy lights',
      ],
      coverImage: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=80',
      images: [
        'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1464349153735-7db50ed83c84?auto=format&fit=crop&w=1200&q=80',
      ],
      videoUrl: '',
    };
  }

  return {
    name: 'Royal Palace Grand Wedding Stage',
    category: 'Wedding',
    price: 45000,
    description:
      'Luxurious palace-themed wedding stage with intricate gold jali panels, cascade of imported white lilies and red Dutch roses, crystal chandeliers, royal maharaja sofa, and ambient warm golden architectural lighting.',
    inclusions: [
      '24ft Grand Palace stage backdrop with gold jali frames',
      'Fresh floral cascading arrangements (Dutch roses & orchids)',
      '3 Crystal pendant chandeliers with dimmer controls',
      'King & Queen Maharaja sofa setup with side pedestals',
      'Grand red carpet walkway with 6 floral pillars',
    ],
    coverImage: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1200&q=80',
    ],
    videoUrl: '',
  };
}

startServer();
