import type { BrandState, Collection, StoreLocation, VisitorEnquiry } from '../types/brand';
import { INITIAL_BRAND_STATE } from '../data/seedData';
import { DEFAULT_THEME } from '../data/themePresets';
import { normalizeEnquiryStatus } from './supabase';
import { exportSafeEnquiriesCsv } from './exports';

const STORAGE_KEY = 'jog_brand_archive_v2';

function hasLegacyGeoCopy(text?: string): boolean {
  if (!text) return false;
  return /london|british/i.test(text);
}

function normalizeTownSpelling(text: string): string {
  return text.replace(/Idappadi/g, 'Edappadi').replace(/idappadi/g, 'edappadi');
}

function migrateLegacyStore(store: StoreLocation): StoreLocation {
  const seedMatch = INITIAL_BRAND_STATE.stores.find((s) => s.id === store.id);
  const existingImages = Array.isArray(store.images) ? store.images.filter(Boolean) : [];
  const nextImages = existingImages.length > 0 ? existingImages : (seedMatch?.images ?? []);

  if (
    store.id === 'store-02' &&
    (!store.addressConfirmed ||
      /to be confirmed|jog store 02|near bhuvaneshwari/i.test(`${store.name} ${store.address}`))
  ) {
    return {
      ...INITIAL_BRAND_STATE.stores[1],
      images: nextImages,
      phone: store.phone,
      email: store.email,
      openingHours: store.openingHours,
    };
  }
  return {
    ...store,
    name: normalizeTownSpelling(store.name),
    locality: normalizeTownSpelling(store.locality),
    address: normalizeTownSpelling(store.address),
    mapsUrl: normalizeTownSpelling(store.mapsUrl),
    description: store.description ? normalizeTownSpelling(store.description) : store.description,
    images: nextImages,
  };
}

function migrateLegacyCollection(col: Collection): Collection {
  const seedMatch = INITIAL_BRAND_STATE.collections.find((s) => s.id === col.id);
  if (!seedMatch) return col;
  return {
    ...col,
    headline: col.headline ?? seedMatch.headline,
    shortDescription: hasLegacyGeoCopy(col.shortDescription)
      ? seedMatch.shortDescription
      : col.shortDescription,
    editorialStory: hasLegacyGeoCopy(col.editorialStory)
      ? seedMatch.editorialStory
      : col.editorialStory,
    coverImage: col.coverImage || seedMatch.coverImage,
    galleryImages:
      Array.isArray(col.galleryImages) && col.galleryImages.length > 0
        ? col.galleryImages
        : seedMatch.galleryImages,
  };
}

export function loadBrandState(): BrandState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_BRAND_STATE;
    const parsed = JSON.parse(raw) as Partial<BrandState>;
    const rawContent = parsed.content;
    const cleanedContent = rawContent
      ? {
          ...INITIAL_BRAND_STATE.content,
          ...rawContent,
          heroImage: rawContent.heroImage || INITIAL_BRAND_STATE.content.heroImage,
          editorialCampaignImage:
            rawContent.editorialCampaignImage ||
            INITIAL_BRAND_STATE.content.editorialCampaignImage,
          philosophyImage:
            rawContent.philosophyImage || INITIAL_BRAND_STATE.content.philosophyImage,
          heroEyebrow: hasLegacyGeoCopy(rawContent.heroEyebrow)
            ? INITIAL_BRAND_STATE.content.heroEyebrow
            : rawContent.heroEyebrow,
          heroHeadline: hasLegacyGeoCopy(rawContent.heroHeadline)
            ? INITIAL_BRAND_STATE.content.heroHeadline
            : rawContent.heroHeadline,
          heroStatement: hasLegacyGeoCopy(rawContent.heroStatement)
            ? INITIAL_BRAND_STATE.content.heroStatement
            : rawContent.heroStatement,
          editorialHeadline: hasLegacyGeoCopy(rawContent.editorialHeadline)
            ? INITIAL_BRAND_STATE.content.editorialHeadline
            : rawContent.editorialHeadline,
          editorialStatement: hasLegacyGeoCopy(rawContent.editorialStatement)
            ? INITIAL_BRAND_STATE.content.editorialStatement
            : rawContent.editorialStatement,
          philosophyHeadline: hasLegacyGeoCopy(rawContent.philosophyHeadline)
            ? INITIAL_BRAND_STATE.content.philosophyHeadline
            : rawContent.philosophyHeadline,
          philosophyBody: hasLegacyGeoCopy(rawContent.philosophyBody)
            ? INITIAL_BRAND_STATE.content.philosophyBody
            : rawContent.philosophyBody,
          philosophySecondary: hasLegacyGeoCopy(rawContent.philosophySecondary)
            ? INITIAL_BRAND_STATE.content.philosophySecondary
            : rawContent.philosophySecondary,
          heroSlides:
            Array.isArray(rawContent.heroSlides) && rawContent.heroSlides.length > 0
              ? rawContent.heroSlides.map((slide, idx) => {
                  const seedSlide =
                    INITIAL_BRAND_STATE.content.heroSlides[idx] ??
                    INITIAL_BRAND_STATE.content.heroSlides[0];
                  const isOldBundledHero =
                    !slide.image ||
                    /jog_hero_campaign|jog_shirts_editorial|jog_store_interior/.test(
                      slide.image
                    );
                  return {
                    ...slide,
                    image: isOldBundledHero ? seedSlide.image : slide.image,
                    eyebrow: normalizeTownSpelling(
                      hasLegacyGeoCopy(slide.eyebrow) ? seedSlide.eyebrow : slide.eyebrow
                    ),
                    headline: normalizeTownSpelling(
                      hasLegacyGeoCopy(slide.headline) ? seedSlide.headline : slide.headline
                    ),
                    statement: normalizeTownSpelling(
                      hasLegacyGeoCopy(slide.statement) ? seedSlide.statement : slide.statement
                    ),
                  };
                })
              : INITIAL_BRAND_STATE.content.heroSlides,
          socialImages:
            Array.isArray(rawContent.socialImages) && rawContent.socialImages.length > 0
              ? rawContent.socialImages
              : INITIAL_BRAND_STATE.content.socialImages,
        }
      : INITIAL_BRAND_STATE.content;

    return {
      products:
        Array.isArray(parsed.products) && parsed.products.length > 0
          ? parsed.products
          : INITIAL_BRAND_STATE.products,
      collections:
        Array.isArray(parsed.collections) && parsed.collections.length > 0
          ? parsed.collections.map(migrateLegacyCollection)
          : INITIAL_BRAND_STATE.collections,
      stores: Array.isArray(parsed.stores)
        ? parsed.stores.map(migrateLegacyStore)
        : INITIAL_BRAND_STATE.stores,
      enquiries: Array.isArray(parsed.enquiries)
        ? parsed.enquiries.map((enq) => ({
            ...enq,
            reference: enq.reference ?? enq.id,
            status: normalizeEnquiryStatus(enq.status),
            source: enq.source ?? 'local',
          }))
        : INITIAL_BRAND_STATE.enquiries,
      unassignedMedia: Array.isArray(parsed.unassignedMedia)
        ? parsed.unassignedMedia
        : INITIAL_BRAND_STATE.unassignedMedia,
      content: cleanedContent,
      theme:
        parsed.theme &&
        parsed.theme.presetId !== 'ivory-editorial' &&
        parsed.theme.presetId !== 'urban-editorial' &&
        parsed.theme.presetId !== 'everyday-edit' &&
        parsed.theme.presetId !== 'olive-sand' &&
        parsed.theme.presetId !== 'pure-gallery' &&
        parsed.theme.presetId !== 'midnight-noir'
          ? { ...DEFAULT_THEME, ...parsed.theme }
          : DEFAULT_THEME,
    };
  } catch {
    return INITIAL_BRAND_STATE;
  }
}

export function saveBrandState(state: BrandState): { ok: boolean; error?: string } {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error:
        'Browser storage limit reached. Large uploaded images will remain active for this session; connect cloud storage for permanent hosting.',
    };
  }
}

export function clearBrandState(): BrandState {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
  return INITIAL_BRAND_STATE;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function readImageAsDataUrl(file: Blob, maxWidth = 1600): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (file.type === 'image/svg+xml' || file.type === 'image/png') {
        const img = new Image();
        img.onerror = () => resolve(result);
        img.onload = () => {
          if (file.type === 'image/svg+xml' || img.width <= maxWidth) {
            resolve(result);
            return;
          }
          const scale = maxWidth / img.width;
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(result);
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/png'));
        };
        img.src = result;
        return;
      }

      const img = new Image();
      img.onerror = () => resolve(result);
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export function exportEnquiriesToCsv(enquiries: VisitorEnquiry[]): void {
  exportSafeEnquiriesCsv(enquiries);
}

export function formatReadableDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
