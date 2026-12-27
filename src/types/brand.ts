export interface Collection {
  id: string;
  slug: string;
  name: string;
  headline: string;
  shortDescription: string;
  editorialStory: string;
  coverImage?: string;
  galleryImages: string[];
  visible: boolean;
  featured: boolean;
  sortOrder: number;
  displayOrder?: number;
}

export interface ProductColour {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  sku?: string;
  category: 'Casual Shirts' | 'Cotton Trousers' | 'Denim' | string;
  collectionIds: string[];
  description?: string;
  composition?: string;
  fitNote?: string;
  careNote?: string;
  colours: ProductColour[];
  sizes: string[];
  images: string[];
  featured: boolean;
  isNewArrival: boolean;
  published: boolean;
  visibilityStatus?: 'active' | 'hidden';
  displayOrder?: number;
  createdAt: string;
}

export interface StoreLocation {
  id: string;
  code: string;
  name: string;
  locality: string;
  district: string;
  state: string;
  country: string;
  landmark: string;
  address: string;
  addressConfirmed: boolean;
  phone?: string;
  email?: string;
  openingHours?: {
    days: string;
    hours: string;
  }[];
  mapsUrl: string;
  images: string[];
  description?: string;
}

export type EnquiryType =
  | 'General Enquiry'
  | 'Casual Shirts'
  | 'Cotton Trousers'
  | 'Denim'
  | 'Store Visit'
  | 'Press & Editorial'
  | 'Business & Wholesale';

export type EnquiryStatus = 'New' | 'Contacted' | 'Completed';

export interface EnquiryItem {
  id?: string;
  productId?: string;
  productName: string;
  sku?: string;
}

export interface EnquiryInternalNote {
  id: string;
  note: string;
  authorEmail?: string;
  createdAt: string;
}

export interface VisitorEnquiry {
  id: string;
  reference?: string;
  name: string;
  email?: string;
  mobile: string;
  city: string;
  enquiryType: EnquiryType;
  subject: string;
  message: string;
  productRef?: string;
  items?: EnquiryItem[];
  internalNotes?: EnquiryInternalNote[];
  consentAccepted: boolean;
  status: EnquiryStatus;
  createdAt: string;
  source?: 'supabase' | 'local';
}

export type CustomerAccountStatus = 'Active' | 'Pending Confirmation' | 'Suspended';

export interface CustomerRecord {
  id: string;
  email: string;
  fullName?: string;
  status: CustomerAccountStatus;
  createdAt: string;
  lastLoginAt?: string | null;
}

export interface HeroSlide {
  id: string;
  image?: string;
  eyebrow: string;
  headline: string;
  statement: string;
  ctaLabel: string;
  ctaRoute: string;
}

export interface UnassignedMediaItem {
  id: string;
  filename: string;
  dataUrl: string;
  uploadedAt: string;
}

export interface SiteContent {
  brandName: string;
  fullName: string;
  logoImage?: string;
  heroImage?: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroStatement: string;
  heroSlides: HeroSlide[];
  editorialCampaignImage?: string;
  editorialHeadline: string;
  editorialStatement: string;
  philosophyHeadline: string;
  philosophyBody: string;
  philosophySecondary: string;
  philosophyImage?: string;
  socialHandle: string;
  instagramUrl: string;
  socialImages: string[];
  contactEmail?: string;
  contactPhone?: string;
  headquarters: string;
  regionLine: string;
}

export interface ThemeSettings {
  presetId: string;
  mode: 'light' | 'dark';
  canvasColor: string;
  surfaceColor: string;
  paperColor: string;
  lineColor: string;
  inkColor: string;
  mutedColor: string;
  accentColor: string;
  headingFont: string;
  bodyFont: string;
  fontScale: number;
}

export interface BrandState {
  products: Product[];
  collections: Collection[];
  stores: StoreLocation[];
  enquiries: VisitorEnquiry[];
  unassignedMedia: UnassignedMediaItem[];
  content: SiteContent;
  theme: ThemeSettings;
}
