import React, { useState, useEffect, useRef } from 'react';
import { User } from 'firebase/auth';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Upload,
  Image as ImageIcon,
  Video as VideoIcon,
  Sparkles,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  RefreshCw,
  Layers,
  Calendar,
  Phone,
  Filter,
  DollarSign,
  ArrowUpRight,
  HelpCircle,
  LogOut,
  ShieldCheck,
  UserCheck,
  Link2,
  Wand2,
  Film,
  Play,
  Check,
  ExternalLink,
  Camera,
  Star,
  UploadCloud,
} from 'lucide-react';

import { Theme, CategoryType, BookingEnquiry, GalleryItem, GalleryCategory } from '../types';
import {
  addThemeToFirestore,
  updateThemeInFirestore,
  deleteThemeFromFirestore,
  subscribeToThemes,
  subscribeToEnquiries,
  updateEnquiryStatus,
  subscribeToGallery,
  addGalleryItemToFirestore,
  addBatchGalleryItemsToFirestore,
  updateGalleryItemInFirestore,
  deleteGalleryItemFromFirestore,
  seedInitialThemesIfEmpty,
  onAuthChange,
  logOut,
  auth,
  isAuthorizedAdminEmail,
} from '../lib/firebase';
import { uploadMediaToCloudinary } from '../lib/cloudinary';
import { CLOUDINARY_CONFIG } from '../lib/constants';
import { AdminAuthView } from '../components/AdminAuthView';
import { AIDecorGeneratorModal } from '../components/AIDecorGeneratorModal';
import { DecorMediaLibraryModal } from '../components/DecorMediaLibraryModal';
import { VideoPlayer } from '../components/VideoPlayer';
import { AdminHeroVideoManager } from '../components/AdminHeroVideoManager';

type AdminTab = 'themes' | 'gallery' | 'hero' | 'enquiries';


export const AdminPage: React.FC = () => {
  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isPasscodeAuth, setIsPasscodeAuth] = useState<boolean>(() => {
    return typeof window !== 'undefined' && sessionStorage.getItem('spdecor_admin_passcode_auth') === 'true';
  });
  const [authLoading, setAuthLoading] = useState(true);

  const [themes, setThemes] = useState<Theme[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [enquiries, setEnquiries] = useState<BookingEnquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>('themes');

  // Search & Filter (Themes)
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryType | 'All'>('All');

  // Search & Filter (Gallery)
  const [gallerySearchQuery, setGallerySearchQuery] = useState('');
  const [galleryCategoryFilter, setGalleryCategoryFilter] = useState<string>('All');

  // Modals & Editing (Themes)
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [isMediaLibraryOpen, setIsMediaLibraryOpen] = useState(false);
  const [mediaLibraryTarget, setMediaLibraryTarget] = useState<'cover' | 'gallery'>('cover');

  const [editingTheme, setEditingTheme] = useState<Theme | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Gallery Management States
  const [isGalleryUploadModalOpen, setIsGalleryUploadModalOpen] = useState(false);
  const [galleryUploadMode, setGalleryUploadMode] = useState<'file' | 'url'>('file');
  const [galleryDirectUrl, setGalleryDirectUrl] = useState('');
  const [galleryBatchCategory, setGalleryBatchCategory] = useState<GalleryCategory>('Birthday');
  const [galleryBatchTitle, setGalleryBatchTitle] = useState('');
  const [galleryBatchDescription, setGalleryBatchDescription] = useState('');
  const [galleryBatchIsFeatured, setGalleryBatchIsFeatured] = useState(false);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const [galleryUploadProgressState, setGalleryUploadProgressState] = useState<number | null>(null);
  const [galleryStatusMsg, setGalleryStatusMsg] = useState<string | null>(null);
  const [deleteGalleryConfirmId, setDeleteGalleryConfirmId] = useState<string | null>(null);
  const [editingGalleryItem, setEditingGalleryItem] = useState<GalleryItem | null>(null);
  const [replacingGalleryItemId, setReplacingGalleryItemId] = useState<string | null>(null);
  const [isDraggingGalleryBulk, setIsDraggingGalleryBulk] = useState(false);

  // File Inputs for Gallery
  const bulkGalleryInputRef = useRef<HTMLInputElement>(null);
  const singleGalleryReplaceInputRef = useRef<HTMLInputElement>(null);


  // Form fields
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CategoryType>('Birthday');
  const [price, setPrice] = useState<number>(10000);
  const [description, setDescription] = useState('');
  const [published, setPublished] = useState(true);
  const [featured, setFeatured] = useState(false);
  const [coverImage, setCoverImage] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState('');

  // Mode Switchers inside Modal for Media Input
  const [coverInputMode, setCoverInputMode] = useState<'file' | 'url'>('file');
  const [customCoverUrl, setCustomCoverUrl] = useState('');
  const [galleryInputMode, setGalleryInputMode] = useState<'file' | 'url'>('file');
  const [customGalleryUrl, setCustomGalleryUrl] = useState('');
  const [videoInputMode, setVideoInputMode] = useState<'file' | 'url'>('file');
  const [customVideoUrl, setCustomVideoUrl] = useState('');

  // Upload States
  const [coverUploadProgress, setCoverUploadProgress] = useState<number | null>(null);
  const [galleryUploadProgress, setGalleryUploadProgress] = useState<number | null>(null);
  const [videoUploadProgress, setVideoUploadProgress] = useState<number | null>(null);
  const [uploadStatusMsg, setUploadStatusMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // File Inputs
  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const quickCoverInputRef = useRef<HTMLInputElement>(null);
  const singleGalleryInputRef = useRef<HTMLInputElement>(null);

  // Quick Replace State
  const [quickReplacingTheme, setQuickReplacingTheme] = useState<Theme | null>(null);
  const [replacingGalleryIdx, setReplacingGalleryIdx] = useState<number | null>(null);
  const [isDraggingCover, setIsDraggingCover] = useState(false);
  const [isDraggingGallery, setIsDraggingGallery] = useState(false);

  // Listen to Firebase Auth state with whitelist validation
  useEffect(() => {
    let isMounted = true;
    const unsubAuth = onAuthChange(async (user) => {
      if (!isMounted) return;
      if (user) {
        // Validate if signed-in account is on authorized admin list
        const authorized = await isAuthorizedAdminEmail(user.email);
        if (authorized) {
          setCurrentUser(user);
        } else {
          // Force sign out unauthorized account
          await logOut();
          setCurrentUser(null);
          showNotification('error', `Access Denied: ${user.email} is not authorized as an SP Decor Administrator.`);
        }
      } else {
        setCurrentUser(null);
      }
      setAuthLoading(false);
    });
    return () => {
      isMounted = false;
      unsubAuth();
    };
  }, []);

  const isAuthenticated = !!currentUser || isPasscodeAuth;

  // 1. Subscribe to themes, gallery photos, and enquiries (when authenticated)
  useEffect(() => {
    if (!isAuthenticated) return;

    setLoading(true);
    const unsubThemes = subscribeToThemes((items) => {
      setThemes(items);
      setLoading(false);
    }, false); // admin gets all themes (including unpublished)

    const unsubGallery = subscribeToGallery((items) => {
      setGalleryItems(items);
    });

    const unsubEnquiries = subscribeToEnquiries((items) => {
      setEnquiries(items);
    });

    return () => {
      unsubThemes();
      unsubGallery();
      unsubEnquiries();
    };
  }, [isAuthenticated]);


  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleOpenAdd = () => {
    setEditingTheme(null);
    setName('');
    setCategory('Birthday');
    setPrice(10000);
    setDescription('');
    setPublished(true);
    setFeatured(true);
    setCoverImage('');
    setImages([]);
    setVideoUrl('');
    setCustomCoverUrl('');
    setCustomGalleryUrl('');
    setCustomVideoUrl('');
    setCoverUploadProgress(null);
    setGalleryUploadProgress(null);
    setVideoUploadProgress(null);
    setUploadStatusMsg(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEdit = (theme: Theme) => {
    setEditingTheme(theme);
    setName(theme.name);
    setCategory(theme.category);
    setPrice(theme.price);
    setDescription(theme.description);
    setPublished(theme.published);
    setFeatured(theme.featured);
    setCoverImage(theme.coverImage);
    setImages(theme.images || []);
    setVideoUrl(theme.videoUrl || '');
    setCustomCoverUrl('');
    setCustomGalleryUrl('');
    setCustomVideoUrl('');
    setCoverUploadProgress(null);
    setGalleryUploadProgress(null);
    setVideoUploadProgress(null);
    setUploadStatusMsg(null);
    setIsFormModalOpen(true);
  };

  // Apply AI Generated Theme
  const handleApplyAITheme = (generatedTheme: Partial<Theme>) => {
    if (generatedTheme.name) setName(generatedTheme.name);
    if (generatedTheme.category) setCategory(generatedTheme.category as CategoryType);
    if (generatedTheme.price) setPrice(generatedTheme.price);
    if (generatedTheme.description) setDescription(generatedTheme.description);
    if (generatedTheme.coverImage) setCoverImage(generatedTheme.coverImage);
    if (generatedTheme.images && generatedTheme.images.length > 0) {
      setImages(generatedTheme.images);
    }
    if (generatedTheme.videoUrl) setVideoUrl(generatedTheme.videoUrl);
    setIsFormModalOpen(true);
    showNotification('success', '✨ AI Theme & Curated Media applied! You can review and save.');
  };

  // Process Cover file directly (from input, dropzone, or replace)
  const handleCoverFileDirect = async (file: File) => {
    if (!file) return;
    setCoverUploadProgress(0);
    setUploadStatusMsg('Uploading new cover image...');

    try {
      const res = await uploadMediaToCloudinary(file, 'image', (p) => setCoverUploadProgress(p));
      setCoverImage(res.secure_url);
      setUploadStatusMsg('Cover image updated successfully!');
      showNotification('success', 'Cover image replaced! Click "Save Theme" to save changes.');
    } catch (err: any) {
      console.error('Cover upload failed:', err);
      setUploadStatusMsg(`Cover upload failed: ${err.message}`);
      showNotification('error', err.message || 'Upload failed');
    } finally {
      setCoverUploadProgress(null);
      if (coverInputRef.current) coverInputRef.current.value = '';
    }
  };

  // Upload Cover Image directly
  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await handleCoverFileDirect(file);
    }
  };

  // Replace a specific image at index in gallery
  const handleSingleGalleryReplace = async (index: number, file: File) => {
    if (!file) return;
    setGalleryUploadProgress(10);
    setUploadStatusMsg(`Replacing photo #${index + 1}...`);

    try {
      const res = await uploadMediaToCloudinary(file, 'image', (p) => setGalleryUploadProgress(p));
      setImages((prev) => {
        const copy = [...prev];
        copy[index] = res.secure_url;
        return copy;
      });
      setUploadStatusMsg(`Photo #${index + 1} replaced successfully!`);
      showNotification('success', `Photo #${index + 1} replaced! Click "Save Theme" to save.`);
    } catch (err: any) {
      console.error('Gallery replace failed:', err);
      showNotification('error', err.message || 'Failed to replace photo');
    } finally {
      setGalleryUploadProgress(null);
      setReplacingGalleryIdx(null);
      if (singleGalleryInputRef.current) singleGalleryInputRef.current.value = '';
    }
  };

  // Quick Cover Replace directly from Themes Table in Admin
  const handleQuickTableCoverUpload = async (theme: Theme, file: File) => {
    if (!theme.id || !file) return;
    try {
      showNotification('success', `Replacing cover for "${theme.name}"...`);
      const res = await uploadMediaToCloudinary(file, 'image');
      await updateThemeInFirestore(theme.id, {
        coverImage: res.secure_url,
        updatedAt: Date.now(),
      });
      showNotification('success', `Cover image for "${theme.name}" replaced & saved!`);
    } catch (err: any) {
      console.error('Quick cover update failed:', err);
      showNotification('error', err.message || 'Failed to update cover image');
    } finally {
      setQuickReplacingTheme(null);
      if (quickCoverInputRef.current) quickCoverInputRef.current.value = '';
    }
  };

  // Paste direct Cover URL
  const handleAddCoverUrl = () => {
    if (!customCoverUrl.trim()) return;
    setCoverImage(customCoverUrl.trim());
    setCustomCoverUrl('');
    showNotification('success', 'Cover image URL updated');
  };

  // Upload Multiple Gallery Images directly
  const handleGalleryFilesDirect = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;

    setGalleryUploadProgress(0);
    setUploadStatusMsg(`Uploading ${files.length} gallery image(s)...`);

    try {
      const newUrls: string[] = [];
      const totalFiles = files.length;

      for (let i = 0; i < totalFiles; i++) {
        const file = files[i];
        const res = await uploadMediaToCloudinary(file, 'image', (percent) => {
          const overall = Math.round(((i + percent / 100) / totalFiles) * 100);
          setGalleryUploadProgress(overall);
        });
        newUrls.push(res.secure_url);
      }

      setImages((prev) => [...prev, ...newUrls]);
      setUploadStatusMsg(`Successfully uploaded ${newUrls.length} image(s)!`);
      showNotification('success', `${newUrls.length} photo(s) added to gallery`);
    } catch (err: any) {
      console.error('Gallery upload failed:', err);
      setUploadStatusMsg(`Gallery upload failed: ${err.message}`);
      showNotification('error', err.message || 'Upload failed');
    } finally {
      setGalleryUploadProgress(null);
      if (galleryInputRef.current) galleryInputRef.current.value = '';
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      await handleGalleryFilesDirect(e.target.files);
    }
  };

  // Paste direct Gallery URLs (single or multiple separated by comma or newlines)
  const handleAddGalleryUrl = () => {
    if (!customGalleryUrl.trim()) return;
    const splitUrls = customGalleryUrl
      .split(/[\n,]+/)
      .map((u) => u.trim())
      .filter((u) => u.length > 5 && u.startsWith('http'));

    if (splitUrls.length === 0) {
      showNotification('error', 'Please enter valid HTTP/HTTPS image URL(s)');
      return;
    }

    setImages((prev) => [...prev, ...splitUrls]);
    setCustomGalleryUrl('');
    showNotification('success', `Added ${splitUrls.length} photo(s) to gallery`);
  };

  // Upload Video directly to Cloudinary
  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setVideoUploadProgress(0);
    setUploadStatusMsg('Uploading video to Cloudinary...');

    try {
      const res = await uploadMediaToCloudinary(file, 'video', (p) => setVideoUploadProgress(p));
      setVideoUrl(res.secure_url);
      setUploadStatusMsg('Video uploaded successfully!');
      showNotification('success', 'Video uploaded to Cloudinary');
    } catch (err: any) {
      console.error('Video upload failed:', err);
      setUploadStatusMsg(`Video upload failed: ${err.message}`);
      showNotification('error', err.message || 'Upload failed');
    } finally {
      setVideoUploadProgress(null);
      if (videoInputRef.current) videoInputRef.current.value = '';
    }
  };

  // Paste Video URL (YouTube, MP4, Vimeo, Cloudinary, Instagram)
  const handleAddVideoUrl = () => {
    if (!customVideoUrl.trim()) return;
    setVideoUrl(customVideoUrl.trim());
    setCustomVideoUrl('');
    showNotification('success', 'Video URL attached');
  };

  // Save / Update Theme in Firestore
  const handleSaveTheme = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showNotification('error', 'Theme name is required');
      return;
    }
    if (!coverImage) {
      showNotification('error', 'Please upload or specify a cover image');
      return;
    }

    setSaving(true);

    try {
      const payload: Omit<Theme, 'id'> = {
        name: name.trim(),
        category,
        price: Number(price) || 0,
        description: description.trim(),
        coverImage,
        images: images.filter(Boolean),
        videoUrl: videoUrl.trim() || '',
        published,
        featured,
        updatedAt: Date.now(),
      };

      if (editingTheme && editingTheme.id) {
        await updateThemeInFirestore(editingTheme.id, payload);
        showNotification('success', `Updated theme: ${name}`);
      } else {
        await addThemeToFirestore({
          ...payload,
          createdAt: Date.now(),
        });
        showNotification('success', `Created new theme: ${name}`);
      }

      setIsFormModalOpen(false);
    } catch (err: any) {
      console.error('Error saving theme:', err);
      showNotification('error', err.message || 'Failed to save theme in Firestore');
    } finally {
      setSaving(false);
    }
  };

  // Delete Theme
  const handleDeleteTheme = async (id: string) => {
    try {
      await deleteThemeFromFirestore(id);
      showNotification('success', 'Theme deleted from Firestore');
      setDeleteConfirmId(null);
    } catch (err: any) {
      console.error('Failed to delete theme:', err);
      showNotification('error', err.message || 'Failed to delete');
    }
  };

  // --- GALLERY MANAGEMENT HANDLERS ---

  // Bulk Upload files directly into Firestore Gallery
  const handleBulkGalleryFiles = async (filesToUpload: FileList | File[]) => {
    const filesArray = Array.from(filesToUpload);
    if (!filesArray.length) return;

    setGalleryUploading(true);
    setGalleryUploadProgressState(0);
    setGalleryStatusMsg(`Starting upload of ${filesArray.length} photos...`);

    const uploadedItems: { url: string; title: string; category: GalleryCategory; description?: string; featured?: boolean }[] = [];

    try {
      for (let i = 0; i < filesArray.length; i++) {
        const file = filesArray[i];
        setGalleryStatusMsg(`Uploading photo ${i + 1} of ${filesArray.length}: ${file.name}...`);
        
        let mediaUrl = '';
        try {
          const res = await uploadMediaToCloudinary(file, 'image', (prog) => {
            const overall = Math.round(((i + prog / 100) / filesArray.length) * 100);
            setGalleryUploadProgressState(overall);
          });
          mediaUrl = res.secure_url;
        } catch (cloudErr) {
          console.warn('Cloudinary upload fallback to data URL:', cloudErr);
          mediaUrl = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(file);
          });
        }


        if (mediaUrl) {
          // Generate a clean title from file name if none provided
          const cleanName = file.name
            .replace(/\.[^/.]+$/, '')
            .replace(/[-_]/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase());

          uploadedItems.push({
            url: mediaUrl,
            title: galleryBatchTitle ? `${galleryBatchTitle} (${i + 1})` : `${galleryBatchCategory} Setup - ${cleanName}`,
            category: galleryBatchCategory,
            description: galleryBatchDescription || '',
            featured: galleryBatchIsFeatured,
          });
        }
      }

      if (uploadedItems.length > 0) {
        setGalleryStatusMsg('Saving photos to Gallery database...');
        await addBatchGalleryItemsToFirestore(uploadedItems);
        showNotification('success', `Successfully uploaded ${uploadedItems.length} photos to public Gallery!`);
        setIsGalleryUploadModalOpen(false);
        setGalleryBatchTitle('');
        setGalleryBatchDescription('');
        setGalleryBatchIsFeatured(false);
      }
    } catch (err: any) {
      console.error('Gallery bulk upload failed:', err);
      showNotification('error', err.message || 'Gallery upload failed');
    } finally {
      setGalleryUploading(false);
      setGalleryUploadProgressState(null);
      setGalleryStatusMsg(null);
      if (bulkGalleryInputRef.current) bulkGalleryInputRef.current.value = '';
    }
  };

  // Add gallery item via direct URL
  const handleAddGalleryDirectUrl = async () => {
    if (!galleryDirectUrl.trim()) {
      showNotification('error', 'Please enter a valid photo image URL');
      return;
    }

    setGalleryUploading(true);
    try {
      await addGalleryItemToFirestore({
        url: galleryDirectUrl.trim(),
        title: galleryBatchTitle.trim() || `${galleryBatchCategory} Decoration Setup`,
        category: galleryBatchCategory,
        description: galleryBatchDescription.trim(),
        featured: galleryBatchIsFeatured,
      });

      showNotification('success', 'Photo added to Gallery successfully!');
      setIsGalleryUploadModalOpen(false);
      setGalleryDirectUrl('');
      setGalleryBatchTitle('');
      setGalleryBatchDescription('');
      setGalleryBatchIsFeatured(false);
    } catch (err: any) {
      console.error('Failed to add gallery URL:', err);
      showNotification('error', err.message || 'Failed to add photo');
    } finally {
      setGalleryUploading(false);
    }
  };

  // Replace a single gallery item photo
  const handleReplaceGalleryPhoto = async (itemId: string, file: File) => {
    setGalleryUploading(true);
    showNotification('success', `Replacing photo with ${file.name}...`);
    try {
      let mediaUrl = '';
      try {
        const res = await uploadMediaToCloudinary(file, 'image');
        mediaUrl = res.secure_url;
      } catch (cloudErr) {

        mediaUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
      }

      if (mediaUrl) {
        await updateGalleryItemInFirestore(itemId, { url: mediaUrl });
        showNotification('success', 'Gallery photo updated successfully!');
      }
    } catch (err: any) {
      console.error('Failed to replace photo:', err);
      showNotification('error', err.message || 'Failed to replace photo');
    } finally {
      setGalleryUploading(false);
      setReplacingGalleryItemId(null);
      if (singleGalleryReplaceInputRef.current) singleGalleryReplaceInputRef.current.value = '';
    }
  };

  // Toggle Featured state on Gallery Photo
  const handleToggleGalleryFeatured = async (item: GalleryItem) => {
    if (!item.id) return;
    try {
      await updateGalleryItemInFirestore(item.id, { featured: !item.featured });
      showNotification(
        'success',
        !item.featured ? 'Photo marked as Featured (shown at top)' : 'Photo unfeatured'
      );
    } catch (err: any) {
      showNotification('error', 'Failed to update featured status');
    }
  };

  // Delete a Gallery Photo
  const handleDeleteGalleryItem = async (id: string) => {
    try {
      await deleteGalleryItemFromFirestore(id);
      showNotification('success', 'Photo removed from Gallery');
      setDeleteGalleryConfirmId(null);
    } catch (err: any) {
      console.error('Failed to delete gallery item:', err);
      showNotification('error', err.message || 'Failed to delete photo');
    }
  };

  // Update details of a Gallery Photo
  const handleUpdateGalleryItemDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGalleryItem || !editingGalleryItem.id) return;

    try {
      await updateGalleryItemInFirestore(editingGalleryItem.id, {
        title: editingGalleryItem.title,
        category: editingGalleryItem.category,
        description: editingGalleryItem.description || '',
        featured: editingGalleryItem.featured || false,
      });
      showNotification('success', 'Gallery photo details updated!');
      setEditingGalleryItem(null);
    } catch (err: any) {
      console.error('Failed to update gallery item:', err);
      showNotification('error', err.message || 'Failed to update details');
    }
  };


  // Seed sample themes if database is empty
  const handleSeedCatalog = async () => {
    setLoading(true);
    try {
      const added = await seedInitialThemesIfEmpty();
      if (added) {
        showNotification('success', 'Initial SP Decor catalog seeded successfully!');
      } else {
        showNotification('success', 'Themes already present in Firestore.');
      }
    } catch (err: any) {
      showNotification('error', 'Failed to seed catalog');
    } finally {
      setLoading(false);
    }
  };

  // Sign out handler
  const handleSignOut = async () => {
    try {
      await logOut();
      sessionStorage.removeItem('spdecor_admin_passcode_auth');
      sessionStorage.removeItem('spdecor_admin_email');
      setIsPasscodeAuth(false);
      setCurrentUser(null);
      showNotification('success', 'Successfully logged out of Admin Portal');
    } catch (err: any) {
      console.error('Sign out error:', err);
      showNotification('error', 'Failed to sign out');
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-8 h-8 text-zinc-900 animate-spin" />
        <p className="text-[14px] text-zinc-500 font-medium">Verifying Administrator Access...</p>
      </div>
    );
  }

  // Not authenticated? Render the admin sign in / login view
  if (!isAuthenticated) {
    return (
      <AdminAuthView
        onAuthenticated={(email) => {
          setIsPasscodeAuth(true);
          showNotification('success', `Welcome back${email ? `, ${email}` : ''}!`);
        }}
      />
    );
  }

  const filteredThemes = themes.filter((theme) => {
    const matchesCategory = selectedCategory === 'All' || theme.category === selectedCategory;
    const matchesSearch =
      theme.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      theme.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Toast Notification */}
      {notification && (
        <div
          className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg border text-[13px] font-medium animate-in slide-in-from-top-2 ${
            notification.type === 'success'
              ? 'bg-zinc-950 text-white border-zinc-800'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Admin Dashboard Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 border-b border-zinc-200/80 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[12px] font-semibold text-zinc-500 uppercase tracking-widest block">
              Management Portal
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <ShieldCheck className="w-3 h-3" /> Authenticated
            </span>
          </div>
          <h1 className="text-[28px] sm:text-[34px] font-bold text-zinc-950 tracking-tight">
            SP Decor Admin Dashboard
          </h1>
          <p className="text-[14px] text-zinc-500 mt-1">
            Manage Decor Themes, Direct Media Uploads (Images &amp; Videos), AI Generator &amp; Customer Leads
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* User Profile / Identity badge */}
          <div className="flex items-center gap-2.5 px-3 py-1.5 bg-zinc-100/90 border border-zinc-200 rounded-xl">
            {currentUser?.photoURL ? (
              <img
                src={currentUser.photoURL}
                alt="Admin"
                className="w-7 h-7 rounded-full object-cover border border-white"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-zinc-900 text-white flex items-center justify-center text-[12px] font-bold">
                {(currentUser?.email || (typeof window !== 'undefined' ? sessionStorage.getItem('spdecor_admin_email') : null) || 'A')[0].toUpperCase()}
              </div>
            )}
            <div className="text-left leading-tight pr-1">
              <p className="text-[12px] font-semibold text-zinc-950 truncate max-w-[150px] sm:max-w-[200px]">
                {currentUser?.displayName || currentUser?.email || (typeof window !== 'undefined' ? sessionStorage.getItem('spdecor_admin_email') : null) || 'Master Passcode Admin'}
              </p>
              <p className="text-[10px] text-zinc-500">
                {currentUser?.email ? 'Google / Firebase Auth' : 'Verified Admin Session'}
              </p>
            </div>
            <button
              onClick={handleSignOut}
              title="Sign Out"
              className="p-1.5 text-zinc-500 hover:text-red-600 hover:bg-white rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          {/* Upload Gallery Photos Button */}
          <button
            onClick={() => {
              setActiveTab('gallery');
              setIsGalleryUploadModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[13px] font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Camera className="w-4 h-4 text-white" />
            <span>Upload Gallery</span>
          </button>

          {/* Hero Video Manager Button */}
          <button
            onClick={() => setActiveTab('hero')}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-[13px] font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <VideoIcon className="w-4 h-4 text-white" />
            <span>Hero Video</span>
          </button>

          {/* AI Theme Generator Button */}
          <button
            onClick={() => setIsAIModalOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-amber-500 hover:bg-amber-600 text-zinc-950 text-[13px] font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-zinc-950" />
            <span>AI Theme Generator</span>
          </button>

          {/* Stock Media Library Button */}
          <button
            onClick={() => {
              setMediaLibraryTarget('cover');
              setIsMediaLibraryOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-[13px] font-medium border border-zinc-300 rounded-xl transition-colors cursor-pointer"
          >
            <ImageIcon className="w-4 h-4 text-zinc-600" />
            <span>Stock Media</span>
          </button>

          {/* Add New Theme Button */}
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-zinc-950 hover:bg-zinc-800 text-white text-[14px] font-medium rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Theme</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-4 border-b border-zinc-200 text-[14px] font-medium overflow-x-auto">
        <button
          onClick={() => setActiveTab('themes')}
          className={`pb-3 relative transition-colors cursor-pointer shrink-0 ${
            activeTab === 'themes'
              ? 'text-zinc-950 font-semibold border-b-2 border-zinc-950'
              : 'text-zinc-500 hover:text-zinc-950'
          }`}
        >
          <span>Themes Catalog</span>
          <span className="ml-2 px-2 py-0.5 text-[12px] bg-zinc-100 rounded-full text-zinc-700">
            {themes.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('hero')}
          className={`pb-3 relative transition-colors cursor-pointer shrink-0 ${
            activeTab === 'hero'
              ? 'text-rose-700 font-semibold border-b-2 border-rose-600'
              : 'text-zinc-500 hover:text-zinc-950'
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <VideoIcon className="w-3.5 h-3.5 text-rose-500" />
            <span>Hero Video / Banner (होमपेज वीडियो)</span>
          </span>
          <span className="ml-2 px-2 py-0.5 text-[11px] bg-rose-100 text-rose-800 font-bold rounded-full border border-rose-200">
            Loop
          </span>
        </button>

        <button
          onClick={() => setActiveTab('gallery')}
          className={`pb-3 relative transition-colors cursor-pointer shrink-0 ${
            activeTab === 'gallery'
              ? 'text-emerald-700 font-semibold border-b-2 border-emerald-600'
              : 'text-zinc-500 hover:text-zinc-950'
          }`}
        >
          <span>Gallery Photos (गैलरी फ़ोटो)</span>
          <span className="ml-2 px-2 py-0.5 text-[12px] bg-emerald-100 text-emerald-800 font-bold rounded-full border border-emerald-200">
            {galleryItems.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('enquiries')}
          className={`pb-3 relative transition-colors cursor-pointer shrink-0 ${
            activeTab === 'enquiries'
              ? 'text-zinc-950 font-semibold border-b-2 border-zinc-950'
              : 'text-zinc-500 hover:text-zinc-950'
          }`}
        >
          <span>Customer Enquiries</span>
          <span className="ml-2 px-2 py-0.5 text-[12px] bg-zinc-100 rounded-full text-zinc-700">
            {enquiries.length}
          </span>
        </button>
      </div>


      {/* TAB 1: THEMES CATALOG */}
      {activeTab === 'themes' && (
        <div className="space-y-6">
          {/* Controls bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-zinc-50 p-4 rounded-xl border border-zinc-200/80">
            {/* Search */}
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search themes by name or keyword..."
                className="w-full pl-9 pr-4 py-2 text-[14px] bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
              />
            </div>

            {/* Category Filter & Seed */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-zinc-300 text-[13px]">
                {(['All', 'Birthday', 'Wedding', 'Surprise', 'Party'] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-zinc-950 text-white font-medium'
                        : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <button
                onClick={handleSeedCatalog}
                title="Restore initial SP Decor presets if catalog is empty"
                className="p-2 bg-white hover:bg-zinc-100 text-zinc-700 border border-zinc-300 rounded-lg transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Themes Table / Grid */}
          {loading ? (
            <div className="py-16 text-center space-y-3">
              <Loader2 className="w-6 h-6 animate-spin mx-auto text-zinc-400" />
              <p className="text-zinc-500 text-[14px]">Loading themes from Firestore...</p>
            </div>
          ) : filteredThemes.length > 0 ? (
            <div className="bg-white rounded-xl border border-zinc-200/80 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[14px]">
                  <thead className="bg-zinc-50 border-b border-zinc-200/80 text-[12px] font-semibold text-zinc-600 uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Cover Image</th>
                      <th className="py-3 px-4">Theme Name</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Price (INR)</th>
                      <th className="py-3 px-4">Media Count</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {filteredThemes.map((theme) => (
                      <tr key={theme.id} className="hover:bg-zinc-50/70 transition-colors">
                        <td className="py-3 px-4">
                          <div className="group relative w-16 h-14 rounded-lg overflow-hidden border border-zinc-200 bg-zinc-100 shadow-2xs">
                            {theme.coverImage ? (
                              <img
                                src={theme.coverImage}
                                alt={theme.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-zinc-400">
                                <ImageIcon className="w-4 h-4" />
                              </div>
                            )}
                            {/* Quick Replace Cover Overlay */}
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setQuickReplacingTheme(theme);
                                  quickCoverInputRef.current?.click();
                                }}
                                className="px-1.5 py-1 text-[10px] font-bold bg-white text-zinc-950 rounded hover:bg-amber-400 cursor-pointer shadow-xs whitespace-nowrap"
                                title="Change Cover Photo directly"
                              >
                                Replace Photo
                              </button>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-zinc-950 block">{theme.name}</span>
                          <span className="text-[12px] text-zinc-500 line-clamp-1 max-w-xs">
                            {theme.description}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-zinc-100 text-zinc-800">
                            {theme.category}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-semibold text-zinc-950">
                          ₹{theme.price.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-[12px] text-zinc-500">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1">
                              <ImageIcon className="w-3.5 h-3.5 text-zinc-400" />
                              {(theme.images?.length || 0) + 1}
                            </span>
                            {theme.videoUrl && (
                              <span className="inline-flex items-center gap-1 text-amber-600 font-medium">
                                <VideoIcon className="w-3.5 h-3.5" />
                                Video
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ${
                              theme.published
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-zinc-100 text-zinc-600'
                            }`}
                          >
                            {theme.published ? 'Published' : 'Draft'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          <button
                            onClick={() => handleOpenEdit(theme)}
                            className="p-1.5 text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 rounded-lg transition-colors cursor-pointer"
                            title="Edit Theme"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(theme.id || null)}
                            className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete Theme"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="py-16 text-center bg-zinc-50 rounded-xl border border-zinc-200 space-y-3">
              <p className="text-zinc-600">No themes found matching your filters.</p>
              <button
                onClick={handleSeedCatalog}
                className="px-4 py-2 bg-zinc-950 text-white text-[13px] font-medium rounded-lg"
              >
                Seed Initial SP Decor Themes
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: HERO BANNER & VIDEO MANAGER (होमपेज वीडियो) */}
      {activeTab === 'hero' && (
        <AdminHeroVideoManager onNotify={showNotification} />
      )}

      {/* TAB 3: GALLERY PHOTOS (गैलरी मैनेजर) */}
      {activeTab === 'gallery' && (
        <div className="space-y-6">
          {/* Controls bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-zinc-50 p-4 rounded-xl border border-zinc-200/80">
            {/* Search */}
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={gallerySearchQuery}
                onChange={(e) => setGallerySearchQuery(e.target.value)}
                placeholder="Search gallery photos by title or keyword..."
                className="w-full pl-9 pr-4 py-2 text-[14px] bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
              />
            </div>

            {/* Category Filter & Upload Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-zinc-500" />
                <select
                  value={galleryCategoryFilter}
                  onChange={(e) => setGalleryCategoryFilter(e.target.value)}
                  className="px-3 py-2 text-[13px] bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-900"
                >
                  <option value="All">All Categories</option>
                  <option value="Birthday">Birthday</option>
                  <option value="Wedding">Wedding</option>
                  <option value="Baby Shower">Baby Shower</option>
                  <option value="Haldi & Mehndi">Haldi &amp; Mehndi</option>
                  <option value="Surprise">Surprise</option>
                  <option value="Engagement">Engagement</option>
                  <option value="Party">Party</option>
                  <option value="Stage & Lighting">Stage &amp; Lighting</option>
                  <option value="General">General</option>
                </select>
              </div>

              {/* Direct Multi-file upload trigger */}
              <input
                type="file"
                ref={bulkGalleryInputRef}
                multiple
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files && handleBulkGalleryFiles(e.target.files)}
              />

              {/* Single replace file input */}
              <input
                type="file"
                ref={singleGalleryReplaceInputRef}
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0] && replacingGalleryItemId) {
                    handleReplaceGalleryPhoto(replacingGalleryItemId, e.target.files[0]);
                  }
                }}
              />

              <button
                type="button"
                onClick={() => bulkGalleryInputRef.current?.click()}
                disabled={galleryUploading}
                className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-[13px] font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
              >
                <UploadCloud className="w-4 h-4" />
                <span>+ Pick Photos from Device</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setGalleryUploadMode('file');
                  setIsGalleryUploadModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-zinc-950 hover:bg-zinc-800 text-white text-[13px] font-medium rounded-lg shadow-xs transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Upload Modal</span>
              </button>
            </div>
          </div>

          {/* Drag & Drop Quick Upload Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingGalleryBulk(true);
            }}
            onDragLeave={() => setIsDraggingGalleryBulk(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDraggingGalleryBulk(false);
              if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                handleBulkGalleryFiles(e.dataTransfer.files);
              }
            }}
            onClick={() => bulkGalleryInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center transition-all cursor-pointer ${
              isDraggingGalleryBulk
                ? 'border-emerald-500 bg-emerald-50 scale-[1.01]'
                : 'border-zinc-300 bg-zinc-50/70 hover:bg-zinc-100/80 hover:border-zinc-400'
            }`}
          >
            {galleryUploading ? (
              <div className="space-y-3 max-w-md mx-auto py-2">
                <Loader2 className="w-8 h-8 text-emerald-600 animate-spin mx-auto" />
                <p className="text-[14px] font-semibold text-zinc-900">
                  {galleryStatusMsg || 'Uploading decoration photos...'}
                </p>
                {galleryUploadProgressState !== null && (
                  <div className="w-full bg-zinc-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-emerald-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${galleryUploadProgressState}%` }}
                    />
                  </div>
                )}
                <p className="text-[12px] text-zinc-500">
                  Please wait while photos are optimized and added to Firestore.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-2xs">
                  <Camera className="w-6 h-6" />
                </div>
                <h3 className="text-[15px] font-bold text-zinc-900">
                  Drag &amp; Drop Decoration Photos Here, or Click to Browse
                </h3>
                <p className="text-[13px] text-zinc-500 max-w-lg mx-auto">
                  Upload multiple birthday, wedding, anniversary, and surprise event photos at once. They will appear immediately on the public Gallery page and Homepage!
                </p>
                <div className="pt-2 flex items-center justify-center gap-4 text-[12px] text-zinc-400 font-medium">
                  <span>✓ Supports JPG, PNG, WEBP</span>
                  <span>✓ Batch Multi-select</span>
                  <span>✓ High-Res Cloudinary Sync</span>
                </div>
              </div>
            )}
          </div>

          {/* Gallery Items Grid */}
          {(() => {
            const filtered = galleryItems.filter((item) => {
              const matchesSearch =
                !gallerySearchQuery ||
                (item.title && item.title.toLowerCase().includes(gallerySearchQuery.toLowerCase())) ||
                (item.description && item.description.toLowerCase().includes(gallerySearchQuery.toLowerCase())) ||
                item.category.toLowerCase().includes(gallerySearchQuery.toLowerCase());

              const matchesCategory =
                galleryCategoryFilter === 'All' ||
                item.category.toLowerCase() === galleryCategoryFilter.toLowerCase();

              return matchesSearch && matchesCategory;
            });

            if (filtered.length === 0) {
              return (
                <div className="py-16 text-center bg-zinc-50 rounded-2xl border border-zinc-200 space-y-3">
                  <Camera className="w-10 h-10 text-zinc-400 mx-auto" />
                  <h4 className="text-[16px] font-bold text-zinc-800">
                    {galleryItems.length === 0
                      ? 'No Gallery Photos Uploaded Yet'
                      : 'No Photos Matching Filters'}
                  </h4>
                  <p className="text-[13px] text-zinc-500 max-w-md mx-auto">
                    {galleryItems.length === 0
                      ? 'Upload your client decoration photos above to show them in the website gallery showcase.'
                      : 'Try resetting your search or category filter to see all uploaded photos.'}
                  </p>
                  <button
                    onClick={() => bulkGalleryInputRef.current?.click()}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-[13px] font-medium rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    + Upload First Photos
                  </button>
                </div>
              );
            }

            return (
              <div className="space-y-3">
                <div className="flex items-center justify-between px-1 text-[13px] text-zinc-600">
                  <span>
                    Showing <strong>{filtered.length}</strong> of {galleryItems.length} uploaded gallery photos
                  </span>
                  <span className="text-[12px] text-zinc-400">
                    Tip: Star photo to show in Homepage Top Showcase
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {filtered.map((item) => (
                    <div
                      key={item.id}
                      className="group relative bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col"
                    >
                      {/* Image Preview */}
                      <div className="relative aspect-[4/3] bg-zinc-100 overflow-hidden">
                        <img
                          src={item.url}
                          alt={item.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />

                        {/* Featured Star Badge */}
                        <button
                          type="button"
                          onClick={() => handleToggleGalleryFeatured(item)}
                          title={item.featured ? 'Unfeature photo' : 'Mark as Featured on Homepage'}
                          className={`absolute top-2 left-2 p-1.5 rounded-lg backdrop-blur-xs transition-colors cursor-pointer shadow-2xs ${
                            item.featured
                              ? 'bg-amber-400 text-zinc-950 font-bold'
                              : 'bg-zinc-950/60 text-white hover:bg-zinc-950'
                          }`}
                        >
                          <Star
                            className={`w-3.5 h-3.5 ${item.featured ? 'fill-zinc-950 text-zinc-950' : 'text-white'}`}
                          />
                        </button>

                        {/* Quick Replace Trigger */}
                        <button
                          type="button"
                          onClick={() => {
                            if (item.id) {
                              setReplacingGalleryItemId(item.id);
                              singleGalleryReplaceInputRef.current?.click();
                            }
                          }}
                          title="Replace this photo with a new image"
                          className="absolute top-2 right-2 p-1.5 rounded-lg bg-zinc-950/70 hover:bg-zinc-950 text-white backdrop-blur-xs transition-colors cursor-pointer shadow-2xs"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>

                        {/* Category Tag */}
                        <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-zinc-950/80 backdrop-blur-xs text-[10px] font-bold uppercase tracking-wider text-amber-300">
                          {item.category}
                        </div>
                      </div>

                      {/* Card Content & Action Buttons */}
                      <div className="p-3 flex-1 flex flex-col justify-between space-y-2">
                        <div>
                          <p className="text-[13px] font-semibold text-zinc-950 line-clamp-1 leading-snug" title={item.title}>
                            {item.title}
                          </p>
                          {item.description && (
                            <p className="text-[11px] text-zinc-500 line-clamp-1 mt-0.5" title={item.description}>
                              {item.description}
                            </p>
                          )}
                          <p className="text-[10px] text-zinc-400 mt-1">
                            {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Active'}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-zinc-100 text-[12px]">
                          <button
                            type="button"
                            onClick={() => setEditingGalleryItem(item)}
                            className="inline-flex items-center gap-1 text-zinc-600 hover:text-zinc-950 font-medium cursor-pointer"
                          >
                            <Edit2 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => item.id && setDeleteGalleryConfirmId(item.id)}
                            className="inline-flex items-center gap-1 text-red-500 hover:text-red-700 font-medium cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* TAB 3: ENQUIRIES */}
      {activeTab === 'enquiries' && (

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-bold text-zinc-950">
              Customer Leads ({enquiries.length})
            </h2>
            <span className="text-[13px] text-zinc-500">
              Direct enquiries submitted through website
            </span>
          </div>

          {enquiries.length > 0 ? (
            <div className="bg-white rounded-xl border border-zinc-200/80 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[14px]">
                  <thead className="bg-zinc-50 border-b border-zinc-200/80 text-[12px] font-semibold text-zinc-600 uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Date Submitted</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Mobile (WhatsApp)</th>
                      <th className="py-3 px-4">Event &amp; Theme</th>
                      <th className="py-3 px-4">Event Date &amp; Venue</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Contact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {enquiries.map((item) => (
                      <tr key={item.id} className="hover:bg-zinc-50/70">
                        <td className="py-3 px-4 text-[13px] text-zinc-500">
                          {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="py-3 px-4 font-semibold text-zinc-950">{item.name}</td>
                        <td className="py-3 px-4 text-zinc-700">
                          <a
                            href={`tel:${item.mobileNumber}`}
                            className="hover:underline flex items-center gap-1"
                          >
                            <Phone className="w-3 h-3 text-zinc-400" />
                            <span>{item.mobileNumber}</span>
                          </a>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-medium text-zinc-900 block">{item.eventType}</span>
                          <span className="text-[12px] text-zinc-500">{item.themeName || 'Custom'}</span>
                        </td>
                        <td className="py-3 px-4 text-[13px]">
                          <span className="font-medium text-zinc-900 block">{item.eventDate}</span>
                          <span className="text-zinc-500">{item.venue}</span>
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={item.status || 'new'}
                            onChange={(e) =>
                              item.id &&
                              updateEnquiryStatus(item.id, e.target.value as BookingEnquiry['status'])
                            }
                            className="text-[12px] font-medium px-2 py-1 bg-zinc-100 rounded-md border border-zinc-200"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <a
                            href={`https://wa.me/91${item.mobileNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
                              `Hello ${item.name}, thank you for contacting SP Decor Barnala regarding your ${item.eventType} decoration.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[12px] font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-md transition-colors"
                          >
                            <span>WhatsApp</span>
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="py-16 text-center bg-zinc-50 rounded-xl border border-zinc-200">
              <p className="text-zinc-500">No booking enquiries received yet.</p>
            </div>
          )}
        </div>
      )}

      {/* MODAL: ADD / EDIT THEME WITH CLOUDINARY, URL & AI MEDIA CONTROLS */}
      {isFormModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/75 backdrop-blur-xs animate-in fade-in"
        >
          <div className="relative w-full max-w-3xl bg-white rounded-2xl border border-zinc-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
            {/* Header */}
            <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">
              <div>
                <h2 className="text-[18px] font-bold text-zinc-950">
                  {editingTheme ? `Edit Theme: ${editingTheme.name}` : 'Add New Theme'}
                </h2>
                <p className="text-[12px] text-zinc-500">
                  Direct Image &amp; Video Uploads (Cloudinary, Web URLs, YouTube embeds &amp; AI Generator)
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAIModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-400 hover:bg-amber-500 text-zinc-950 text-[12px] font-bold rounded-lg shadow-2xs cursor-pointer transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Auto-Fill</span>
                </button>
                <button
                  onClick={() => setIsFormModalOpen(false)}
                  className="p-1.5 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Form Content */}
            <form onSubmit={handleSaveTheme} className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* Theme Name & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-medium text-zinc-700 mb-1">
                    Theme Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Royal Rajwada Palace Mandap"
                    className="w-full px-3.5 py-2 text-[14px] bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-900"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-zinc-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as CategoryType)}
                    className="w-full px-3.5 py-2 text-[14px] bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-900"
                  >
                    <option value="Birthday">Birthday</option>
                    <option value="Wedding">Wedding</option>
                    <option value="Surprise">Surprise</option>
                    <option value="Party">Party</option>
                  </select>
                </div>
              </div>

              {/* Price & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                <div>
                  <label className="block text-[13px] font-medium text-zinc-700 mb-1">
                    Price (INR ₹) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full px-3.5 py-2 text-[14px] bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-900"
                  />
                </div>

                <div className="pt-5 flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="theme-published"
                    checked={published}
                    onChange={(e) => setPublished(e.target.checked)}
                    className="w-4 h-4 rounded text-zinc-900 focus:ring-zinc-900"
                  />
                  <label htmlFor="theme-published" className="text-[13px] font-medium text-zinc-800">
                    Published (Visible on site)
                  </label>
                </div>

                <div className="pt-5 flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="theme-featured"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="w-4 h-4 rounded text-zinc-900 focus:ring-zinc-900"
                  />
                  <label htmlFor="theme-featured" className="text-[13px] font-medium text-zinc-800">
                    Featured Collection
                  </label>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[13px] font-medium text-zinc-700 mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the floral canopy, balloon arches, backdrops, and lighting setups..."
                  className="w-full px-3.5 py-2 text-[14px] bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-900"
                />
              </div>

              {/* MEDIA SECTION: IMAGES & VIDEOS */}
              <div className="p-5 bg-zinc-50 rounded-2xl border border-zinc-200 space-y-6">
                <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-zinc-950" />
                    <h3 className="text-[15px] font-bold text-zinc-950 uppercase tracking-wider">
                      Media Gallery &amp; Video Tour
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMediaLibraryTarget('cover');
                      setIsMediaLibraryOpen(true);
                    }}
                    className="text-[12px] font-semibold text-amber-700 hover:text-amber-800 flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Browse Stock Library</span>
                  </button>
                </div>

                {/* 1. COVER IMAGE (Primary Display) */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <label className="text-[13px] font-bold text-zinc-900">
                        1. Cover Image (Primary Display) *
                      </label>
                      <span className="text-[11px] text-zinc-500 font-normal">
                        (Main banner shown on cards and home page)
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-medium bg-zinc-200/80 p-0.5 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setCoverInputMode('file')}
                        className={`px-2.5 py-0.5 rounded-md cursor-pointer ${
                          coverInputMode === 'file'
                            ? 'bg-white text-zinc-950 font-semibold shadow-2xs'
                            : 'text-zinc-600'
                        }`}
                      >
                        Upload / Replace File
                      </button>
                      <button
                        type="button"
                        onClick={() => setCoverInputMode('url')}
                        className={`px-2.5 py-0.5 rounded-md cursor-pointer ${
                          coverInputMode === 'url'
                            ? 'bg-white text-zinc-950 font-semibold shadow-2xs'
                            : 'text-zinc-600'
                        }`}
                      >
                        Paste URL
                      </button>
                    </div>
                  </div>

                  {/* Drag and drop / file upload & preview area for Cover */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingCover(true);
                    }}
                    onDragLeave={() => setIsDraggingCover(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingCover(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) handleCoverFileDirect(file);
                    }}
                    className={`relative rounded-2xl border-2 transition-all p-4 ${
                      isDraggingCover
                        ? 'border-amber-500 bg-amber-50/50'
                        : coverImage
                        ? 'border-zinc-200 bg-white'
                        : 'border-dashed border-zinc-300 bg-white hover:border-zinc-400'
                    }`}
                  >
                    <input
                      type="file"
                      ref={coverInputRef}
                      accept="image/*"
                      onChange={handleCoverUpload}
                      className="hidden"
                      id="cover-file-input"
                    />

                    {coverImage ? (
                      <div className="flex flex-col sm:flex-row items-center gap-4">
                        <div className="relative w-32 h-24 sm:w-40 sm:h-28 rounded-xl overflow-hidden border border-zinc-200 shrink-0 shadow-xs group">
                          <img
                            src={coverImage}
                            alt="Cover preview"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <label
                              htmlFor="cover-file-input"
                              className="px-2 py-1 text-[11px] font-bold bg-white text-zinc-950 rounded-lg cursor-pointer hover:bg-amber-300 shadow-sm"
                            >
                              Change Photo
                            </label>
                          </div>
                        </div>

                        <div className="flex-1 space-y-2 text-center sm:text-left">
                          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
                              ✓ Active Cover Image
                            </span>
                            <span className="text-[11px] text-zinc-500">
                              Drag a new image here to replace instantly
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                            <label
                              htmlFor="cover-file-input"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-950 hover:bg-zinc-800 text-white text-[12px] font-medium rounded-lg cursor-pointer shadow-xs"
                            >
                              <Upload className="w-3.5 h-3.5" />
                              <span>Replace from Device</span>
                            </label>

                            <button
                              type="button"
                              onClick={() => {
                                setMediaLibraryTarget('cover');
                                setIsMediaLibraryOpen(true);
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-[12px] font-medium rounded-lg cursor-pointer"
                            >
                              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                              <span>Choose Stock Image</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setCoverImage('')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-red-600 hover:bg-red-50 text-[12px] font-medium rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="py-6 text-center space-y-3">
                        <div className="w-12 h-12 mx-auto rounded-full bg-zinc-100 flex items-center justify-center text-zinc-500">
                          <ImageIcon className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-[14px] font-semibold text-zinc-900">
                            Drag &amp; drop your cover photo here, or browse
                          </p>
                          <p className="text-[12px] text-zinc-500">Supports PNG, JPG, WebP (up to 25MB)</p>
                        </div>
                        <div className="flex items-center justify-center gap-2 pt-1">
                          <label
                            htmlFor="cover-file-input"
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-zinc-950 hover:bg-zinc-800 text-white text-[13px] font-medium rounded-xl cursor-pointer shadow-xs"
                          >
                            <Upload className="w-4 h-4" />
                            <span>Select Photo from Device</span>
                          </label>

                          <button
                            type="button"
                            onClick={() => {
                              setMediaLibraryTarget('cover');
                              setIsMediaLibraryOpen(true);
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-[13px] font-medium rounded-xl cursor-pointer"
                          >
                            <Sparkles className="w-4 h-4 text-amber-600" />
                            <span>Pick Stock Photo</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {coverUploadProgress !== null && (
                      <div className="mt-3 p-2 bg-amber-50 rounded-lg flex items-center gap-2 text-[12px] text-amber-800 font-medium">
                        <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
                        <span>Uploading &amp; compressing cover... {coverUploadProgress}%</span>
                      </div>
                    )}
                  </div>

                  {coverInputMode === 'url' && (
                    <div className="flex gap-2 pt-1">
                      <input
                        type="url"
                        value={customCoverUrl}
                        onChange={(e) => setCustomCoverUrl(e.target.value)}
                        placeholder="Paste image URL (https://... or Cloudinary link)"
                        className="flex-1 px-3.5 py-2 text-[13px] bg-white border border-zinc-300 rounded-xl focus:outline-none focus:border-zinc-900"
                      />
                      <button
                        type="button"
                        onClick={handleAddCoverUrl}
                        className="px-4 py-2 bg-zinc-950 hover:bg-zinc-800 text-white text-[13px] font-medium rounded-xl cursor-pointer"
                      >
                        Set as Cover
                      </button>
                    </div>
                  )}
                </div>

                {/* 2. GALLERY IMAGES (Multiple) */}
                <div className="space-y-3 pt-4 border-t border-zinc-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-[13px] font-bold text-zinc-900">
                        2. Gallery Images ({images.length} Photos)
                      </label>
                      <p className="text-[11px] text-zinc-500">
                        Hover any photo below to <b>Replace</b>, <b>Set as Cover</b>, or <b>Delete</b>
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-medium bg-zinc-200/80 p-0.5 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setGalleryInputMode('file')}
                        className={`px-2.5 py-0.5 rounded-md cursor-pointer ${
                          galleryInputMode === 'file'
                            ? 'bg-white text-zinc-950 font-semibold shadow-2xs'
                            : 'text-zinc-600'
                        }`}
                      >
                        Upload Files
                      </button>
                      <button
                        type="button"
                        onClick={() => setGalleryInputMode('url')}
                        className={`px-2.5 py-0.5 rounded-md cursor-pointer ${
                          galleryInputMode === 'url'
                            ? 'bg-white text-zinc-950 font-semibold shadow-2xs'
                            : 'text-zinc-600'
                        }`}
                      >
                        Paste URLs
                      </button>
                    </div>
                  </div>

                  {/* Upload bar for gallery */}
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="file"
                      ref={galleryInputRef}
                      accept="image/*"
                      multiple
                      onChange={handleGalleryUpload}
                      className="hidden"
                      id="gallery-file-input"
                    />
                    <label
                      htmlFor="gallery-file-input"
                      className="inline-flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-zinc-100 border border-zinc-300 rounded-xl text-[13px] font-medium text-zinc-800 cursor-pointer shadow-2xs"
                    >
                      <Upload className="w-4 h-4 text-zinc-600" />
                      <span>+ Upload Photos from Device</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => {
                        setMediaLibraryTarget('gallery');
                        setIsMediaLibraryOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-zinc-100 border border-zinc-300 rounded-xl text-[13px] font-medium text-zinc-700 cursor-pointer shadow-2xs"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      <span>+ Add from Stock Library</span>
                    </button>

                    {galleryUploadProgress !== null && (
                      <div className="flex items-center gap-2 text-[12px] text-zinc-600">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Uploading gallery... {galleryUploadProgress}%</span>
                      </div>
                    )}
                  </div>

                  {galleryInputMode === 'url' && (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={customGalleryUrl}
                        onChange={(e) => setCustomGalleryUrl(e.target.value)}
                        placeholder="Paste image URL (or multiple URLs separated by commas)"
                        className="flex-1 px-3.5 py-2 text-[13px] bg-white border border-zinc-300 rounded-xl focus:outline-none focus:border-zinc-900"
                      />
                      <button
                        type="button"
                        onClick={handleAddGalleryUrl}
                        className="px-4 py-2 bg-zinc-950 hover:bg-zinc-800 text-white text-[13px] font-medium rounded-xl cursor-pointer"
                      >
                        + Add Image
                      </button>
                    </div>
                  )}

                  {/* Gallery Thumbnails Grid with direct per-item replacement */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingGallery(true);
                    }}
                    onDragLeave={() => setIsDraggingGallery(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingGallery(false);
                      if (e.dataTransfer.files?.length) {
                        handleGalleryFilesDirect(e.dataTransfer.files);
                      }
                    }}
                    className={`p-3 rounded-2xl border transition-all ${
                      isDraggingGallery
                        ? 'border-amber-500 bg-amber-50/50'
                        : 'border-zinc-200/80 bg-zinc-100/50'
                    }`}
                  >
                    {images.length > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                        {images.map((imgUrl, idx) => (
                          <div
                            key={idx}
                            className="group relative aspect-4/3 rounded-xl overflow-hidden border border-zinc-200 bg-white shadow-2xs"
                          >
                            <img
                              src={imgUrl}
                              alt={`Gallery photo ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />

                            <span className="absolute top-1 left-1 px-1.5 py-0.5 text-[10px] font-bold bg-black/60 text-white rounded">
                              #{idx + 1}
                            </span>

                            {/* Hover Overlay with Action Buttons */}
                            <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] text-zinc-300 font-medium">
                                  Photo #{idx + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                                  className="bg-red-600 text-white p-1 rounded-md hover:bg-red-700 cursor-pointer shadow-xs"
                                  title="Delete this photo"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div className="space-y-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReplacingGalleryIdx(idx);
                                    singleGalleryInputRef.current?.click();
                                  }}
                                  className="w-full text-[11px] font-bold bg-white text-zinc-950 py-1 rounded-md cursor-pointer hover:bg-amber-300 transition-colors shadow-xs"
                                  title="Replace this photo with a new one"
                                >
                                  🔄 Replace Photo
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setCoverImage(imgUrl);
                                    showNotification('success', 'Set as primary cover image!');
                                  }}
                                  className="w-full text-[10px] font-medium bg-zinc-800 text-zinc-200 py-0.5 rounded-md cursor-pointer hover:bg-zinc-700"
                                  title="Make this photo the theme cover"
                                >
                                  ⭐ Set as Cover
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}

                        {/* Add More Tile */}
                        <label
                          htmlFor="gallery-file-input"
                          className="aspect-4/3 rounded-xl border-2 border-dashed border-zinc-300 hover:border-zinc-900 bg-white hover:bg-zinc-50 flex flex-col items-center justify-center text-zinc-500 hover:text-zinc-950 cursor-pointer transition-colors p-2 text-center"
                        >
                          <Plus className="w-5 h-5 mb-1" />
                          <span className="text-[11px] font-semibold">+ Add Photos</span>
                          <span className="text-[9px] text-zinc-400">or drop here</span>
                        </label>
                      </div>
                    ) : (
                      <div className="py-8 text-center space-y-2">
                        <ImageIcon className="w-8 h-8 mx-auto text-zinc-400" />
                        <p className="text-[13px] font-medium text-zinc-700">No gallery photos yet</p>
                        <p className="text-[11px] text-zinc-500">
                          Upload multiple angles, close-ups, or lighting setups
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* 3. VIDEO TOUR (YouTube, MP4, Cloudinary, Instagram) */}
                <div className="space-y-3 pt-4 border-t border-zinc-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-[13px] font-bold text-zinc-900">
                        3. Video Tour (Optional)
                      </label>
                      <p className="text-[11px] text-zinc-500">
                        Supports YouTube links, YouTube Shorts, MP4 files &amp; Cloudinary video URLs
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-medium bg-zinc-200/80 p-0.5 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setVideoInputMode('file')}
                        className={`px-2.5 py-0.5 rounded-md cursor-pointer ${
                          videoInputMode === 'file'
                            ? 'bg-white text-zinc-950 font-semibold shadow-2xs'
                            : 'text-zinc-600'
                        }`}
                      >
                        Upload MP4
                      </button>
                      <button
                        type="button"
                        onClick={() => setVideoInputMode('url')}
                        className={`px-2.5 py-0.5 rounded-md cursor-pointer ${
                          videoInputMode === 'url'
                            ? 'bg-white text-zinc-950 font-semibold shadow-2xs'
                            : 'text-zinc-600'
                        }`}
                      >
                        Paste YouTube/URL
                      </button>
                    </div>
                  </div>

                  {videoInputMode === 'file' ? (
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        type="file"
                        ref={videoInputRef}
                        accept="video/*"
                        onChange={handleVideoUpload}
                        className="hidden"
                        id="video-file-input"
                      />
                      <label
                        htmlFor="video-file-input"
                        className="inline-flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-zinc-100 border border-zinc-300 rounded-xl text-[13px] font-medium text-zinc-800 cursor-pointer shadow-2xs"
                      >
                        <VideoIcon className="w-4 h-4 text-zinc-600" />
                        <span>{videoUrl ? 'Replace Video File' : 'Upload Video to Cloudinary (MP4/WebM)'}</span>
                      </label>

                      {videoUploadProgress !== null && (
                        <div className="flex items-center gap-2 text-[12px] text-zinc-600">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Uploading video... {videoUploadProgress}%</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={customVideoUrl}
                        onChange={(e) => setCustomVideoUrl(e.target.value)}
                        placeholder="Paste YouTube watch URL, Shorts link, or MP4 link (https://...)"
                        className="flex-1 px-3.5 py-2 text-[13px] bg-white border border-zinc-300 rounded-xl focus:outline-none focus:border-zinc-900"
                      />
                      <button
                        type="button"
                        onClick={handleAddVideoUrl}
                        className="px-4 py-2 bg-zinc-950 hover:bg-zinc-800 text-white text-[13px] font-medium rounded-xl cursor-pointer"
                      >
                        Attach Video
                      </button>
                    </div>
                  )}

                  {/* Video Live Preview inside Modal */}
                  {videoUrl && (
                    <div className="p-3 bg-white rounded-xl border border-zinc-200 space-y-2">
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="font-semibold text-zinc-800 flex items-center gap-1.5">
                          <Film className="w-3.5 h-3.5 text-amber-600" />
                          Video Player Preview:
                        </span>
                        <button
                          type="button"
                          onClick={() => setVideoUrl('')}
                          className="text-red-600 hover:text-red-800 text-[11px] font-semibold cursor-pointer"
                        >
                          Remove Video
                        </button>
                      </div>

                      <div className="max-w-md">
                        <VideoPlayer url={videoUrl} title="Admin Preview Video" />
                      </div>
                    </div>
                  )}
                </div>

                {uploadStatusMsg && (
                  <p className="text-[12px] text-zinc-600 font-medium pt-1">
                    Status: {uploadStatusMsg}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-zinc-200 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsAIModalOpen(true)}
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-amber-700 hover:text-amber-800"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Enhance with AI</span>
                </button>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsFormModalOpen(false)}
                    className="px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-[14px] font-medium rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-zinc-950 hover:bg-zinc-800 disabled:bg-zinc-400 text-white text-[14px] font-medium rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving to Firestore...</span>
                      </>
                    ) : (
                      <span>{editingTheme ? 'Update Theme' : 'Create Theme'}</span>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI DECOR GENERATOR MODAL */}
      <AIDecorGeneratorModal
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
        onApplyTheme={handleApplyAITheme}
      />

      {/* STOCK DECOR MEDIA LIBRARY MODAL */}
      <DecorMediaLibraryModal
        isOpen={isMediaLibraryOpen}
        onClose={() => setIsMediaLibraryOpen(false)}
        onSelectImage={(imageUrl, target) => {
          if (target === 'cover') {
            setCoverImage(imageUrl);
            showNotification('success', 'Cover photo selected from Stock Library');
          } else {
            setImages((prev) => [...prev, imageUrl]);
            showNotification('success', 'Added photo to Gallery from Stock Library');
          }
        }}
      />

      {/* DELETE CONFIRMATION DIALOG (THEMES) */}
      {deleteConfirmId && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/70 backdrop-blur-xs"
        >
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full border border-zinc-200 shadow-xl space-y-4">
            <h3 className="text-[18px] font-bold text-zinc-950">Confirm Deletion</h3>
            <p className="text-[14px] text-zinc-600 leading-relaxed">
              Are you sure you want to delete this theme from Firestore? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-[13px] font-medium rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteTheme(deleteConfirmId)}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-[13px] font-medium rounded-lg cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: UPLOAD GALLERY PHOTOS (BATCH / URL) */}
      {isGalleryUploadModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/75 backdrop-blur-xs animate-in fade-in"
        >
          <div className="relative w-full max-w-xl bg-white rounded-2xl border border-zinc-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">
              <div>
                <h3 className="text-[18px] font-bold text-zinc-950 flex items-center gap-2">
                  <Camera className="w-5 h-5 text-emerald-600" />
                  <span>Upload Photos to Gallery (गैलरी)</span>
                </h3>
                <p className="text-[12px] text-zinc-500">
                  Upload multiple photos from your device or paste direct links
                </p>
              </div>
              <button
                onClick={() => !galleryUploading && setIsGalleryUploadModalOpen(false)}
                disabled={galleryUploading}
                className="p-1.5 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-5">
              {/* Mode Selector */}
              <div className="flex bg-zinc-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setGalleryUploadMode('file')}
                  className={`flex-1 py-2 text-[13px] font-semibold rounded-lg transition-all cursor-pointer ${
                    galleryUploadMode === 'file'
                      ? 'bg-white text-zinc-950 shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  📁 Upload Device Photos (Multi-select)
                </button>
                <button
                  type="button"
                  onClick={() => setGalleryUploadMode('url')}
                  className={`flex-1 py-2 text-[13px] font-semibold rounded-lg transition-all cursor-pointer ${
                    galleryUploadMode === 'url'
                      ? 'bg-white text-zinc-950 shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  🔗 Image URL / Cloudinary
                </button>
              </div>

              {/* Category & Title */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-medium text-zinc-700 mb-1">
                    Event Category *
                  </label>
                  <select
                    value={galleryBatchCategory}
                    onChange={(e) => setGalleryBatchCategory(e.target.value as GalleryCategory)}
                    className="w-full px-3.5 py-2 text-[14px] bg-white border border-zinc-300 rounded-xl focus:outline-none focus:border-zinc-900"
                  >
                    <option value="Birthday">Birthday</option>
                    <option value="Wedding">Wedding</option>
                    <option value="Baby Shower">Baby Shower</option>
                    <option value="Haldi & Mehndi">Haldi &amp; Mehndi</option>
                    <option value="Surprise">Surprise</option>
                    <option value="Engagement">Engagement</option>
                    <option value="Party">Party</option>
                    <option value="Stage & Lighting">Stage &amp; Lighting</option>
                    <option value="General">General</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-zinc-700 mb-1">
                    Title / Caption (Optional)
                  </label>
                  <input
                    type="text"
                    value={galleryBatchTitle}
                    onChange={(e) => setGalleryBatchTitle(e.target.value)}
                    placeholder="e.g. Royal Palace Stage Setup"
                    className="w-full px-3.5 py-2 text-[14px] bg-white border border-zinc-300 rounded-xl focus:outline-none focus:border-zinc-900"
                  />
                </div>
              </div>

              {/* Description & Featured */}
              <div>
                <label className="block text-[13px] font-medium text-zinc-700 mb-1">
                  Short Description / Note (Optional)
                </label>
                <input
                  type="text"
                  value={galleryBatchDescription}
                  onChange={(e) => setGalleryBatchDescription(e.target.value)}
                  placeholder="e.g. Setup completed at Barnala Club for 200 guests"
                  className="w-full px-3.5 py-2 text-[14px] bg-white border border-zinc-300 rounded-xl focus:outline-none focus:border-zinc-900"
                />
              </div>

              <div className="flex items-center gap-2 p-3 bg-amber-50 rounded-xl border border-amber-200/70">
                <input
                  type="checkbox"
                  id="gallery-batch-featured"
                  checked={galleryBatchIsFeatured}
                  onChange={(e) => setGalleryBatchIsFeatured(e.target.checked)}
                  className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500"
                />
                <label htmlFor="gallery-batch-featured" className="text-[13px] font-medium text-amber-950 cursor-pointer">
                  ⭐ Mark as <strong>Featured</strong> (Highlight at top of Homepage Gallery preview)
                </label>
              </div>

              {/* File Mode Area */}
              {galleryUploadMode === 'file' ? (
                <div className="space-y-3">
                  <label className="block text-[13px] font-medium text-zinc-700">
                    Select Photos from Your Phone or Computer:
                  </label>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    disabled={galleryUploading}
                    onChange={(e) => e.target.files && handleBulkGalleryFiles(e.target.files)}
                    className="block w-full text-[13px] text-zinc-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-[13px] file:font-semibold file:bg-emerald-600 file:text-white hover:file:bg-emerald-700 cursor-pointer border border-zinc-200 p-2 rounded-xl bg-zinc-50"
                  />
                  <p className="text-[12px] text-zinc-400">
                    You can select 1, 5, 10, or 20 pictures simultaneously. All photos will be uploaded and added to the Gallery.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <label className="block text-[13px] font-medium text-zinc-700">
                    Paste Direct Image Link:
                  </label>
                  <input
                    type="url"
                    value={galleryDirectUrl}
                    onChange={(e) => setGalleryDirectUrl(e.target.value)}
                    placeholder="https://res.cloudinary.com/... or https://images.unsplash.com/..."
                    className="w-full px-3.5 py-2 text-[14px] bg-white border border-zinc-300 rounded-xl focus:outline-none focus:border-zinc-900"
                  />
                  <button
                    type="button"
                    onClick={handleAddGalleryDirectUrl}
                    disabled={galleryUploading || !galleryDirectUrl.trim()}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-[14px] font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    Add Photo to Gallery
                  </button>
                </div>
              )}

              {/* Upload Progress Bar */}
              {galleryUploading && (
                <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 space-y-2">
                  <div className="flex items-center gap-2 text-[13px] font-semibold text-emerald-900">
                    <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                    <span>{galleryStatusMsg || 'Uploading photos...'}</span>
                  </div>
                  {galleryUploadProgressState !== null && (
                    <div className="w-full bg-emerald-200 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-emerald-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${galleryUploadProgressState}%` }}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT SINGLE GALLERY ITEM DETAILS */}
      {editingGalleryItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/75 backdrop-blur-xs animate-in fade-in"
        >
          <div className="relative w-full max-w-md bg-white rounded-2xl border border-zinc-200 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">
              <h3 className="text-[17px] font-bold text-zinc-950">Edit Gallery Photo Info</h3>
              <button
                onClick={() => setEditingGalleryItem(null)}
                className="p-1.5 text-zinc-400 hover:text-zinc-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateGalleryItemDetails} className="p-6 space-y-4">
              <div className="w-full aspect-[16/9] rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200">
                <img
                  src={editingGalleryItem.url}
                  alt={editingGalleryItem.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-zinc-700 mb-1">
                  Title / Caption *
                </label>
                <input
                  type="text"
                  required
                  value={editingGalleryItem.title}
                  onChange={(e) =>
                    setEditingGalleryItem({ ...editingGalleryItem, title: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-[14px] bg-white border border-zinc-300 rounded-xl focus:outline-none focus:border-zinc-900"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-zinc-700 mb-1">
                  Category *
                </label>
                <select
                  value={editingGalleryItem.category}
                  onChange={(e) =>
                    setEditingGalleryItem({
                      ...editingGalleryItem,
                      category: e.target.value as GalleryCategory,
                    })
                  }
                  className="w-full px-3.5 py-2 text-[14px] bg-white border border-zinc-300 rounded-xl focus:outline-none focus:border-zinc-900"
                >
                  <option value="Birthday">Birthday</option>
                  <option value="Wedding">Wedding</option>
                  <option value="Baby Shower">Baby Shower</option>
                  <option value="Haldi & Mehndi">Haldi &amp; Mehndi</option>
                  <option value="Surprise">Surprise</option>
                  <option value="Engagement">Engagement</option>
                  <option value="Party">Party</option>
                  <option value="Stage & Lighting">Stage &amp; Lighting</option>
                  <option value="General">General</option>
                </select>
              </div>

              <div>
                <label className="block text-[13px] font-medium text-zinc-700 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={editingGalleryItem.description || ''}
                  onChange={(e) =>
                    setEditingGalleryItem({ ...editingGalleryItem, description: e.target.value })
                  }
                  placeholder="e.g. Completed with pastel balloons"
                  className="w-full px-3.5 py-2 text-[14px] bg-white border border-zinc-300 rounded-xl focus:outline-none focus:border-zinc-900"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="edit-item-featured"
                  checked={editingGalleryItem.featured || false}
                  onChange={(e) =>
                    setEditingGalleryItem({ ...editingGalleryItem, featured: e.target.checked })
                  }
                  className="w-4 h-4 rounded text-zinc-900 focus:ring-zinc-900"
                />
                <label htmlFor="edit-item-featured" className="text-[13px] font-medium text-zinc-800 cursor-pointer">
                  Featured on Homepage Gallery
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setEditingGalleryItem(null)}
                  className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-[13px] font-medium rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-zinc-950 hover:bg-zinc-800 text-white text-[13px] font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: DELETE GALLERY ITEM CONFIRMATION */}
      {deleteGalleryConfirmId && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/70 backdrop-blur-xs animate-in fade-in"
        >
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full border border-zinc-200 shadow-xl space-y-4">
            <h3 className="text-[18px] font-bold text-zinc-950">Remove Gallery Photo</h3>
            <p className="text-[14px] text-zinc-600 leading-relaxed">
              Are you sure you want to delete this photo from the website gallery? This action is immediate.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setDeleteGalleryConfirmId(null)}
                className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-[13px] font-medium rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteGalleryItem(deleteGalleryConfirmId)}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-[13px] font-medium rounded-lg cursor-pointer"
              >
                Delete Photo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* HIDDEN INPUT FOR QUICK COVER REPLACE FROM THEMES TABLE */}
      <input
        type="file"
        ref={quickCoverInputRef}
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file && quickReplacingTheme) {
            handleQuickTableCoverUpload(quickReplacingTheme, file);
          }
        }}
      />

      {/* HIDDEN INPUT FOR SINGLE GALLERY ITEM REPLACE */}
      <input
        type="file"
        ref={singleGalleryInputRef}
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file && replacingGalleryIdx !== null) {
            handleSingleGalleryReplace(replacingGalleryIdx, file);
          }
        }}
      />
    </div>
  );
};
