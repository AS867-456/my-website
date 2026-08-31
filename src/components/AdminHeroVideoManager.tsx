import React, { useState, useEffect, useRef } from 'react';
import {
  Video as VideoIcon,
  Upload,
  Link as LinkIcon,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Play,
  Pause,
  Volume2,
  VolumeX,
  RefreshCw,
  Eye,
  Layers,
  Film,
  Image as ImageIcon,
  Save,
} from 'lucide-react';
import { HeroSettings } from '../types';
import {
  subscribeToHeroSettings,
  saveHeroSettingsToFirestore,
} from '../lib/firebase';
import { uploadMediaToCloudinary } from '../lib/cloudinary';
import {
  DEFAULT_HERO_SETTINGS,
  HERO_IMAGE,
  PRESET_HERO_VIDEOS,
} from '../lib/constants';

interface AdminHeroVideoManagerProps {
  onNotify: (type: 'success' | 'error', message: string) => void;
}

function getYouTubeEmbedUrl(url: string): string | null {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11
    ? `https://www.youtube.com/embed/${match[2]}?autoplay=1&mute=1&loop=1&playlist=${match[2]}&controls=0&showinfo=0&rel=0`
    : null;
}

export const AdminHeroVideoManager: React.FC<AdminHeroVideoManagerProps> = ({
  onNotify,
}) => {
  const [settings, setSettings] = useState<HeroSettings>(DEFAULT_HERO_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form State
  const [mediaType, setMediaType] = useState<'video' | 'image'>('video');
  const [videoUrl, setVideoUrl] = useState('');
  const [posterUrl, setPosterUrl] = useState('');
  const [badgeCategory, setBadgeCategory] = useState('');
  const [badgeTitle, setBadgeTitle] = useState('');
  const [badgeSubtitle, setBadgeSubtitle] = useState('');

  // Upload States
  const [uploadMode, setUploadMode] = useState<'file' | 'url'>('file');
  const [customUrlInput, setCustomUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Video preview player state
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const previewVideoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const unsub = subscribeToHeroSettings((saved) => {
      setSettings(saved);
      setMediaType(saved.mediaType || 'video');
      setVideoUrl(saved.videoUrl || saved.mediaUrl || DEFAULT_HERO_SETTINGS.videoUrl || '');
      setPosterUrl(saved.posterUrl || DEFAULT_HERO_SETTINGS.posterUrl || HERO_IMAGE);
      setBadgeCategory(saved.badgeCategory || saved.badgeText || 'Barnala Premier Setup');
      setBadgeTitle(saved.badgeTitle || saved.videoTitle || 'SP Decor Premium Event Setup in Barnala');
      setBadgeSubtitle(saved.badgeSubtitle || saved.videoSubtitle || 'Styled with fresh florals & warm illumination');
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    // Check size limit (100MB for Cloudinary free tier)
    if (file.size > 100 * 1024 * 1024) {
      onNotify('error', 'Video file size must be less than 100MB');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const isVideo = file.type.startsWith('video/');
      const result = await uploadMediaToCloudinary(
        file,
        isVideo ? 'video' : 'image',
        (progress) => setUploadProgress(progress)
      );

      if (isVideo) {
        setMediaType('video');
        setVideoUrl(result.secure_url);
        // For video thumbnail in Cloudinary, replace extension with jpg if it's a Cloudinary url
        if (result.secure_url.includes('cloudinary.com')) {
          const thumbUrl = result.secure_url.replace(/\.[^/.]+$/, '.jpg');
          setPosterUrl(thumbUrl);
        }
      } else {
        setMediaType('image');
        setPosterUrl(result.secure_url);
        setVideoUrl('');
      }

      onNotify('success', `Video "${file.name}" successfully uploaded!`);
    } catch (err: any) {
      console.error('Video upload failed:', err);
      onNotify('error', err.message || 'Failed to upload video to cloud storage');
    } finally {
      setUploading(false);
      setUploadProgress(null);
    }
  };

  const handleApplyCustomUrl = () => {
    if (!customUrlInput.trim()) {
      onNotify('error', 'Please enter a valid video or image URL');
      return;
    }
    const cleanUrl = customUrlInput.trim();
    if (cleanUrl.match(/\.(mp4|webm|mov|m4v)($|\?)/i) || cleanUrl.includes('youtube.com') || cleanUrl.includes('youtu.be') || cleanUrl.includes('cloudinary.com/video')) {
      setMediaType('video');
      setVideoUrl(cleanUrl);
    } else {
      setVideoUrl(cleanUrl);
    }
    onNotify('success', 'Custom media URL applied to preview!');
    setCustomUrlInput('');
  };

  const handleSelectPreset = (preset: typeof PRESET_HERO_VIDEOS[0]) => {
    setMediaType('video');
    setVideoUrl(preset.videoUrl);
    setPosterUrl(preset.posterUrl);
    setBadgeTitle(`SP Decor ${preset.title}`);
    onNotify('success', `Selected preset: "${preset.title}"`);
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      const newSettings: Partial<HeroSettings> = {
        mediaType,
        mediaUrl: mediaType === 'video' ? videoUrl : (posterUrl || HERO_IMAGE),
        videoUrl: mediaType === 'video' ? videoUrl : '',
        posterUrl: posterUrl || HERO_IMAGE,
        badgeCategory: badgeCategory.trim() || 'Barnala Premier Setup',
        badgeTitle: badgeTitle.trim() || 'SP Decor Premium Event Setup in Barnala',
        badgeSubtitle: badgeSubtitle.trim() || 'Styled with fresh florals & warm illumination',
        badgeText: badgeCategory.trim() || 'Barnala Premier Setup',
        videoTitle: badgeTitle.trim() || 'SP Decor Premium Event Setup in Barnala',
        videoSubtitle: badgeSubtitle.trim() || 'Styled with fresh florals & warm illumination',
      };

      await saveHeroSettingsToFirestore(newSettings);
      onNotify('success', 'Homepage Hero Video & Settings updated successfully!');
    } catch (err: any) {
      console.error('Failed to save hero settings:', err);
      onNotify('error', 'Failed to save settings to Firestore');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (!window.confirm('Reset homepage video and settings to default?')) return;
    setSaving(true);
    try {
      await saveHeroSettingsToFirestore(DEFAULT_HERO_SETTINGS);
      onNotify('success', 'Restored default homepage loop video!');
    } catch (err: any) {
      onNotify('error', 'Failed to reset settings');
    } finally {
      setSaving(false);
    }
  };

  const togglePreviewPlay = () => {
    if (previewVideoRef.current) {
      if (previewVideoRef.current.paused) {
        previewVideoRef.current.play();
        setIsPlaying(true);
      } else {
        previewVideoRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  const togglePreviewMute = () => {
    if (previewVideoRef.current) {
      previewVideoRef.current.muted = !previewVideoRef.current.muted;
      setIsMuted(previewVideoRef.current.muted);
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center">
        <Loader2 className="w-8 h-8 text-zinc-900 animate-spin mx-auto mb-3" />
        <p className="text-[14px] text-zinc-500">Loading Homepage Video Settings...</p>
      </div>
    );
  }

  const currentYoutube = getYouTubeEmbedUrl(videoUrl);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Banner / Explanation */}
      <div className="p-6 bg-gradient-to-r from-zinc-900 via-zinc-950 to-black text-white rounded-2xl border border-zinc-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-[12px] font-semibold text-emerald-300">
            <Film className="w-3.5 h-3.5" />
            <span>Homepage Hero Video Manager</span>
          </div>
          <h2 className="text-[22px] sm:text-[26px] font-bold tracking-tight">
            Homepage Right-Side Loop Video (वीडियो लूप)
          </h2>
          <p className="text-[14px] text-zinc-300 max-w-2xl leading-relaxed">
            Upload your own celebration video/reel, paste a video link, or select from curated event lighting presets. The video will play continuously on a seamless loop on the homepage hero section.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleResetDefaults}
            disabled={saving}
            className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[13px] font-medium rounded-xl border border-zinc-700 transition-colors cursor-pointer"
          >
            Reset Default
          </button>
          <button
            type="button"
            onClick={handleSaveSettings}
            disabled={saving || uploading}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[14px] font-bold rounded-xl shadow-md transition-colors cursor-pointer"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>Save &amp; Apply Live</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Left Controls + Right Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controls Column */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Media Type Switcher */}
          <div className="p-5 bg-zinc-50 rounded-2xl border border-zinc-200 space-y-4">
            <label className="block text-[14px] font-bold text-zinc-950 uppercase tracking-wider">
              1. Hero Display Format
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMediaType('video')}
                className={`p-3.5 rounded-xl border flex items-center justify-center gap-2.5 text-[14px] font-bold transition-all cursor-pointer ${
                  mediaType === 'video'
                    ? 'bg-zinc-950 text-white border-zinc-950 shadow-xs'
                    : 'bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-100'
                }`}
              >
                <VideoIcon className="w-4 h-4 text-emerald-400" />
                <span>Loop Video / Reel (वीडियो)</span>
              </button>
              <button
                type="button"
                onClick={() => setMediaType('image')}
                className={`p-3.5 rounded-xl border flex items-center justify-center gap-2.5 text-[14px] font-bold transition-all cursor-pointer ${
                  mediaType === 'image'
                    ? 'bg-zinc-950 text-white border-zinc-950 shadow-xs'
                    : 'bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-100'
                }`}
              >
                <ImageIcon className="w-4 h-4 text-amber-400" />
                <span>Static Photo (फ़ोटो)</span>
              </button>
            </div>
          </div>

          {/* 2. Upload or Video URL */}
          <div className="p-5 bg-zinc-50 rounded-2xl border border-zinc-200 space-y-5">
            <div className="flex items-center justify-between">
              <label className="text-[14px] font-bold text-zinc-950 uppercase tracking-wider">
                2. Video Source / Upload
              </label>
              <div className="flex items-center gap-1 bg-zinc-200/80 p-0.5 rounded-lg text-[12px] font-semibold">
                <button
                  type="button"
                  onClick={() => setUploadMode('file')}
                  className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                    uploadMode === 'file'
                      ? 'bg-white text-zinc-950 shadow-2xs'
                      : 'text-zinc-600'
                  }`}
                >
                  Upload Video File
                </button>
                <button
                  type="button"
                  onClick={() => setUploadMode('url')}
                  className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                    uploadMode === 'url'
                      ? 'bg-white text-zinc-950 shadow-2xs'
                      : 'text-zinc-600'
                  }`}
                >
                  Paste Video URL
                </button>
              </div>
            </div>

            {uploadMode === 'file' ? (
              <div className="space-y-3">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="video/mp4,video/webm,video/quicktime,video/m4v,image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload(file);
                  }}
                  className="hidden"
                />

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleFileUpload(file);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`p-8 border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-center cursor-pointer transition-colors ${
                    isDragging
                      ? 'border-emerald-500 bg-emerald-50/50'
                      : 'border-zinc-300 hover:border-zinc-400 bg-white'
                  }`}
                >
                  {uploading ? (
                    <div className="space-y-3 w-full max-w-xs">
                      <Loader2 className="w-8 h-8 text-emerald-600 animate-spin mx-auto" />
                      <p className="text-[13px] font-semibold text-zinc-800">
                        Uploading Video to Cloud Storage... ({uploadProgress || 0}%)
                      </p>
                      <div className="w-full bg-zinc-200 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-emerald-600 h-full transition-all duration-300"
                          style={{ width: `${uploadProgress || 10}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                        <Upload className="w-6 h-6" />
                      </div>
                      <p className="text-[14px] font-semibold text-zinc-900">
                        Click to select video or drag &amp; drop here
                      </p>
                      <p className="text-[12px] text-zinc-500 mt-1">
                        Supports MP4, WebM, MOV files from camera or reels (up to 100MB)
                      </p>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <LinkIcon className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="url"
                      value={customUrlInput}
                      onChange={(e) => setCustomUrlInput(e.target.value)}
                      placeholder="https://example.com/video.mp4 or YouTube link"
                      className="w-full pl-9 pr-4 py-2.5 text-[14px] bg-white border border-zinc-300 rounded-xl focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleApplyCustomUrl}
                    className="px-4 py-2.5 bg-zinc-950 hover:bg-zinc-800 text-white text-[13px] font-semibold rounded-xl transition-colors cursor-pointer"
                  >
                    Apply URL
                  </button>
                </div>
                <p className="text-[12px] text-zinc-500">
                  You can paste direct MP4/Cloudinary video links or YouTube links.
                </p>
              </div>
            )}
          </div>

          {/* 3. Preset Loop Videos */}
          <div className="p-5 bg-zinc-50 rounded-2xl border border-zinc-200 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-[14px] font-bold text-zinc-950 uppercase tracking-wider">
                3. Curated Event Decoration Presets (1-Click)
              </label>
              <span className="text-[12px] text-zinc-500 font-medium">
                Instant HD Decor Loops
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {PRESET_HERO_VIDEOS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer group relative overflow-hidden ${
                    videoUrl === preset.videoUrl
                      ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500'
                      : 'border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50'
                  }`}
                >
                  <div className="aspect-video rounded-lg overflow-hidden mb-2 bg-zinc-100 relative">
                    <img
                      src={preset.posterUrl}
                      alt={preset.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                      <div className="w-6 h-6 rounded-full bg-white/90 text-zinc-900 flex items-center justify-center shadow-xs">
                        <Play className="w-3 h-3 fill-zinc-900 ml-0.5" />
                      </div>
                    </div>
                  </div>
                  <p className="text-[12px] font-bold text-zinc-900 line-clamp-1">
                    {preset.title}
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    {preset.category}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* 4. Text & Labels Customizer */}
          <div className="p-5 bg-zinc-50 rounded-2xl border border-zinc-200 space-y-4">
            <label className="block text-[14px] font-bold text-zinc-950 uppercase tracking-wider">
              4. Video Overlay Text &amp; Badges
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-semibold text-zinc-700 mb-1">
                  Pill / Category Badge
                </label>
                <input
                  type="text"
                  value={badgeCategory}
                  onChange={(e) => setBadgeCategory(e.target.value)}
                  placeholder="e.g. Barnala Premier Setup"
                  className="w-full px-3.5 py-2 text-[14px] bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-900"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-zinc-700 mb-1">
                  Poster Image Fallback (URL)
                </label>
                <input
                  type="text"
                  value={posterUrl}
                  onChange={(e) => setPosterUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2 text-[14px] bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-zinc-700 mb-1">
                Main Highlight Title
              </label>
              <input
                type="text"
                value={badgeTitle}
                onChange={(e) => setBadgeTitle(e.target.value)}
                placeholder="e.g. SP Decor Premium Event Setup in Barnala"
                className="w-full px-3.5 py-2 text-[14px] bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-900"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-zinc-700 mb-1">
                Subtitle Description
              </label>
              <input
                type="text"
                value={badgeSubtitle}
                onChange={(e) => setBadgeSubtitle(e.target.value)}
                placeholder="e.g. Styled with fresh florals & warm fairy light illumination"
                className="w-full px-3.5 py-2 text-[14px] bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-900"
              />
            </div>
          </div>
        </div>

        {/* Live Preview Column (Matches Homepage Exactly) */}
        <div className="lg:col-span-5 sticky top-24 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-emerald-600" />
              <h3 className="text-[15px] font-bold text-zinc-950">
                Live Homepage Hero Preview
              </h3>
            </div>
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Live Aspect 4:5
            </span>
          </div>

          {/* Homepage Card Mockup */}
          <div className="relative aspect-[4/5] rounded-3xl overflow-hidden border-2 border-zinc-900 shadow-2xl bg-zinc-950 group">
            {mediaType === 'video' ? (
              currentYoutube ? (
                <iframe
                  src={currentYoutube}
                  title="Preview Hero Video"
                  className="w-full h-full object-cover border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="relative w-full h-full">
                  <video
                    ref={previewVideoRef}
                    src={videoUrl || DEFAULT_HERO_SETTINGS.videoUrl}
                    poster={posterUrl || HERO_IMAGE}
                    autoPlay
                    loop
                    muted={isMuted}
                    playsInline
                    className="w-full h-full object-cover object-center"
                  />
                  {/* Floating Controls */}
                  <div className="absolute top-4 right-4 flex items-center gap-2 z-20">
                    <button
                      type="button"
                      onClick={togglePreviewPlay}
                      className="p-2 rounded-full bg-zinc-950/70 hover:bg-zinc-950/90 text-white backdrop-blur-md transition-all shadow-md cursor-pointer"
                      title={isPlaying ? 'Pause' : 'Play'}
                    >
                      {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={togglePreviewMute}
                      className="p-2 rounded-full bg-zinc-950/70 hover:bg-zinc-950/90 text-white backdrop-blur-md transition-all shadow-md cursor-pointer"
                      title={isMuted ? 'Unmute' : 'Mute'}
                    >
                      {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
                    </button>
                  </div>
                </div>
              )
            ) : (
              <img
                src={posterUrl || HERO_IMAGE}
                alt="Static Hero Preview"
                className="w-full h-full object-cover object-center"
              />
            )}

            {/* Dark overlay & badge representation */}
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-zinc-950/20 to-transparent pointer-events-none" />

            <div className="absolute bottom-6 left-6 right-6 text-white z-10">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider bg-white/20 backdrop-blur-md rounded-md">
                  {badgeCategory || 'Barnala Premier Setup'}
                </span>
                {mediaType === 'video' && (
                  <span className="px-2 py-1 text-[10px] font-medium tracking-wide bg-rose-600/90 backdrop-blur-md rounded-md inline-flex items-center gap-1">
                    <VideoIcon className="w-3 h-3" />
                    <span>Featured Reel</span>
                  </span>
                )}
              </div>
              <p className="text-[18px] font-bold mt-2.5 tracking-tight leading-snug">
                {badgeTitle || 'SP Decor Premium Event Setup in Barnala'}
              </p>
              <p className="text-[13px] text-zinc-300 mt-0.5 line-clamp-2">
                {badgeSubtitle || 'Styled with fresh florals & warm illumination'}
              </p>
            </div>
          </div>

          {/* Quick Apply button underneath preview */}
          <button
            type="button"
            onClick={handleSaveSettings}
            disabled={saving || uploading}
            className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[15px] font-bold rounded-xl shadow-md transition-all active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
          >
            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
            <span>Save &amp; Publish This Video to Homepage</span>
          </button>
        </div>
      </div>
    </div>
  );
};
