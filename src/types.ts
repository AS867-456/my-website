export type CategoryType = 'Birthday' | 'Wedding' | 'Surprise' | 'Party';

export interface Theme {
  id?: string;
  name: string;
  category: CategoryType;
  price: number;
  description: string;
  published: boolean;
  featured: boolean;
  coverImage: string;
  images: string[];
  videoUrl?: string;
  createdAt?: number;
  updatedAt?: number;
}

export type EventType =
  | 'Birthday'
  | 'Wedding'
  | 'Surprise'
  | 'Engagement'
  | 'Baby Shower'
  | 'Party'
  | 'Other';

export interface BookingEnquiry {
  id?: string;
  name: string;
  mobileNumber: string;
  eventType: EventType;
  themeName?: string;
  themeId?: string;
  eventDate: string;
  venue: string;
  message?: string;
  createdAt?: number;
  status?: 'new' | 'contacted' | 'confirmed' | 'cancelled';
}

export interface ServiceItem {
  id: string;
  title: string;
  category: CategoryType | 'Special';
  description: string;
  image: string;
  features: string[];
}

export type GalleryCategory =
  | 'Birthday'
  | 'Wedding'
  | 'Surprise'
  | 'Party'
  | 'Baby Shower'
  | 'Haldi & Mehndi'
  | 'Engagement'
  | 'Stage & Lighting'
  | 'General';

export interface GalleryItem {
  id?: string;
  url: string;
  title: string;
  category: GalleryCategory;
  description?: string;
  createdAt?: number;
  updatedAt?: number;
  featured?: boolean;
}

export interface HeroSettings {
  mediaType: 'image' | 'video';
  mediaUrl: string;
  videoUrl?: string;
  posterUrl?: string;
  badgeCategory?: string;
  badgeTitle?: string;
  badgeSubtitle?: string;
  badgeText?: string;
  headline?: string;
  subheading?: string;
  videoTitle?: string;
  videoSubtitle?: string;
  updatedAt?: number;
}

