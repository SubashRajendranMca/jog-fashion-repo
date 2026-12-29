import { useState, type ChangeEvent } from 'react';
import JSZip from 'jszip';
import { FolderArchive, Trash2, UploadCloud } from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import { readImageAsDataUrl, slugify } from '../lib/storage';
import type { UnassignedMediaItem } from '../types/brand';

interface ExtractedFile {
  id: string;
  filename: string;
  suggestedTarget: string;
  dataUrl: string;
}

const IMAGE_EXTENSIONS = /\.(png|jpe?g|jfif|webp|svg|avif|gif|bmp|tiff?|heic|heif)$/i;
const HEIC_EXTENSION = /\.(heic|heif)$/i;

function getMimeFromFilename(filename: string, fallbackType?: string): string {
  if (fallbackType && fallbackType.startsWith('image/')) return fallbackType;
  const ext = filename.split('.').pop()?.toLowerCase() ?? 'jpg';
  switch (ext) {
    case 'png':
      return 'image/png';
    case 'svg':
      return 'image/svg+xml';
    case 'webp':
      return 'image/webp';
    case 'avif':
      return 'image/avif';
    case 'gif':
      return 'image/gif';
    case 'bmp':
      return 'image/bmp';
    case 'heic':
    case 'heif':
      return 'image/heic';
    case 'tif':
    case 'tiff':
      return 'image/tiff';
    default:
      return 'image/jpeg';
  }
}

function canBrowserRenderDataUrl(dataUrl: string): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalWidth > 0);
    img.onerror = () => resolve(false);
    img.src = dataUrl;
  });
}

function guessTarget(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.includes('logo')) return 'logo';
  if (lower.includes('hero') || lower.includes('campaign') || lower.includes('banner')) {
    return 'hero';
  }
  if (lower.includes('shirt')) return 'col-casual-shirts';
  if (lower.includes('trouser') || lower.includes('chino') || lower.includes('pant')) {
    return 'col-cotton-trousers';
  }
  if (lower.includes('denim') || lower.includes('jean')) return 'col-denim';
  if (lower.includes('insta') || lower.includes('social')) return 'social';
  if (lower.includes('komarapalayam') || lower.includes('store1') || lower.includes('store-01')) {
    return 'store-01';
  }
  if (
    lower.includes('sankagiri') ||
    lower.includes('bhuvaneshwari') ||
    lower.includes('store2') ||
    lower.includes('store-02')
  ) {
    return 'store-02';
  }
  if (
    lower.includes('edappadi') ||
    lower.includes('idappadi') ||
    lower.includes('store3') ||
    lower.includes('store-03')
  ) {
    return 'store-03';
  }
  if (lower.includes('sathyamangalam') || lower.includes('store4') || lower.includes('store-04')) {
    return 'store-04';
  }
  // Never invent category for unclear files — keep unassigned for manual assignment.
  return 'unassigned';
}

function cleanDisplayName(filename: string): string {
  const base = filename.split('/').pop() ?? filename;
  return base.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
}

export function ZipMediaImporter() {
  const {
    state,
    updateSiteContent,
    saveCollection,
    saveProduct,
    saveStore,
    addUnassignedMedia,
    removeUnassignedMedia,
    showNotice,
  } = useBrand();

  const [extracting, setExtracting] = useState(false);
  const [extracted, setExtracted] = useState<ExtractedFile[]>([]);
  const [selectedTargets, setSelectedTargets] = useState<Record<string, string>>({});

  const processZipFile = async (file: File) => {
    setExtracting(true);
    try {
      const zip = await JSZip.loadAsync(file);
      const imageEntries = Object.values(zip.files).filter(
        (entry) =>
          !entry.dir &&
          !entry.name.startsWith('__MACOSX') &&
          IMAGE_EXTENSIONS.test(entry.name)
      );

      if (imageEntries.length === 0) {
        showNotice('No image files were found inside that ZIP archive.', 'error');
        setExtracting(false);
        return;
      }

      const items: ExtractedFile[] = [];
      const defaults: Record<string, string> = {};
      let skippedCount = 0;

      for (const entry of imageEntries.slice(0, 48)) {
        const blob = await entry.async('blob');
        const ext = entry.name.split('.').pop()?.toLowerCase() ?? 'jpg';
        const mime = getMimeFromFilename(entry.name);
        const typedBlob = new Blob([blob], { type: mime });
        const dataUrl = await readImageAsDataUrl(
          typedBlob,
          ext === 'svg' || mime === 'image/png' ? 1800 : 1400
        );
        if (HEIC_EXTENSION.test(entry.name) || /\.(tiff?)$/i.test(entry.name)) {
          const ok = await canBrowserRenderDataUrl(dataUrl);
          if (!ok) {
            skippedCount += 1;
            continue;
          }
        }
        const id = `zip-${Date.now().toString(36)}-${items.length}`;
        const suggestedTarget = guessTarget(entry.name);
        items.push({
          id,
          filename: entry.name,
          suggestedTarget,
          dataUrl,
        });
        defaults[id] = suggestedTarget;
      }

      if (items.length === 0 && skippedCount > 0) {
        showNotice(
          'Those images are in HEIC/TIFF format, which this browser cannot display. Please convert them to JPG or PNG and upload again.',
          'error'
        );
        return;
      }

      setExtracted(items);
      setSelectedTargets(defaults);
      showNotice(
        skippedCount > 0
          ? `Extracted ${items.length} images (skipped ${skippedCount} unsupported HEIC/TIFF files).`
          : `Extracted ${items.length} images from ZIP. Review assignments below.`
      );
    } catch {
      showNotice('Could not extract that ZIP file. Please verify it is a valid archive.', 'error');
    } finally {
      setExtracting(false);
    }
  };

  const processImageFiles = async (fileList: FileList) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/') || IMAGE_EXTENSIONS.test(f.name));
    if (files.length === 0) {
      showNotice('Please select valid image files (PNG, JPG, WebP, or SVG).', 'error');
      return;
    }

    setExtracting(true);
    try {
      const items: ExtractedFile[] = [];
      const defaults: Record<string, string> = {};
      let skippedCount = 0;

      for (const file of files.slice(0, 48)) {
        const mime = getMimeFromFilename(file.name, file.type);
        const isVectorOrPng = mime === 'image/svg+xml' || mime === 'image/png';
        const dataUrl = await readImageAsDataUrl(file, isVectorOrPng ? 1800 : 1400);
        if (HEIC_EXTENSION.test(file.name) || /\.(tiff?)$/i.test(file.name)) {
          const ok = await canBrowserRenderDataUrl(dataUrl);
          if (!ok) {
            skippedCount += 1;
            continue;
          }
        }
        const id = `img-${Date.now().toString(36)}-${items.length}`;
        const suggestedTarget = guessTarget(file.name);
        items.push({
          id,
          filename: file.name,
          suggestedTarget,
          dataUrl,
        });
        defaults[id] = suggestedTarget;
      }

      if (items.length === 0 && skippedCount > 0) {
        showNotice(
          'HEIC/TIFF photos cannot be decoded in this browser. Please export them as JPG or PNG and try again.',
          'error'
        );
        return;
      }

      setExtracted((prev) => [...items, ...prev]);
      setSelectedTargets((prev) => ({ ...prev, ...defaults }));
      showNotice(
        skippedCount > 0
          ? `Loaded ${items.length} photo${items.length === 1 ? '' : 's'} (skipped ${skippedCount} unsupported HEIC/TIFF).`
          : `Loaded ${items.length} photo${items.length === 1 ? '' : 's'}. Review assignments below.`
      );
    } catch {
      showNotice('Could not read one or more selected image files.', 'error');
    } finally {
      setExtracting(false);
    }
  };

  const handleZipSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    await processZipFile(file);
    event.target.value = '';
  };

  const handlePhotosSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files?.length) return;
    await processImageFiles(event.target.files);
    event.target.value = '';
  };

  const applySingleItem = (item: ExtractedFile, target: string) => {
    const collection = state.collections.find((c) => c.id === target);
    const store = state.stores.find((s) => s.id === target);

    if (target === 'logo') {
      updateSiteContent({ logoImage: item.dataUrl });
    } else if (target === 'hero') {
      const nextSlides = [
        {
          id: `hero-${Date.now().toString(36)}`,
          image: item.dataUrl,
          eyebrow: state.content.heroEyebrow,
          headline: state.content.heroHeadline,
          statement: state.content.heroStatement,
          ctaLabel: 'Explore Collections',
          ctaRoute: '/collections',
        },
        ...state.content.heroSlides.filter((s) => s.image),
      ].slice(0, 6);
      updateSiteContent({ heroImage: item.dataUrl, heroSlides: nextSlides });
    } else if (target === 'editorial') {
      updateSiteContent({ editorialCampaignImage: item.dataUrl });
    } else if (target === 'social') {
      updateSiteContent({
        socialImages: [item.dataUrl, ...state.content.socialImages].slice(0, 12),
      });
    } else if (collection) {
      saveCollection({
        ...collection,
        coverImage: item.dataUrl,
        galleryImages: [item.dataUrl, ...collection.galleryImages.filter((u) => u !== item.dataUrl)],
      });
      // Also create a catalogue entry preserving original image with NO invented attributes
      const title = cleanDisplayName(item.filename) || collection.name;
      saveProduct({
        id: `prd-${Date.now().toString(36)}-${Math.floor(Math.random() * 999)}`,
        slug: slugify(`${collection.slug}-${title}-${Date.now().toString(36).slice(-3)}`),
        name: title,
        category: collection.name,
        collectionIds: [collection.id],
        colours: [],
        sizes: [],
        images: [item.dataUrl],
        featured: true,
        isNewArrival: true,
        published: true,
        createdAt: new Date().toISOString().slice(0, 10),
      });
    } else if (store) {
      saveStore({
        ...store,
        images: [item.dataUrl, ...store.images],
      });
    } else {
      addUnassignedMedia([
        {
          id: item.id,
          filename: item.filename,
          dataUrl: item.dataUrl,
          uploadedAt: new Date().toISOString(),
        },
      ]);
      showNotice(`Saved "${cleanDisplayName(item.filename)}" in Unassigned Library.`);
    }

    setExtracted((prev) => prev.filter((x) => x.id !== item.id));
  };

  const applyAllExtracted = () => {
    const unassignedBatch: UnassignedMediaItem[] = [];
    const nextHeroSlides = [...state.content.heroSlides];
    let nextLogo = state.content.logoImage;
    let nextEditorial = state.content.editorialCampaignImage;
    const nextSocial = [...state.content.socialImages];

    const collectionDrafts = new Map(state.collections.map((c) => [c.id, { ...c, galleryImages: [...c.galleryImages] }]));
    const touchedCollections = new Set<string>();
    const storeDrafts = new Map(state.stores.map((s) => [s.id, { ...s, images: [...s.images] }]));
    const touchedStores = new Set<string>();

    extracted.forEach((item) => {
      const target = selectedTargets[item.id] ?? 'unassigned';
      const collection = collectionDrafts.get(target);
      const store = storeDrafts.get(target);

      if (target === 'logo') {
        nextLogo = item.dataUrl;
      } else if (target === 'hero') {
        nextHeroSlides.unshift({
          id: `hero-${item.id}`,
          image: item.dataUrl,
          eyebrow: state.content.heroEyebrow,
          headline: state.content.heroHeadline,
          statement: state.content.heroStatement,
          ctaLabel: 'Explore Collections',
          ctaRoute: '/collections',
        });
      } else if (target === 'editorial') {
        nextEditorial = item.dataUrl;
      } else if (target === 'social') {
        nextSocial.unshift(item.dataUrl);
      } else if (collection) {
        if (!touchedCollections.has(collection.id)) {
          collection.coverImage = item.dataUrl;
          touchedCollections.add(collection.id);
        }
        collection.galleryImages = [
          item.dataUrl,
          ...collection.galleryImages.filter((u) => u !== item.dataUrl),
        ];
        const title = cleanDisplayName(item.filename) || collection.name;
        saveProduct({
          id: `prd-${item.id}`,
          slug: slugify(`${collection.slug}-${title}-${item.id.slice(-3)}`),
          name: title,
          category: collection.name,
          collectionIds: [collection.id],
          colours: [],
          sizes: [],
          images: [item.dataUrl],
          featured: true,
          isNewArrival: true,
          published: true,
          createdAt: new Date().toISOString().slice(0, 10),
        });
      } else if (store) {
        store.images = [item.dataUrl, ...store.images.filter((u) => u !== item.dataUrl)];
        touchedStores.add(store.id);
      } else {
        unassignedBatch.push({
          id: item.id,
          filename: item.filename,
          dataUrl: item.dataUrl,
          uploadedAt: new Date().toISOString(),
        });
      }
    });

    touchedCollections.forEach((id) => {
      const col = collectionDrafts.get(id);
      if (col) saveCollection(col);
    });

    touchedStores.forEach((id) => {
      const st = storeDrafts.get(id);
      if (st) saveStore(st);
    });

    updateSiteContent({
      logoImage: nextLogo,
      heroSlides: nextHeroSlides.slice(0, 6),
      heroImage: nextHeroSlides[0]?.image ?? state.content.heroImage,
      editorialCampaignImage: nextEditorial,
      socialImages: nextSocial.slice(0, 12),
    });

    if (unassignedBatch.length > 0) {
      addUnassignedMedia(unassignedBatch);
    }

    setExtracted([]);
    showNotice('All extracted media applied to the JOG website.');
  };

  return (
    <div className="space-y-8">
      <div className="border border-line bg-paper p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <p className="text-xs tracking-[0.12em] text-ink-muted">
              Original Client Photography &amp; Brand Logo
            </p>
            <h2 className="mt-1 font-display text-3xl font-normal text-ink">
              ZIP Archive &amp; Media Importer
            </h2>
            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-ink-muted">
              Upload your original client ZIP containing JOG logo files, campaign stills, Casual Shirts, Cotton Trousers, Denim, and store photos. Images are extracted inside your browser; unclear files remain unassigned for manual categorization.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 border border-ink px-5 text-xs font-medium tracking-[0.08em] text-ink transition-colors hover:bg-surface">
              <UploadCloud className="h-4 w-4" />
              {extracting ? 'Loading...' : 'Upload Photos'}
              <input
                type="file"
                accept="image/*,.jpg,.jpeg,.jfif,.png,.webp,.avif,.gif,.bmp,.svg,.heic,.heif"
                multiple
                className="hidden"
                disabled={extracting}
                onChange={handlePhotosSelect}
              />
            </label>
            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 bg-ink px-6 text-xs font-medium tracking-[0.08em] text-canvas transition-colors hover:bg-peat">
              <FolderArchive className="h-4 w-4" />
              {extracting ? 'Extracting ZIP...' : 'Upload Brand ZIP'}
              <input
                type="file"
                accept=".zip,application/zip,application/x-zip-compressed"
                className="hidden"
                disabled={extracting}
                onChange={handleZipSelect}
              />
            </label>
          </div>
        </div>

        {/* Direct Logo Upload Row */}
        <div className="mt-7 flex flex-col justify-between gap-4 border-t border-line pt-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-32 items-center justify-center border border-line bg-canvas p-2">
              {state.content.logoImage ? (
                <img
                  src={state.content.logoImage}
                  alt="Current JOG logo"
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <span className="font-display text-xl tracking-[0.2em] text-ink-muted">
                  JOG
                </span>
              )}
            </div>
            <div>
              <p className="text-xs font-medium text-ink">Original JOG Logo</p>
              <p className="mt-0.5 text-xs text-ink-muted">
                PNG or SVG with transparent background preserves exact lettering across all pages.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-1.5 border border-ink px-4 py-2 text-xs font-medium text-ink hover:bg-surface">
              <UploadCloud className="h-3.5 w-3.5" />
              Upload Logo
              <input
                type="file"
                accept="image/png,image/svg+xml,image/webp,image/jpeg,image/avif,.jfif"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const dataUrl = await readImageAsDataUrl(file, 1800);
                  updateSiteContent({ logoImage: dataUrl });
                  e.target.value = '';
                }}
              />
            </label>
            {state.content.logoImage && (
              <button
                type="button"
                onClick={() => updateSiteContent({ logoImage: undefined })}
                className="text-xs text-ink-muted hover:text-[#7a3531]"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Extracted Review Queue */}
      {extracted.length > 0 && (
        <div className="border border-ink bg-paper p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-line pb-5 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-display text-2xl font-normal text-ink">
                Review Extracted Files ({extracted.length})
              </h3>
              <p className="mt-1 text-xs text-ink-muted">
                Confirm where each original photograph belongs before applying it to the live site.
              </p>
            </div>
            <button
              type="button"
              onClick={applyAllExtracted}
              className="bg-ink px-6 py-2.5 text-xs font-medium tracking-[0.08em] text-canvas hover:bg-peat"
            >
              Apply All Assignments
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {extracted.map((item) => {
              const target = selectedTargets[item.id] ?? 'unassigned';
              return (
                <div key={item.id} className="flex flex-col border border-line bg-canvas/40 p-3">
                  <div className="aspect-[4/3] w-full overflow-hidden bg-surface">
                    <img
                      src={item.dataUrl}
                      alt={item.filename}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <p className="mt-3 truncate font-mono text-[11px] text-ink">
                    {item.filename}
                  </p>
                  <select
                    value={target}
                    onChange={(e) =>
                      setSelectedTargets((prev) => ({
                        ...prev,
                        [item.id]: e.target.value,
                      }))
                    }
                    className="mt-2 h-9 w-full border border-line bg-paper px-2 text-xs text-ink focus:border-ink focus:outline-none"
                  >
                    <option value="unassigned">Keep Unassigned</option>
                    <option value="logo">Original JOG Logo</option>
                    <option value="hero">Hero Campaign Slide</option>
                    <option value="editorial">Editorial Campaign Photo</option>
                    <option value="social">Instagram Showcase</option>
                    <option value="col-casual-shirts">Casual Shirts</option>
                    <option value="col-cotton-trousers">Cotton Trousers</option>
                    <option value="col-denim">Denim</option>
                    <option value="store-01">Store 01 — Komarapalayam</option>
                    <option value="store-02">Store 02 — Sankagiri</option>
                    <option value="store-03">Store 03 — Edappadi</option>
                    <option value="store-04">Store 04 — Sathyamangalam</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => applySingleItem(item, target)}
                    className="mt-2.5 h-9 border border-ink text-xs font-medium text-ink transition-colors hover:bg-ink hover:text-canvas"
                  >
                    Apply This Image
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Unassigned Media Library */}
      {state.unassignedMedia.length > 0 && (
        <div className="border border-line bg-paper p-6 sm:p-8">
          <h3 className="font-display text-2xl font-normal text-ink">
            Unassigned Media Library ({state.unassignedMedia.length})
          </h3>
          <p className="mt-1 text-xs text-ink-muted">
            Images kept safe for manual categorization so nothing is ever mislabelled.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {state.unassignedMedia.map((media) => (
              <div key={media.id} className="border border-line p-2">
                <div className="aspect-square overflow-hidden bg-surface">
                  <img
                    src={media.dataUrl}
                    alt={media.filename}
                    className="h-full w-full object-contain"
                  />
                </div>
                <p className="mt-2 truncate font-mono text-[10px] text-ink-muted">
                  {media.filename}
                </p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      const target = e.target.value;
                      if (!target) return;
                      applySingleItem(
                        {
                          id: media.id,
                          filename: media.filename,
                          suggestedTarget: target,
                          dataUrl: media.dataUrl,
                        },
                        target
                      );
                      removeUnassignedMedia(media.id);
                    }}
                    className="h-7 min-w-0 flex-1 border border-line px-1 text-[10px]"
                  >
                    <option value="">Assign to…</option>
                    <option value="logo">Logo</option>
                    <option value="hero">Hero</option>
                    <option value="col-casual-shirts">Casual Shirts</option>
                    <option value="col-cotton-trousers">Cotton Trousers</option>
                    <option value="col-denim">Denim</option>
                    <option value="social">Instagram</option>
                    <option value="store-01">Store 01</option>
                    <option value="store-02">Store 02 — Sankagiri</option>
                    <option value="store-03">Store 03</option>
                    <option value="store-04">Store 04</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => removeUnassignedMedia(media.id)}
                    aria-label={`Remove ${media.filename}`}
                    className="text-ink-muted hover:text-[#7a3531]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
