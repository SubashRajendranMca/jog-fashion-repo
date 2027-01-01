import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import type {
  Collection,
  CustomerAccountStatus,
  CustomerRecord,
  EnquiryInternalNote,
  EnquiryItem,
  EnquiryStatus,
  EnquiryType,
  Product,
  VisitorEnquiry,
} from '../types/brand';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const rawAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

/**
 * Sanitizes VITE_SUPABASE_STORAGE_BUCKET (strips accidental quotes, whitespace,
 * slashes, or uppercase pasted in hosting dashboards like Vercel) and falls
 * back to 'catalog' if the value is invalid for Supabase Storage.
 */
export function sanitizeBucketName(raw?: string): string {
  const cleaned = (raw ?? '')
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
    .replace(/^\/+|\/+$/g, '')
    .trim()
    .toLowerCase();
  if (/^[a-z0-9][a-z0-9._-]{1,61}[a-z0-9]$/.test(cleaned)) {
    return cleaned;
  }
  return 'catalog';
}

export const SUPABASE_BUCKET = sanitizeBucketName(
  import.meta.env.VITE_SUPABASE_STORAGE_BUCKET as string | undefined
);

export class StorageUploadError extends Error {
  readonly isBucketOrPolicyIssue: boolean;

  constructor(message: string, isBucketOrPolicyIssue = false) {
    super(message);
    this.name = 'StorageUploadError';
    this.isBucketOrPolicyIssue = isBucketOrPolicyIssue;
  }
}

function normalizeSupabaseUrl(value: string): string {
  if (!value) return '';
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    // Supabase hosted project URLs never use a subpath; strip accidental /rest/v1, /auth/v1, etc.
    if (parsed.hostname.endsWith('.supabase.co') || parsed.hostname.endsWith('.supabase.in')) {
      return parsed.origin;
    }
    const cleanedPath = parsed.pathname
      .replace(/\/(rest|auth|storage|functions|graphql)\/v\d+\/?$/i, '')
      .replace(/\/+$/, '');
    return `${parsed.origin}${cleanedPath}`;
  } catch {
    return '';
  }
}

const supabaseUrl = normalizeSupabaseUrl(rawUrl);

export const isSupabaseConfigured = Boolean(supabaseUrl) && rawAnonKey.length > 20;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, rawAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

/**
 * Normalizes legacy status labels into the JOGFASHION workflow:
 * New -> Contacted -> Completed
 */
export function normalizeEnquiryStatus(status?: string): EnquiryStatus {
  const s = (status ?? '').trim().toLowerCase();
  if (s === 'contacted' || s === 'in review') return 'Contacted';
  if (s === 'completed' || s === 'responded' || s === 'archived') return 'Completed';
  return 'New';
}

/**
 * Strict fail-closed admin role verification.
 * Uses server-managed app_metadata (never client-editable user_metadata).
 * Optionally checks public.admin_users if present in the Supabase project.
 */
export async function checkIsAdminUser(user: User | null): Promise<boolean> {
  if (!user) return false;
  const appMetaRole = (user.app_metadata as Record<string, unknown> | undefined)?.role;
  const appMetaRoles = (user.app_metadata as Record<string, unknown> | undefined)?.roles;

  if (appMetaRole === 'admin' || appMetaRole === 'super_admin') {
    return true;
  }
  if (Array.isArray(appMetaRoles) && appMetaRoles.includes('admin')) {
    return true;
  }

  if (supabase) {
    try {
      const { data: isRpcAdmin, error: rpcErr } = await supabase.rpc('is_jog_admin');
      if (!rpcErr && isRpcAdmin === true) {
        return true;
      }
    } catch {
      // RPC may not exist yet — fall back to direct table lookup below
    }

    try {
      const { data, error } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle();
      if (!error && data) return true;
    } catch {
      // Table may not exist yet or lack GRANT/policy — stay fail-closed
    }
  }

  return false;
}

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB

function inferImageExtAndMime(file: File | Blob, filenameHint?: string): { ext: string; mime: string } {
  const rawMime = (file.type || '').toLowerCase();
  const hint = (filenameHint ?? '').toLowerCase();
  if (rawMime === 'image/png' || hint.endsWith('.png')) return { ext: 'png', mime: 'image/png' };
  if (rawMime === 'image/webp' || hint.endsWith('.webp')) return { ext: 'webp', mime: 'image/webp' };
  if (rawMime === 'image/gif' || hint.endsWith('.gif')) return { ext: 'gif', mime: 'image/gif' };
  if (rawMime === 'image/avif' || hint.endsWith('.avif')) return { ext: 'avif', mime: 'image/avif' };
  return { ext: 'jpg', mime: 'image/jpeg' };
}

function isBucketOrPolicyErrorMessage(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes('bucket name invalid') ||
    lower.includes('bucket not found') ||
    lower.includes('no such bucket') ||
    lower.includes('invalid bucket') ||
    lower.includes('row-level security') ||
    lower.includes('policy') ||
    lower.includes('not authorized') ||
    lower.includes('unauthorized') ||
    lower.includes('permission denied')
  );
}

export async function uploadCatalogImage(
  file: File | Blob,
  folder: 'products' | 'collections',
  filenameHint?: string
): Promise<string> {
  if (!supabase) {
    throw new StorageUploadError(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
      true
    );
  }

  if (file.size === 0) {
    throw new StorageUploadError('The selected file is empty.');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new StorageUploadError('Image exceeds the 15 MB upload limit.');
  }
  const hasImageMime = file.type.startsWith('image/');
  const hasImageExt = /\.(jpe?g|png|webp|gif|avif)$/i.test(filenameHint ?? '');
  if (!hasImageMime && !hasImageExt) {
    throw new StorageUploadError('Please choose a valid image file (JPG, PNG, WEBP, or GIF).');
  }

  const { ext, mime } = inferImageExtAndMime(file, filenameHint);
  const rawBase = (filenameHint ?? 'image')
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9\-_]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '') || 'image';
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${rawBase}.${ext}`;

  const tryUpload = async (bucket: string) =>
    supabase!.storage.from(bucket).upload(path, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: mime,
    });

  let activeBucket = SUPABASE_BUCKET;
  let { error } = await tryUpload(activeBucket);

  // If custom bucket env var is invalid or missing, fall back once to standard 'catalog'
  if (
    error &&
    activeBucket !== 'catalog' &&
    /bucket (name invalid|not found)|no such bucket/i.test(error.message)
  ) {
    activeBucket = 'catalog';
    const retry = await tryUpload(activeBucket);
    error = retry.error;
  }

  if (error) {
    const bucketOrPolicy = isBucketOrPolicyErrorMessage(error.message);
    if (bucketOrPolicy) {
      throw new StorageUploadError(
        `Supabase Storage bucket "${activeBucket}" rejected the upload (${error.message}). Ensure a public bucket named "catalog" exists with admin write policies enabled.`,
        true
      );
    }
    throw new StorageUploadError(`Storage upload failed: ${error.message}`, false);
  }

  const { data } = supabase.storage.from(activeBucket).getPublicUrl(path);
  return data.publicUrl;
}

function isRowVisible(row: Record<string, unknown>, defaultVisible = true): boolean {
  const statusRaw = String(row.visibility_status ?? row.status ?? '')
    .trim()
    .toLowerCase();
  if (statusRaw) {
    return statusRaw === 'active' || statusRaw === 'published' || statusRaw === 'visible';
  }
  if (typeof row.visible === 'boolean') return row.visible;
  if (typeof row.published === 'boolean') return row.published;
  return defaultVisible;
}

function mapCollectionRow(row: Record<string, unknown>): Collection {
  const displayOrder =
    typeof row.display_order === 'number'
      ? row.display_order
      : typeof row.sort_order === 'number'
        ? row.sort_order
        : 0;
  const visible = isRowVisible(row, true);
  const coverImage =
    typeof row.cover_image === 'string'
      ? row.cover_image
      : typeof row.image_url === 'string'
        ? row.image_url
        : undefined;

  return {
    id: String(row.id),
    slug: String(row.slug ?? row.id),
    name: String(row.name ?? row.title ?? 'Collection'),
    headline: String(row.headline ?? row.name ?? ''),
    shortDescription: String(row.short_description ?? row.description ?? ''),
    editorialStory: String(row.editorial_story ?? row.description ?? ''),
    coverImage: coverImage || undefined,
    galleryImages: Array.isArray(row.gallery_images)
      ? row.gallery_images.filter((u): u is string => typeof u === 'string')
      : coverImage
        ? [coverImage]
        : [],
    visible,
    featured: Boolean(row.featured ?? true),
    sortOrder: displayOrder,
    displayOrder,
  };
}

export async function fetchSupabaseCatalog(includeHidden = false): Promise<{
  collections: Collection[];
  products: Product[];
  warnings?: string[];
}> {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  const warnings: string[] = [];

  // 1. Fetch collections with safe fallback if display_order column is missing
  let rawCollections: Record<string, unknown>[] = [];
  let collectionsFailed = false;
  let collectionsErrorMsg = '';

  const colRes = await supabase
    .from('collections')
    .select('*')
    .order('display_order', { ascending: true });

  if (colRes.error) {
    const colFallback = await supabase.from('collections').select('*');
    if (colFallback.error) {
      collectionsFailed = true;
      collectionsErrorMsg = colFallback.error.message;
      warnings.push(`Collections unavailable: ${colFallback.error.message}`);
    } else {
      rawCollections = (colFallback.data ?? []) as Record<string, unknown>[];
    }
  } else {
    rawCollections = (colRes.data ?? []) as Record<string, unknown>[];
  }

  const allCollections = rawCollections
    .map((r) => mapCollectionRow(r))
    .sort((a, b) => (a.displayOrder ?? a.sortOrder ?? 0) - (b.displayOrder ?? b.sortOrder ?? 0));

  const collections = allCollections.filter((c) => includeHidden || c.visible);

  // 2. Fetch products using the real product_images schema (image_url, NOT url)
  let rawProducts: Record<string, unknown>[] = [];
  let usedJoin = true;
  let productsFailed = false;
  let productsErrorMsg = '';

  const prodRes = await supabase
    .from('products')
    .select('*, product_images(id, image_url, display_order)')
    .order('display_order', { ascending: true });

  if (prodRes.error) {
    // Retry join without ordering in case display_order column is missing on products
    const joinUnordered = await supabase
      .from('products')
      .select('*, product_images(id, image_url, display_order)');

    if (!joinUnordered.error) {
      rawProducts = (joinUnordered.data ?? []) as Record<string, unknown>[];
    } else {
      usedJoin = false;
      const plainOrdered = await supabase
        .from('products')
        .select('*')
        .order('display_order', { ascending: true });

      if (!plainOrdered.error) {
        rawProducts = (plainOrdered.data ?? []) as Record<string, unknown>[];
      } else {
        const plainFallback = await supabase.from('products').select('*');
        if (plainFallback.error) {
          productsFailed = true;
          productsErrorMsg = plainFallback.error.message;
          warnings.push(`Products unavailable: ${plainFallback.error.message}`);
        } else {
          rawProducts = (plainFallback.data ?? []) as Record<string, unknown>[];
        }
      }
    }
  } else {
    rawProducts = (prodRes.data ?? []) as Record<string, unknown>[];
  }

  if (collectionsFailed && productsFailed) {
    throw new Error(
      `Could not load collections (${collectionsErrorMsg}) or products (${productsErrorMsg}).`
    );
  }

  // If the nested join failed, fetch product_images separately so images are never dropped
  const fallbackImageMap = new Map<string, string[]>();
  if (!usedJoin && rawProducts.length > 0) {
    const { data: imgRows } = await supabase
      .from('product_images')
      .select('product_id, image_url, display_order')
      .order('display_order', { ascending: true });
    if (Array.isArray(imgRows)) {
      for (const img of imgRows as Record<string, unknown>[]) {
        const pid = String(img.product_id ?? '');
        const url = String(img.image_url ?? img.url ?? '').trim();
        if (!pid || !url) continue;
        const list = fallbackImageMap.get(pid) ?? [];
        list.push(url);
        fallbackImageMap.set(pid, list);
      }
    }
  }

  // Build lookup from ALL collections (including hidden) so linked products never lose their category name
  const collectionNameById = new Map<string, string>();
  const collectionIdBySlug = new Map<string, string>();
  for (const col of allCollections) {
    collectionNameById.set(col.id, col.name);
    collectionIdBySlug.set(col.slug.toLowerCase(), col.id);
  }

  const products: Product[] = rawProducts
    .map((row) => {
      const isPublished = isRowVisible(row, true);

      const nestedImgs = Array.isArray(row.product_images)
        ? [...(row.product_images as Record<string, unknown>[])]
            .sort((a, b) => Number(a.display_order ?? 0) - Number(b.display_order ?? 0))
            .map((img) => String(img.image_url ?? img.url ?? '').trim())
            .filter(Boolean)
        : [];
      const separateImgs = fallbackImageMap.get(String(row.id)) ?? [];
      const directImgs = Array.isArray(row.images)
        ? row.images.filter((u): u is string => typeof u === 'string' && u.trim().length > 0)
        : [];
      const resolvedImages =
        nestedImgs.length > 0
          ? nestedImgs
          : separateImgs.length > 0
            ? separateImgs
            : directImgs;

      const rawCollectionId =
        typeof row.collection_id === 'string'
          ? row.collection_id.trim()
          : typeof row.collection_id === 'number'
            ? String(row.collection_id)
            : '';
      const rawCollectionIds = Array.isArray(row.collection_ids)
        ? row.collection_ids
            .map((id) => (typeof id === 'string' || typeof id === 'number' ? String(id).trim() : ''))
            .filter(Boolean)
        : rawCollectionId
          ? [rawCollectionId]
          : [];
      const collectionIds = Array.from(new Set(rawCollectionIds));

      const displayOrder =
        typeof row.display_order === 'number' ? row.display_order : undefined;

      const joinedCollectionName =
        row.collections &&
        typeof row.collections === 'object' &&
        typeof (row.collections as Record<string, unknown>).name === 'string'
          ? String((row.collections as Record<string, unknown>).name).trim()
          : '';

      const primaryColName =
        collectionIds
          .map((id) => collectionNameById.get(id))
          .find((name): name is string => Boolean(name)) ?? '';

      const rawCategory = typeof row.category === 'string' ? row.category.trim() : '';
      const resolvedCategory =
        rawCategory && rawCategory.toLowerCase() !== 'uncategorized'
          ? rawCategory
          : primaryColName || joinedCollectionName || 'Uncategorized';

      // If category exists and matches a collection when collection_id is empty, surface that link cleanly
      if (collectionIds.length === 0 && resolvedCategory !== 'Uncategorized') {
        const normSlug = resolvedCategory.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
        const bySlug = collectionIdBySlug.get(normSlug);
        const byName = allCollections.find(
          (c) => c.name.trim().toLowerCase() === resolvedCategory.toLowerCase()
        )?.id;
        const inferredId = byName ?? bySlug;
        if (inferredId) {
          collectionIds.push(inferredId);
        }
      }

      return {
        id: String(row.id),
        slug: String(row.slug ?? row.id),
        name: String(row.name ?? row.title ?? 'Untitled Style'),
        sku: typeof row.sku === 'string' && row.sku ? row.sku : undefined,
        category: resolvedCategory,
        collectionIds,
        description: typeof row.description === 'string' ? row.description : '',
        composition: typeof row.composition === 'string' ? row.composition : undefined,
        fitNote: typeof row.fit_note === 'string' ? row.fit_note : undefined,
        careNote: typeof row.care_note === 'string' ? row.care_note : undefined,
        colours: Array.isArray(row.colours) ? (row.colours as Product['colours']) : [],
        sizes: Array.isArray(row.sizes)
          ? row.sizes.filter((s): s is string => typeof s === 'string')
          : [],
        images: Array.from(new Set(resolvedImages)),
        featured: Boolean(row.featured ?? false),
        isNewArrival: Boolean(row.is_new_arrival ?? false),
        published: isPublished,
        visibilityStatus: (isPublished ? 'active' : 'hidden') as Product['visibilityStatus'],
        displayOrder,
        createdAt: String(row.created_at ?? new Date().toISOString()),
      };
    })
    .filter((p) => includeHidden || p.published)
    .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));

  return { collections, products, warnings: warnings.length > 0 ? warnings : undefined };
}

function extractMissingColumnName(message: string): string | null {
  // PostgREST schema cache format: Could not find the 'category' column of 'products' in the schema cache
  const postgrestMatch = message.match(/could not find the ['"]?([a-zA-Z0-9_]+)['"]? column/i);
  if (postgrestMatch?.[1]) return postgrestMatch[1];
  // Postgres format: column "category" of relation "products" does not exist
  const pgMatch = message.match(/column ['"]?(?:[a-zA-Z0-9_]+\.)?([a-zA-Z0-9_]+)['"]? (?:of relation ['"]?[a-zA-Z0-9_]+['"]? )?does not exist/i);
  if (pgMatch?.[1]) return pgMatch[1];
  return null;
}

function normalizeCollectionKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function resolveRemoteCollection(
  client: SupabaseClient,
  preferredIds: string[],
  categoryName: string
): Promise<{ id: string; name: string } | null> {
  const { data, error } = await client.from('collections').select('id, slug, name');
  if (error) {
    throw new Error(
      `Could not verify Supabase collection "${categoryName}": ${error.message}`
    );
  }
  if (!Array.isArray(data)) {
    return null;
  }

  const rows = data.map((r) => ({
    id: String((r as Record<string, unknown>).id ?? ''),
    slug: String((r as Record<string, unknown>).slug ?? ''),
    name: String((r as Record<string, unknown>).name ?? ''),
  })).filter((r) => r.id);

  // 1. Exact ID match (prefer index 0)
  for (const pid of preferredIds) {
    const cleanId = pid.trim();
    if (!cleanId) continue;
    const byId = rows.find((r) => r.id === cleanId);
    if (byId) return { id: byId.id, name: byId.name };
  }

  // 2. Match by slug or normalized name from categoryName
  const cleanCategory = categoryName.trim();
  const catLower = cleanCategory.toLowerCase();
  const catKey = normalizeCollectionKey(cleanCategory);
  if (cleanCategory && catLower !== 'uncategorized') {
    const byName = rows.find((r) => r.name.trim().toLowerCase() === catLower);
    if (byName) return { id: byName.id, name: byName.name };
    const bySlug = rows.find(
      (r) =>
        r.slug.trim().toLowerCase() === catKey ||
        normalizeCollectionKey(r.name) === catKey
    );
    if (bySlug) return { id: bySlug.id, name: bySlug.name };
  }

  // 3. Fallback: match preferredId against remote slug
  for (const pid of preferredIds) {
    const pKey = normalizeCollectionKey(pid);
    if (!pKey) continue;
    const bySlug = rows.find(
      (r) =>
        r.slug.trim().toLowerCase() === pKey ||
        normalizeCollectionKey(r.slug) === pKey
    );
    if (bySlug) return { id: bySlug.id, name: bySlug.name };
  }

  return null;
}

export async function upsertSupabaseProduct(
  product: Product,
  collectionHint?: Collection
): Promise<{
  category: string;
  collectionIds: string[];
  syncedCollection?: Collection;
}> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const cleanImages = Array.from(
    new Set(product.images.map((u) => u.trim()).filter(Boolean))
  );

  const requestedCategory = product.category.trim();
  const wantsCollection =
    product.collectionIds.length > 0 ||
    (requestedCategory.length > 0 && requestedCategory.toLowerCase() !== 'uncategorized');

  let resolvedRemoteCol = wantsCollection
    ? await resolveRemoteCollection(supabase, product.collectionIds, requestedCategory)
    : null;
  let syncedCollection: Collection | undefined;

  // Auto-sync the missing collection into Supabase so admins never hit a dead end
  if (wantsCollection && !resolvedRemoteCol) {
    const fallbackName =
      collectionHint?.name?.trim() ||
      (requestedCategory && requestedCategory.toLowerCase() !== 'uncategorized'
        ? requestedCategory
        : 'Collection');
    const fallbackSlug =
      collectionHint?.slug?.trim() ||
      normalizeCollectionKey(fallbackName) ||
      `collection-${Date.now().toString(36)}`;
    const fallbackId =
      collectionHint?.id?.trim() ||
      product.collectionIds[0]?.trim() ||
      `col-${fallbackSlug}`;

    const collectionToSync: Collection = collectionHint
      ? {
          ...collectionHint,
          id: fallbackId,
          slug: fallbackSlug,
          name: fallbackName,
        }
      : {
          id: fallbackId,
          slug: fallbackSlug,
          name: fallbackName,
          headline: fallbackName,
          shortDescription: '',
          editorialStory: '',
          galleryImages: [],
          visible: true,
          featured: true,
          sortOrder: 1,
          displayOrder: 1,
        };

    try {
      const savedCol = await upsertSupabaseCollection(collectionToSync);
      resolvedRemoteCol = { id: savedCol.id, name: savedCol.name };
      syncedCollection = {
        ...collectionToSync,
        id: savedCol.id,
        slug: savedCol.slug,
        name: savedCol.name,
      };
    } catch (syncErr) {
      throw new Error(
        `Collection "${fallbackName}" does not exist in Supabase and could not be created automatically: ${
          syncErr instanceof Error ? syncErr.message : 'Unknown error'
        }`
      );
    }
  }

  const resolvedCollectionId = resolvedRemoteCol?.id ?? null;
  const resolvedCategoryName =
    resolvedRemoteCol?.name ||
    (requestedCategory && requestedCategory.toLowerCase() !== 'uncategorized'
      ? requestedCategory
      : 'Uncategorized');

  const reconciledCollectionIds = resolvedCollectionId ? [resolvedCollectionId] : [];

  // Keep full payload with category + optional metadata; retry stripping ONLY genuinely missing columns
  const payload: Record<string, unknown> = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    description: product.description ?? '',
    collection_id: resolvedCollectionId,
    category: resolvedCategoryName === 'Uncategorized' ? null : resolvedCategoryName,
    visibility_status: product.published ? 'active' : 'hidden',
    display_order: product.displayOrder ?? 0,
    sku: product.sku?.trim() || null,
    sizes: product.sizes ?? [],
    colours: product.colours ?? [],
    featured: Boolean(product.featured),
    is_new_arrival: Boolean(product.isNewArrival),
    composition: product.composition?.trim() || null,
    fit_note: product.fitNote?.trim() || null,
    care_note: product.careNote?.trim() || null,
  };

  const REQUIRED_COLUMNS = new Set(['id', 'slug', 'name', 'collection_id']);
  let lastError: { message: string } | null = null;

  for (let attempt = 0; attempt < 12; attempt += 1) {
    const { error } = await supabase.from('products').upsert(payload, { onConflict: 'id' });
    if (!error) {
      lastError = null;
      break;
    }
    lastError = error;

    // Never silently drop collection_id on FK error — surface the real error clearly
    if (/foreign key/i.test(error.message)) {
      throw new Error(
        `Could not link product to collection "${resolvedCategoryName}" (${error.message}). Confirm the collection exists in Supabase.`
      );
    }

    const missingCol = extractMissingColumnName(error.message);
    if (missingCol && missingCol in payload && !REQUIRED_COLUMNS.has(missingCol)) {
      delete payload[missingCol];
      continue;
    }
    break;
  }

  if (lastError) {
    throw new Error(`Failed to save product: ${lastError.message}`);
  }

  // Snapshot existing image rows before replacing so failed inserts can restore them
  const { data: existingRows } = await supabase
    .from('product_images')
    .select('image_url, display_order')
    .eq('product_id', product.id)
    .order('display_order', { ascending: true });

  const { error: delImgErr } = await supabase
    .from('product_images')
    .delete()
    .eq('product_id', product.id);
  if (delImgErr) {
    throw new Error(`Product saved, but clearing old images failed: ${delImgErr.message}`);
  }

  if (cleanImages.length > 0) {
    const imgRows = cleanImages.map((url, idx) => ({
      product_id: product.id,
      image_url: url,
      display_order: idx,
    }));
    const { error: imgErr } = await supabase.from('product_images').insert(imgRows);
    if (imgErr) {
      if (existingRows && existingRows.length > 0) {
        await supabase.from('product_images').insert(
          existingRows.map((r, idx) => ({
            product_id: product.id,
            image_url: String(r.image_url),
            display_order: typeof r.display_order === 'number' ? r.display_order : idx,
          }))
        );
      }
      throw new Error(`Product saved, but images failed to sync: ${imgErr.message}`);
    }
  }

  return {
    category: resolvedCategoryName,
    collectionIds: reconciledCollectionIds,
    syncedCollection,
  };
}

export async function deleteSupabaseProduct(productId: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  await supabase.from('product_images').delete().eq('product_id', productId);
  const { error } = await supabase.from('products').delete().eq('id', productId);
  if (error) throw new Error(`Failed to delete product: ${error.message}`);
}

export async function upsertSupabaseCollection(
  collection: Collection
): Promise<{ id: string; slug: string; name: string }> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const payload: Record<string, unknown> = {
    id: collection.id,
    slug: collection.slug || normalizeCollectionKey(collection.name),
    name: collection.name,
    headline: collection.headline,
    short_description: collection.shortDescription ?? '',
    editorial_story: collection.editorialStory ?? '',
    cover_image: collection.coverImage ?? null,
    visibility_status: collection.visible ? 'active' : 'hidden',
    display_order: collection.displayOrder ?? collection.sortOrder ?? 0,
  };

  let onConflictCol: 'id' | 'slug' = 'id';
  let usePlainInsert = false;
  let lastError: { message: string } | null = null;

  for (let attempt = 0; attempt < 12; attempt += 1) {
    const query = usePlainInsert
      ? supabase.from('collections').insert(payload).select('id, slug, name').maybeSingle()
      : supabase
          .from('collections')
          .upsert(payload, { onConflict: onConflictCol })
          .select('id, slug, name')
          .maybeSingle();

    const { data, error } = await query;
    if (!error) {
      const row = (data ?? {}) as Record<string, unknown>;
      return {
        id: String(row.id ?? collection.id),
        slug: String(row.slug ?? payload.slug ?? collection.slug),
        name: String(row.name ?? collection.name),
      };
    }

    lastError = error;
    const msg = error.message || '';

    // Handle Supabase collections tables whose `id` column is UUID instead of text
    if (/invalid input syntax for type uuid/i.test(msg) && 'id' in payload) {
      delete payload.id;
      onConflictCol = 'slug';
      continue;
    }

    // Handle missing unique constraint on `slug` when upserting without `id`
    if (
      /no unique or exclusion constraint matching the ON CONFLICT/i.test(msg) &&
      onConflictCol === 'slug' &&
      !usePlainInsert
    ) {
      usePlainInsert = true;
      continue;
    }

    // Strip only genuinely missing optional columns
    const missingCol = extractMissingColumnName(msg);
    if (missingCol && missingCol in payload && missingCol !== 'name' && missingCol !== 'slug') {
      delete payload[missingCol];
      continue;
    }

    break;
  }

  throw new Error(`Failed to save collection: ${lastError?.message ?? 'Unknown error'}`);
}

export async function deleteSupabaseCollection(collectionId: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('collections').delete().eq('id', collectionId);
  if (error) throw new Error(`Failed to delete collection: ${error.message}`);
}

export async function updateSupabaseDisplayOrders(
  table: 'products' | 'collections',
  orderedIds: string[]
): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const updates = orderedIds.map((id, idx) =>
    supabase.from(table).update({ display_order: idx + 1 }).eq('id', id)
  );
  const results = await Promise.all(updates);
  const failed = results.find((res) => res.error);
  if (failed?.error) {
    throw new Error(`Failed to update ${table} display order: ${failed.error.message}`);
  }
}

export async function submitSupabaseEnquiry(payload: {
  mobile: string;
  email?: string;
  name?: string;
  city?: string;
  enquiryType?: EnquiryType;
  subject?: string;
  message: string;
  productRef?: string;
  items?: EnquiryItem[];
}): Promise<{ id: string; reference: string }> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const body = {
    mobile: payload.mobile.trim(),
    email: payload.email?.trim() || null,
    name: payload.name?.trim() || null,
    city: payload.city?.trim() || null,
    enquiry_type: payload.enquiryType ?? 'General Enquiry',
    subject: payload.subject?.trim() || 'Product / Store Enquiry',
    message: payload.message.trim(),
    product_ref: payload.productRef?.trim() || null,
    items: payload.items ?? [],
  };

  // Prefer Edge Function `submit-enquiry`
  const edgeRes = await supabase.functions.invoke('submit-enquiry', { body });
  if (!edgeRes.error && edgeRes.data) {
    const resObj = edgeRes.data as Record<string, unknown>;
    const id = String(resObj.id ?? resObj.enquiry_id ?? `enq-${Date.now().toString(36)}`);
    const reference = String(resObj.reference ?? resObj.ref ?? id);
    return { id, reference };
  }

  // Fallback to documented RPC `public.submit_enquiry(...)`
  const rpcRes = await supabase.rpc('submit_enquiry', {
    p_mobile: body.mobile,
    p_email: body.email,
    p_message: body.message,
    p_name: body.name,
    p_items: body.items,
  });

  if (rpcRes.error) {
    throw new Error(rpcRes.error.message || 'Could not submit enquiry to Supabase.');
  }

  const rpcData = rpcRes.data as Record<string, unknown> | string | null;
  if (typeof rpcData === 'string') {
    return { id: rpcData, reference: rpcData };
  }
  const id = String(rpcData?.id ?? `enq-${Date.now().toString(36)}`);
  const reference = String(rpcData?.reference ?? id);
  return { id, reference };
}

export async function fetchSupabaseEnquiries(): Promise<VisitorEnquiry[]> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const { data, error } = await supabase
    .from('customer_enquiries')
    .select('*, enquiry_items(*), enquiry_internal_notes(*)')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Could not load customer enquiries: ${error.message}`);
  }

  return (data ?? []).map((row) => {
    const r = row as Record<string, unknown>;
    const rawItems = Array.isArray(r.enquiry_items)
      ? (r.enquiry_items as Record<string, unknown>[])
      : [];
    const rawNotes = Array.isArray(r.enquiry_internal_notes)
      ? (r.enquiry_internal_notes as Record<string, unknown>[])
      : [];

    const items: EnquiryItem[] = rawItems.map((it) => ({
      id: typeof it.id === 'string' ? it.id : undefined,
      productId: typeof it.product_id === 'string' ? it.product_id : undefined,
      productName: String(it.product_name ?? it.name ?? 'Product'),
      sku: typeof it.sku === 'string' ? it.sku : undefined,
    }));

    const internalNotes: EnquiryInternalNote[] = rawNotes
      .map((n) => ({
        id: String(n.id ?? `note-${Date.now()}`),
        note: String(n.note ?? n.body ?? ''),
        authorEmail: typeof n.author_email === 'string' ? n.author_email : undefined,
        createdAt: String(n.created_at ?? new Date().toISOString()),
      }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    return {
      id: String(r.id),
      reference: typeof r.reference === 'string' ? r.reference : String(r.id),
      name: String(r.name ?? 'Customer'),
      email: typeof r.email === 'string' && r.email ? r.email : undefined,
      mobile: String(r.mobile ?? r.phone ?? ''),
      city: String(r.city ?? ''),
      enquiryType: (String(r.enquiry_type ?? 'General Enquiry') as EnquiryType),
      subject: String(r.subject ?? 'Customer Enquiry'),
      message: String(r.message ?? ''),
      productRef: typeof r.product_ref === 'string' ? r.product_ref : undefined,
      items,
      internalNotes,
      consentAccepted: true,
      status: normalizeEnquiryStatus(typeof r.status === 'string' ? r.status : 'New'),
      createdAt: String(r.created_at ?? new Date().toISOString()),
      source: 'supabase',
    };
  });
}

export async function updateSupabaseEnquiryStatus(
  id: string,
  status: EnquiryStatus
): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase
    .from('customer_enquiries')
    .update({ status })
    .eq('id', id);
  if (error) throw new Error(`Failed to update enquiry status: ${error.message}`);
}

export async function deleteSupabaseEnquiry(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase
    .from('customer_enquiries')
    .delete()
    .eq('id', id);
  if (error) throw new Error(`Failed to delete enquiry: ${error.message}`);
}

export async function addSupabaseEnquiryNote(
  enquiryId: string,
  note: string,
  authorEmail?: string
): Promise<EnquiryInternalNote> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase
    .from('enquiry_internal_notes')
    .insert({
      enquiry_id: enquiryId,
      note: note.trim(),
      author_email: authorEmail ?? null,
    })
    .select()
    .single();
  if (error) throw new Error(`Failed to save internal note: ${error.message}`);
  const row = data as Record<string, unknown>;
  return {
    id: String(row.id),
    note: String(row.note ?? note.trim()),
    authorEmail: typeof row.author_email === 'string' ? row.author_email : authorEmail,
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

function mapCustomerStatus(raw?: unknown): CustomerAccountStatus {
  const s = String(raw ?? '').toLowerCase();
  if (s.includes('suspend') || s.includes('ban') || s.includes('disable')) return 'Suspended';
  if (s.includes('pending') || s.includes('unconfirm')) return 'Pending Confirmation';
  return 'Active';
}

export async function fetchSupabaseCustomers(params: {
  page: number;
  pageSize: number;
  search?: string;
}): Promise<{
  customers: CustomerRecord[];
  total: number;
  activeCount: number;
  pendingCount: number;
  suspendedCount: number;
}> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const { data, error } = await supabase.rpc('admin_list_customers', {
    p_page: params.page,
    p_page_size: params.pageSize,
    p_search: params.search?.trim() || null,
  });

  if (error) {
    throw new Error(`Could not load customers via admin_list_customers: ${error.message}`);
  }

  // Safely accept either an array of rows or an object `{ items, total, ... }`
  const rows: Record<string, unknown>[] = Array.isArray(data)
    ? (data as Record<string, unknown>[])
    : Array.isArray((data as Record<string, unknown> | null)?.items)
      ? ((data as Record<string, unknown>).items as Record<string, unknown>[])
      : Array.isArray((data as Record<string, unknown> | null)?.customers)
        ? ((data as Record<string, unknown>).customers as Record<string, unknown>[])
        : [];

  // Strictly project ONLY non-sensitive customer fields (never passwords, hashes, tokens)
  const customers: CustomerRecord[] = rows.map((r) => {
    const confirmedAt = r.email_confirmed_at;
    const statusValue =
      r.status !== undefined
        ? mapCustomerStatus(r.status)
        : confirmedAt
          ? 'Active'
          : 'Pending Confirmation';
    return {
      id: String(r.id ?? ''),
      email: String(r.email ?? ''),
      fullName: typeof r.full_name === 'string' && r.full_name ? r.full_name : undefined,
      status: statusValue,
      createdAt: String(r.created_at ?? ''),
      lastLoginAt: typeof r.last_sign_in_at === 'string' ? r.last_sign_in_at : (typeof r.last_login_at === 'string' ? r.last_login_at : null),
    };
  });

  const payloadObj = !Array.isArray(data) && data && typeof data === 'object'
    ? (data as Record<string, unknown>)
    : null;

  const activeCount = Number(
    payloadObj?.active_count ?? customers.filter((c) => c.status === 'Active').length
  );
  const pendingCount = Number(
    payloadObj?.pending_count ?? customers.filter((c) => c.status === 'Pending Confirmation').length
  );
  const suspendedCount = Number(
    payloadObj?.suspended_count ?? customers.filter((c) => c.status === 'Suspended').length
  );
  const total = Number(payloadObj?.total ?? customers.length);

  return {
    customers,
    total,
    activeCount,
    pendingCount,
    suspendedCount,
  };
}
