import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FolderArchive,
  ImagePlus,
  LayoutGrid,
  Layers,
  Layers2,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Palette,
  Phone,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UploadCloud,
  Users,
  X,
} from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import type {
  Collection,
  CustomerRecord,
  EnquiryStatus,
  Product,
  ProductColour,
  SiteContent,
  StoreLocation,
  VisitorEnquiry,
} from '../types/brand';
import {
  formatReadableDate,
  readImageAsDataUrl,
  slugify,
} from '../lib/storage';
import {
  SUPABASE_BUCKET,
  StorageUploadError,
  addSupabaseEnquiryNote,
  deleteSupabaseEnquiry,
  fetchSupabaseEnquiries,
  updateSupabaseEnquiryStatus,
  uploadCatalogImage,
} from '../lib/supabase';
import { exportSafeEnquiriesCsv } from '../lib/exports';
import { SUPABASE_SCHEMA_SQL } from '../data/supabaseSchema';
import { MediaFrame } from '../components/MediaFrame';
import { BrandLogo } from '../components/BrandLogo';
import { ZipMediaImporter } from '../components/ZipMediaImporter';
import { ThemeControls } from '../components/ThemePanel';
import { RegisteredCustomersTab } from '../components/admin/RegisteredCustomersTab';
import { ExportDataTab } from '../components/admin/ExportDataTab';

type AdminTab =
  | 'dashboard'
  | 'products'
  | 'collections'
  | 'enquiries'
  | 'customers'
  | 'export'
  | 'media'
  | 'stores'
  | 'theme'
  | 'content';

const ENQUIRY_STATUSES: EnquiryStatus[] = ['New', 'Contacted', 'Completed'];
const DEFAULT_SIZES = ['S', 'M', 'L', 'XL', 'XXL', '28', '30', '32', '34', '36'];

export function AdminPage() {
  const {
    state,
    navigate,
    supabaseConnected,
    catalogLoading,
    catalogError,
    authLoading,
    authUser,
    isAdminAuthorized,
    isAdminAuthenticated,
    isLocalSandbox,
    signInWithEmail,
    signInWithGoogle,
    enterLocalSandbox,
    logoutAdmin,
    refreshCatalogFromBackend,
    saveProduct,
    deleteProduct,
    reorderProducts,
    saveCollection,
    deleteCollection,
    reorderCollections,
    assignProductToCollection,
    removeProductFromCollection,
    saveStore,
    deleteStore,
    updateEnquiryStatus,
    deleteEnquiry,
    updateSiteContent,
    resetAllData,
    showNotice,
  } = useBrand();

  // Auth login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Layout state
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);

  // Products state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('All');
  const [productStatusFilter, setProductStatusFilter] = useState<'all' | 'active' | 'hidden'>('all');
  const [newColourName, setNewColourName] = useState('');
  const [newColourHex, setNewColourHex] = useState('#2b2b29');
  const [newProductImageUrl, setNewProductImageUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  // Collections state
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null);
  const [assignProductChoice, setAssignProductChoice] = useState('');
  const [newCollectionCoverUrl, setNewCollectionCoverUrl] = useState('');
  const [savingCollection, setSavingCollection] = useState(false);

  // Stores state
  const [editingStore, setEditingStore] = useState<StoreLocation | null>(null);

  // Enquiries state (remote Supabase enquiries override local when connected)
  const [remoteEnquiries, setRemoteEnquiries] = useState<VisitorEnquiry[] | null>(null);
  const [enquiriesLoading, setEnquiriesLoading] = useState(false);
  const [enquirySearch, setEnquirySearch] = useState('');
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState<string>('All');
  const [selectedEnquiry, setSelectedEnquiry] = useState<VisitorEnquiry | null>(null);
  const [newNoteText, setNewNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  // Cached customers for Export tab
  const [cachedCustomers, setCachedCustomers] = useState<CustomerRecord[]>([]);

  // Content editor
  const [contentDraft, setContentDraft] = useState<SiteContent>(state.content);
  const [showSchemaSql, setShowSchemaSql] = useState(false);

  const loadRemoteEnquiries = useCallback(async () => {
    if (!supabaseConnected || !isAdminAuthorized) return;
    setEnquiriesLoading(true);
    try {
      const list = await fetchSupabaseEnquiries();
      setRemoteEnquiries(list);
    } catch (err) {
      showNotice(
        err instanceof Error ? err.message : 'Could not load Supabase enquiries.',
        'error'
      );
    } finally {
      setEnquiriesLoading(false);
    }
  }, [supabaseConnected, isAdminAuthorized, showNotice]);

  useEffect(() => {
    if (isAdminAuthenticated && supabaseConnected && isAdminAuthorized) {
      void loadRemoteEnquiries();
    }
  }, [isAdminAuthenticated, supabaseConnected, isAdminAuthorized, loadRemoteEnquiries]);

  const effectiveEnquiries = useMemo(
    () => (supabaseConnected && isAdminAuthorized && remoteEnquiries ? remoteEnquiries : state.enquiries),
    [supabaseConnected, isAdminAuthorized, remoteEnquiries, state.enquiries]
  );

  const orderedCollections = useMemo(
    () =>
      [...state.collections].sort(
        (a, b) => (a.displayOrder ?? a.sortOrder ?? 0) - (b.displayOrder ?? b.sortOrder ?? 0)
      ),
    [state.collections]
  );

  const hasUncategorizedProducts = useMemo(
    () =>
      state.products.some(
        (p) => !p.category.trim() || p.category.trim().toLowerCase() === 'uncategorized'
      ),
    [state.products]
  );

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    const filterLower = productCategoryFilter.trim().toLowerCase();
    const filterCol =
      productCategoryFilter === 'All' || filterLower === 'uncategorized'
        ? undefined
        : orderedCollections.find((c) => c.name.trim().toLowerCase() === filterLower);

    return [...state.products]
      .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999))
      .filter((p) => {
        const pCatLower = p.category.trim().toLowerCase();
        const matchesCat =
          productCategoryFilter === 'All' ||
          (filterLower === 'uncategorized'
            ? !pCatLower || pCatLower === 'uncategorized'
            : pCatLower === filterLower ||
              (filterCol ? p.collectionIds.includes(filterCol.id) : false));
        const matchesStatus =
          productStatusFilter === 'all' ||
          (productStatusFilter === 'active' ? p.published : !p.published);
        const matchesSearch =
          !q ||
          p.name.toLowerCase().includes(q) ||
          (p.sku ?? '').toLowerCase().includes(q) ||
          (p.description ?? '').toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q);
        return matchesCat && matchesStatus && matchesSearch;
      });
  }, [state.products, orderedCollections, productSearch, productCategoryFilter, productStatusFilter]);

  const filteredEnquiries = useMemo(() => {
    const q = enquirySearch.trim().toLowerCase();
    return effectiveEnquiries.filter((enq) => {
      const matchesStatus = enquiryStatusFilter === 'All' || enq.status === enquiryStatusFilter;
      const matchesSearch =
        !q ||
        (enq.reference ?? enq.id).toLowerCase().includes(q) ||
        enq.mobile.toLowerCase().includes(q) ||
        (enq.email ?? '').toLowerCase().includes(q) ||
        enq.name.toLowerCase().includes(q) ||
        enq.message.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [effectiveEnquiries, enquirySearch, enquiryStatusFilter]);

  const handleSupabaseLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginSubmitting(true);
    try {
      const res = await signInWithEmail(loginEmail, loginPassword);
      if (!res.ok) {
        setLoginError(res.error ?? 'Sign-in failed.');
      } else {
        setLoginPassword('');
      }
    } finally {
      setLoginSubmitting(false);
    }
  };

  const handleImageUpload = async (
    event: ChangeEvent<HTMLInputElement>,
    folder: 'products' | 'collections',
    onLoaded: (urls: string[]) => void
  ) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;
    setUploadingImage(true);

    const uploadedUrls: string[] = [];
    let usedFallback = false;
    let lastStorageError: string | null = null;

    try {
      for (const file of files) {
        if (supabaseConnected && isAdminAuthorized) {
          try {
            const publicUrl = await uploadCatalogImage(file, folder, file.name);
            uploadedUrls.push(publicUrl);
          } catch (err) {
            if (err instanceof StorageUploadError && err.isBucketOrPolicyIssue) {
              // Keep the admin unblocked by storing an optimized image directly while surfacing the bucket fix
              const dataUrl = await readImageAsDataUrl(file, 960);
              uploadedUrls.push(dataUrl);
              usedFallback = true;
              lastStorageError = err.message;
            } else {
              throw err;
            }
          }
        } else {
          const dataUrl = await readImageAsDataUrl(file, 1200);
          uploadedUrls.push(dataUrl);
        }
      }

      if (uploadedUrls.length > 0) {
        onLoaded(uploadedUrls);
        if (usedFallback) {
          showNotice(
            `Added ${uploadedUrls.length} optimized image${uploadedUrls.length === 1 ? '' : 's'} directly because Supabase Storage bucket "${SUPABASE_BUCKET}" is unavailable. Create a public "catalog" bucket in Supabase Storage for CDN hosting.`,
            'error'
          );
        } else if (supabaseConnected && isAdminAuthorized) {
          showNotice(
            `Uploaded ${uploadedUrls.length} image${uploadedUrls.length === 1 ? '' : 's'} to Supabase Storage ("${SUPABASE_BUCKET}").`
          );
        } else {
          showNotice(
            `Added ${uploadedUrls.length} image${uploadedUrls.length === 1 ? '' : 's'} to local preview.`
          );
        }
      } else if (lastStorageError) {
        showNotice(lastStorageError, 'error');
      }
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Image upload failed.', 'error');
    } finally {
      setUploadingImage(false);
      event.target.value = '';
    }
  };

  const handleProductImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const raw = await file.text();
      let importedCount = 0;
      if (file.name.toLowerCase().endsWith('.json')) {
        const parsed = JSON.parse(raw) as unknown;
        if (!Array.isArray(parsed)) throw new Error('JSON file must be an array of products.');
        parsed.forEach((row) => {
          const r = row as Record<string, unknown>;
          const name = String(r.name ?? r.title ?? '').trim();
          if (!name) return;
          const slug = slugify(String(r.slug ?? name));
          const exists = state.products.some((p) => p.slug === slug);
          if (exists) return;
          const cat = String(r.category ?? state.collections[0]?.name ?? 'Casual Shirts');
          const matchedCol = state.collections.find((c) => c.name.toLowerCase() === cat.toLowerCase());
          saveProduct({
            id: `prd-${Date.now().toString(36)}-${importedCount}`,
            slug,
            name,
            category: matchedCol?.name ?? cat,
            collectionIds: matchedCol ? [matchedCol.id] : [],
            description: typeof r.description === 'string' ? r.description : '',
            colours: [],
            sizes: Array.isArray(r.sizes) ? r.sizes.map(String) : [],
            images: [],
            featured: false,
            isNewArrival: false,
            published: String(r.visibility_status ?? 'active').toLowerCase() !== 'hidden',
            visibilityStatus:
              String(r.visibility_status ?? 'active').toLowerCase() === 'hidden' ? 'hidden' : 'active',
            displayOrder: state.products.length + importedCount + 1,
            createdAt: new Date().toISOString().slice(0, 10),
          });
          importedCount += 1;
        });
      } else {
        // Safe CSV parser (name,category,description,visibility_status)
        const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);
        if (lines.length < 2) throw new Error('CSV must include a header row and at least one product row.');
        const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, '').toLowerCase());
        const nameIdx = headers.findIndex((h) => h === 'name' || h === 'title');
        const catIdx = headers.findIndex((h) => h === 'category');
        const descIdx = headers.findIndex((h) => h === 'description');
        const visIdx = headers.findIndex((h) => h === 'visibility_status' || h === 'status');
        if (nameIdx < 0) throw new Error('CSV requires a "name" or "title" column.');

        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
          const name = cols[nameIdx]?.trim();
          if (!name) continue;
          const slug = slugify(name);
          if (state.products.some((p) => p.slug === slug)) continue;
          const cat = (catIdx >= 0 ? cols[catIdx] : '') || state.collections[0]?.name || 'Casual Shirts';
          const matchedCol = state.collections.find((c) => c.name.toLowerCase() === cat.toLowerCase());
          const hidden = visIdx >= 0 && cols[visIdx]?.toLowerCase() === 'hidden';
          saveProduct({
            id: `prd-${Date.now().toString(36)}-${i}`,
            slug,
            name,
            category: matchedCol?.name ?? cat,
            collectionIds: matchedCol ? [matchedCol.id] : [],
            description: descIdx >= 0 ? cols[descIdx] ?? '' : '',
            colours: [],
            sizes: [],
            images: [],
            featured: false,
            isNewArrival: false,
            published: !hidden,
            visibilityStatus: hidden ? 'hidden' : 'active',
            displayOrder: state.products.length + importedCount + 1,
            createdAt: new Date().toISOString().slice(0, 10),
          });
          importedCount += 1;
        }
      }
      showNotice(
        importedCount > 0
          ? `Imported ${importedCount} new product${importedCount === 1 ? '' : 's'} (duplicates skipped).`
          : 'No new products were imported (all rows already exist or were empty).'
      );
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Product import failed.', 'error');
    } finally {
      event.target.value = '';
    }
  };

  const moveProductOrder = (productId: string, direction: 'up' | 'down') => {
    const ordered = [...state.products]
      .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999))
      .map((p) => p.id);
    const idx = ordered.indexOf(productId);
    if (idx < 0) return;
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= ordered.length) return;
    [ordered[idx], ordered[swapIdx]] = [ordered[swapIdx], ordered[idx]];
    reorderProducts(ordered);
  };

  const moveCollectionOrder = (collectionId: string, direction: 'up' | 'down') => {
    const ordered = orderedCollections.map((c) => c.id);
    const idx = ordered.indexOf(collectionId);
    if (idx < 0) return;
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= ordered.length) return;
    [ordered[idx], ordered[swapIdx]] = [ordered[swapIdx], ordered[idx]];
    reorderCollections(ordered);
  };

  const handleEnquiryStatusChange = async (enq: VisitorEnquiry, nextStatus: EnquiryStatus) => {
    if (supabaseConnected && isAdminAuthorized && enq.source === 'supabase') {
      try {
        await updateSupabaseEnquiryStatus(enq.id, nextStatus);
        setRemoteEnquiries((prev) =>
          prev ? prev.map((item) => (item.id === enq.id ? { ...item, status: nextStatus } : item)) : prev
        );
        if (selectedEnquiry?.id === enq.id) {
          setSelectedEnquiry({ ...selectedEnquiry, status: nextStatus });
        }
        showNotice(`Enquiry updated to ${nextStatus}.`);
      } catch (err) {
        showNotice(err instanceof Error ? err.message : 'Status update failed.', 'error');
      }
      return;
    }
    updateEnquiryStatus(enq.id, nextStatus);
    if (selectedEnquiry?.id === enq.id) {
      setSelectedEnquiry({ ...selectedEnquiry, status: nextStatus });
    }
  };

  const handleDeleteEnquiry = async (enq: VisitorEnquiry) => {
    if (supabaseConnected && isAdminAuthorized && enq.source === 'supabase') {
      try {
        await deleteSupabaseEnquiry(enq.id);
        setRemoteEnquiries((prev) => (prev ? prev.filter((item) => item.id !== enq.id) : prev));
        if (selectedEnquiry?.id === enq.id) setSelectedEnquiry(null);
        showNotice('Enquiry deleted from Supabase.');
      } catch (err) {
        showNotice(err instanceof Error ? err.message : 'Could not delete enquiry.', 'error');
      }
      return;
    }
    deleteEnquiry(enq.id);
    if (selectedEnquiry?.id === enq.id) setSelectedEnquiry(null);
  };

  const handleSaveInternalNote = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedEnquiry || !newNoteText.trim()) return;
    setSavingNote(true);
    try {
      if (supabaseConnected && isAdminAuthorized && selectedEnquiry.source === 'supabase') {
        const savedNote = await addSupabaseEnquiryNote(
          selectedEnquiry.id,
          newNoteText.trim(),
          authUser?.email
        );
        const updatedNotes = [savedNote, ...(selectedEnquiry.internalNotes ?? [])];
        setSelectedEnquiry({ ...selectedEnquiry, internalNotes: updatedNotes });
        setRemoteEnquiries((prev) =>
          prev
            ? prev.map((item) =>
                item.id === selectedEnquiry.id ? { ...item, internalNotes: updatedNotes } : item
              )
            : prev
        );
        showNotice('Internal note saved.');
      } else {
        const localNote = {
          id: `note-${Date.now().toString(36)}`,
          note: newNoteText.trim(),
          authorEmail: authUser?.email ?? 'Local Preview',
          createdAt: new Date().toISOString(),
        };
        const updatedNotes = [localNote, ...(selectedEnquiry.internalNotes ?? [])];
        setSelectedEnquiry({ ...selectedEnquiry, internalNotes: updatedNotes });
        showNotice('Internal note saved locally for this session.');
      }
      setNewNoteText('');
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Could not save internal note.', 'error');
    } finally {
      setSavingNote(false);
    }
  };

  const startNewProduct = () => {
    const defaultCol = orderedCollections[0];
    setEditingProduct({
      id: `prd-${Date.now().toString(36)}`,
      slug: '',
      name: '',
      sku: '',
      category: defaultCol?.name ?? 'Casual Shirts',
      collectionIds: defaultCol ? [defaultCol.id] : [],
      description: '',
      composition: '',
      fitNote: '',
      careNote: '',
      colours: [],
      sizes: [],
      images: [],
      featured: true,
      isNewArrival: true,
      published: true,
      visibilityStatus: 'active',
      displayOrder: state.products.length + 1,
      createdAt: new Date().toISOString().slice(0, 10),
    });
  };

  const startNewCollection = () => {
    setEditingCollection({
      id: `col-${Date.now().toString(36)}`,
      slug: '',
      name: '',
      headline: '',
      shortDescription: '',
      editorialStory: '',
      coverImage: undefined,
      galleryImages: [],
      visible: true,
      featured: false,
      sortOrder: orderedCollections.length + 1,
      displayOrder: orderedCollections.length + 1,
    });
  };

  const submitProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !editingProduct.name.trim()) {
      showNotice('Product title is required.', 'error');
      return;
    }
    const baseSlug = editingProduct.slug.trim() || slugify(editingProduct.name) || editingProduct.id;
    let uniqueSlug = baseSlug;
    let suffix = 2;
    while (
      state.products.some(
        (p) => p.id !== editingProduct.id && p.slug.toLowerCase() === uniqueSlug.toLowerCase()
      )
    ) {
      uniqueSlug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }
    const normalizedCat = editingProduct.category.trim().toLowerCase();
    const matchedCol =
      normalizedCat && normalizedCat !== 'uncategorized'
        ? orderedCollections.find(
            (c) =>
              c.name.trim().toLowerCase() === normalizedCat ||
              c.slug.trim().toLowerCase() === normalizedCat.replace(/[^a-z0-9]+/g, '-')
          )
        : undefined;

    // Always place the selected Primary Category's collection FIRST so collection_id matches
    const nextCollectionIds = matchedCol
      ? Array.from(
          new Set([matchedCol.id, ...editingProduct.collectionIds.filter((id) => id !== matchedCol.id)])
        )
      : normalizedCat === 'uncategorized'
        ? []
        : editingProduct.collectionIds;

    setSavingProduct(true);
    try {
      const ok = await saveProduct({
        ...editingProduct,
        name: editingProduct.name.trim(),
        slug: uniqueSlug,
        category: matchedCol?.name ?? (editingProduct.category.trim() || 'Uncategorized'),
        collectionIds: nextCollectionIds,
        visibilityStatus: editingProduct.published ? 'active' : 'hidden',
      });
      if (ok) {
        setEditingProduct(null);
        setNewProductImageUrl('');
        setNewColourName('');
      }
    } finally {
      setSavingProduct(false);
    }
  };

  const addProductImageUrl = () => {
    if (!editingProduct) return;
    const raw = newProductImageUrl.trim();
    if (!raw) return;
    const valid = /^(https?:\/\/|data:image\/)/i.test(raw);
    if (!valid) {
      showNotice('Please enter a valid HTTPS image URL.', 'error');
      return;
    }
    if (editingProduct.images.includes(raw)) {
      showNotice('That image URL is already added.', 'error');
      return;
    }
    setEditingProduct({
      ...editingProduct,
      images: [...editingProduct.images, raw],
    });
    setNewProductImageUrl('');
  };

  const moveProductImage = (index: number, direction: 'left' | 'right') => {
    if (!editingProduct) return;
    const nextIdx = direction === 'left' ? index - 1 : index + 1;
    if (nextIdx < 0 || nextIdx >= editingProduct.images.length) return;
    const next = [...editingProduct.images];
    [next[index], next[nextIdx]] = [next[nextIdx], next[index]];
    setEditingProduct({ ...editingProduct, images: next });
  };

  const addProductColour = () => {
    if (!editingProduct || !newColourName.trim()) return;
    const trimmed = newColourName.trim();
    if (editingProduct.colours.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      showNotice(`Colour "${trimmed}" is already added.`, 'error');
      return;
    }
    const colour: ProductColour = { name: trimmed, hex: newColourHex };
    setEditingProduct({
      ...editingProduct,
      colours: [...editingProduct.colours, colour],
    });
    setNewColourName('');
  };

  const submitCollection = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingCollection || !editingCollection.name.trim()) {
      showNotice('Collection name is required.', 'error');
      return;
    }
    const baseSlug =
      editingCollection.slug.trim() || slugify(editingCollection.name) || editingCollection.id;
    let uniqueSlug = baseSlug;
    let suffix = 2;
    while (
      state.collections.some(
        (c) => c.id !== editingCollection.id && c.slug.toLowerCase() === uniqueSlug.toLowerCase()
      )
    ) {
      uniqueSlug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }
    setSavingCollection(true);
    try {
      const ok = await saveCollection({
        ...editingCollection,
        name: editingCollection.name.trim(),
        slug: uniqueSlug,
        displayOrder: editingCollection.displayOrder ?? editingCollection.sortOrder,
      });
      if (ok) {
        setEditingCollection(null);
        setNewCollectionCoverUrl('');
      }
    } finally {
      setSavingCollection(false);
    }
  };

  const submitStore = (e: FormEvent) => {
    e.preventDefault();
    if (!editingStore || !editingStore.name.trim() || !editingStore.address.trim()) {
      showNotice('Store name and address are required.', 'error');
      return;
    }
    saveStore({
      ...editingStore,
      mapsUrl:
        editingStore.mapsUrl.trim() ||
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(editingStore.address)}`,
    });
    setEditingStore(null);
  };

  const copySchemaSql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SCHEMA_SQL);
      showNotice('Supabase alignment SQL copied to clipboard.');
    } catch {
      showNotice('Select and copy the SQL snippet below.', 'error');
    }
  };

  // Auth Loading State
  if (authLoading) {
    return (
      <main className="jog-admin-theme flex min-h-[100svh] items-center justify-center px-5">
        <p className="text-sm text-ink-muted">Verifying administrator session...</p>
      </main>
    );
  }

  // Signed in as non-admin customer → Strict Access Denied
  if (supabaseConnected && authUser && !isAdminAuthorized) {
    return (
      <main className="jog-admin-theme flex min-h-[100svh] items-center justify-center px-5 py-16">
        <div className="jog-admin-card w-full max-w-md">
          <div className="jog-admin-kpi-stripe" />
          <div className="p-8 sm:p-10">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-[#1a4331]/10 text-[#1a4331]">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <h1 className="mt-5 font-display text-3xl font-normal text-[#1a4331]">
              Admin Access Required
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              You are signed in as <span className="font-medium text-ink">{authUser.email}</span>, which does not have administrator permissions for JOGFASHION. Ordinary customer accounts cannot access admin routes.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => void logoutAdmin()}
                className="jog-btn-primary px-6 py-2.5 text-xs font-medium"
              >
                Sign Out
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="jog-btn-secondary px-6 py-2.5 text-xs font-medium"
              >
                Return to Website
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // Login Gate
  if (!isAdminAuthenticated) {
    return (
      <main className="jog-admin-theme flex min-h-[100svh] items-center justify-center px-4 py-10">
        <div className="jog-admin-card w-full max-w-[380px]">
          <div className="bg-[#1a4331] px-6 py-5 text-center">
            <p className="font-display text-[22px] leading-none tracking-[0.14em] uppercase text-white">
              JOGFASHION
            </p>
            <div className="mx-auto mt-2.5 h-px w-20 bg-[#c4a15d]/60" />
            <p className="mt-2 text-[10px] tracking-[0.14em] uppercase text-white/75">
              Admin Dashboard
            </p>
          </div>
          <div className="p-6">
            <h1 className="font-display text-[22px] font-normal text-[#1a4331]">
              Sign In
            </h1>

          {supabaseConnected ? (
            <>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                Sign in with an authorized Supabase administrator account to manage products, collections, customer requests, registered customers, and exports.
              </p>

              <form onSubmit={handleSupabaseLogin} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="admin-email" className="block text-xs font-medium text-ink">
                    Admin Email
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="admin@yourdomain.com"
                    className="mt-1.5 h-11 w-full border border-line bg-canvas/50 px-3.5 text-sm text-ink focus:border-ink focus:bg-paper focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="admin-pass" className="block text-xs font-medium text-ink">
                    Password
                  </label>
                  <input
                    id="admin-pass"
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter password"
                    className="mt-1.5 h-11 w-full border border-line bg-canvas/50 px-3.5 text-sm text-ink focus:border-ink focus:bg-paper focus:outline-none"
                  />
                </div>

                {loginError && (
                  <p className="border border-[#7a3531] bg-[#faf2f1] px-3 py-2 text-xs text-[#692723]" role="alert">
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loginSubmitting}
                  className="jog-btn-primary h-11 w-full text-xs font-medium tracking-[0.08em] disabled:opacity-50"
                >
                  {loginSubmitting ? 'Signing In...' : 'Sign In as Administrator'}
                </button>
              </form>

              <div className="mt-4">
                <button
                  type="button"
                  onClick={() =>
                    void signInWithGoogle().then((r) => {
                      if (!r.ok) setLoginError(r.error ?? 'Google sign-in failed.');
                    })
                  }
                  className="jog-btn-secondary h-11 w-full text-xs font-medium"
                >
                  Continue with Google OAuth
                </button>
              </div>
            </>
          ) : (
            <div className="mt-5 space-y-5">
              <div className="border border-line bg-surface p-4 text-xs leading-relaxed text-ink-muted">
                <p className="font-medium text-ink">Supabase Connection Required</p>
                <p className="mt-1.5">
                  Add <span className="font-mono text-ink">VITE_SUPABASE_URL</span> and{' '}
                  <span className="font-mono text-ink">VITE_SUPABASE_ANON_KEY</span> in Settings → Secrets to enable real Admin Auth, Google OAuth, Storage bucket <span className="font-mono text-ink">catalog</span>, and live customer/enquiry syncing. Never add service-role keys to frontend variables.
                </p>
              </div>

              <button
                type="button"
                onClick={enterLocalSandbox}
                className="jog-btn-primary h-11 w-full text-xs font-medium tracking-[0.06em]"
              >
                Open Local Preview Sandbox
              </button>
              <p className="text-[11px] leading-relaxed text-ink-muted">
                Sandbox mode inspects the Admin UI using local browser data only — real authentication activates automatically once Supabase credentials are configured.
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-6 inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-[#1a4331]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Website
          </button>
          </div>
        </div>
      </main>
    );
  }

  const primaryNav: { id: AdminTab; label: string; icon: typeof LayoutGrid }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
    { id: 'products', label: 'Products', icon: Layers2 },
    { id: 'collections', label: 'Collections', icon: Layers },
    { id: 'enquiries', label: 'Customer Requests', icon: MessageSquare },
    { id: 'customers', label: 'Registered Customers', icon: Users },
    { id: 'export', label: 'Export Data', icon: Download },
  ];

  const studioNav: { id: AdminTab; label: string; icon: typeof FolderArchive }[] = [
    { id: 'media', label: 'Media & Logo', icon: FolderArchive },
    { id: 'stores', label: 'Stores', icon: MapPin },
    { id: 'theme', label: 'Theme & Style', icon: Palette },
    { id: 'content', label: 'Content & SQL', icon: Settings2 },
  ];

  const TAB_TITLES: Record<AdminTab, string> = {
    dashboard: 'Dashboard',
    products: 'Products',
    collections: 'Collections',
    enquiries: 'Customer Requests',
    customers: 'Registered Customers',
    export: 'Export Data',
    media: 'Media & Logo',
    stores: 'Stores',
    theme: 'Theme & Style',
    content: 'Content & SQL',
  };

  const selectTab = (id: AdminTab) => {
    setActiveTab(id);
    setSidebarOpen(false);
    if (id === 'content') setContentDraft(state.content);
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-[#1a4331] text-white">
      <div>
        {/* Brand Wordmark + Antique Gold Hairline Rule */}
        <div className="border-b border-[#c4a15d]/40 px-4 py-4">
          <button
            type="button"
            onClick={() => selectTab('dashboard')}
            className="text-left transition-opacity hover:opacity-90"
          >
            <span className="font-display text-[19px] leading-none font-normal tracking-[0.12em] uppercase text-white">
              JOGFASHION
            </span>
          </button>
        </div>

        {/* Exact 6 Core Modules */}
        <nav className="space-y-1 px-2.5 pt-4" aria-label="Admin modules">
          {primaryNav.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-[13px] transition-colors ${
                  active
                    ? 'bg-[#c4a15d] font-semibold text-[#1a3025] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                    : 'font-normal text-white/90 hover:bg-white/8 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Discreet Collapsible Studio Tools (preserves Media/Stores/Theme/SQL without cluttering default sidebar) */}
        <div className="mt-4 px-2.5">
          <button
            type="button"
            onClick={() => setStudioOpen((open) => !open)}
            className="flex w-full items-center justify-between rounded-md px-3 py-1.5 text-[11.5px] tracking-[0.04em] text-white/55 transition-colors hover:bg-white/5 hover:text-white/85"
            aria-expanded={studioOpen}
          >
            <span>Studio Tools</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${studioOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {studioOpen && (
            <nav className="mt-1 space-y-0.5 border-l border-[#c4a15d]/30 pl-2 ml-2.5" aria-label="Brand studio tools">
              {studioNav.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectTab(item.id)}
                    className={`flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[12px] transition-colors ${
                      active
                        ? 'bg-[#c4a15d] font-semibold text-[#1a3025]'
                        : 'text-white/75 hover:bg-white/8 hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => navigate('/')}
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[12px] text-white/75 transition-colors hover:bg-white/8 hover:text-white"
              >
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">View Live Site</span>
              </button>
            </nav>
          )}
        </div>
      </div>

      {/* Bottom-Pinned Logout */}
      <div className="px-2.5 pb-4 pt-3">
        <button
          type="button"
          onClick={() => void logoutAdmin()}
          className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-[13px] text-white/90 transition-colors hover:bg-white/8 hover:text-white"
        >
          <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  const activeProductCount = state.products.filter((p) => p.published && p.visibilityStatus !== 'hidden').length;
  const hiddenProductCount = state.products.length - activeProductCount;
  const publishedCollectionCount = state.collections.filter((c) => c.visible).length;

  return (
    <div className="jog-admin-theme flex min-h-[100svh] bg-[#f3f1ec]">
      {/* Desktop Full-Height Forest Green Sidebar */}
      <aside className="hidden w-[216px] shrink-0 bg-[#1a4331] lg:block">
        <div className="sticky top-0 h-[100svh] overflow-y-auto jog-scroll-thin">
          {renderSidebarContent()}
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-[236px] bg-[#1a4331] overflow-y-auto">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute top-3.5 right-3 p-1.5 text-white/75 hover:text-white"
              aria-label="Close admin navigation"
            >
              <X className="h-4 w-4" />
            </button>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex min-w-0 flex-1 flex-col bg-[#f3f1ec]">
        {/* Crisp White Top Header Bar */}
        <header className="flex h-[56px] shrink-0 items-center justify-between gap-4 border-b border-[#e5e2da] bg-white px-4 sm:px-6 lg:px-7">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#d7d3c9] text-[#1a4331] lg:hidden"
              aria-label="Open admin menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="truncate font-display text-[21px] leading-none font-normal tracking-[0.005em] text-[#1a4331] sm:text-[23px]">
              {TAB_TITLES[activeTab]}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            {supabaseConnected && isAdminAuthorized && (
              <button
                type="button"
                onClick={() => {
                  void refreshCatalogFromBackend(true);
                  void loadRemoteEnquiries();
                }}
                className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[#d7d3c9] px-2.5 text-[11.5px] font-medium text-[#1a4331] transition-colors hover:border-[#1a4331]"
                title="Sync from Supabase"
              >
                <RefreshCw className="h-3 w-3" />
                <span className="hidden sm:inline">Sync</span>
              </button>
            )}
            <span className="text-[12px] text-[#5c645e]">
              {supabaseConnected && authUser?.email
                ? authUser.email
                : isLocalSandbox
                  ? 'Local preview'
                  : ''}
            </span>
          </div>
        </header>

        <div className="flex-1 px-4 py-5 sm:px-6 lg:px-7 lg:py-6 pb-12">
          {/* 1. DASHBOARD — Exact 5 KPI Card Row + Quick Actions Architecture */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {supabaseConnected && catalogError && (
                <div className="rounded-md border border-[#a94442]/40 bg-[#faf2f1] px-4 py-2.5 text-[12.5px] text-[#692723]" role="alert">
                  {catalogError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-5">
                {[
                  { value: catalogLoading ? '—' : state.products.length, label: 'Products' },
                  { value: catalogLoading ? '—' : activeProductCount, label: 'Published products' },
                  { value: catalogLoading ? '—' : hiddenProductCount, label: 'Hidden products' },
                  { value: catalogLoading ? '—' : state.collections.length, label: 'Collections' },
                  { value: catalogLoading ? '—' : publishedCollectionCount, label: 'Published collections' },
                ].map((kpi) => (
                  <div key={kpi.label} className="jog-admin-card">
                    <div className="jog-admin-kpi-stripe" />
                    <div className="px-4 py-4">
                      <p className="font-display text-[30px] leading-none font-normal tabular-nums text-[#1a4331]">
                        {kpi.value}
                      </p>
                      <p className="mt-1.5 text-[12px] text-[#5c645e]">
                        {kpi.label}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <section className="space-y-3">
                <h2 className="font-display text-[19px] leading-tight font-normal text-[#1a4331]">
                  Quick actions
                </h2>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      startNewProduct();
                      selectTab('products');
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#1a4331] px-4 text-[12.5px] font-medium text-white transition-colors hover:bg-[#133325]"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
                    Add product
                  </button>
                  <button
                    type="button"
                    onClick={() => selectTab('products')}
                    className="inline-flex min-h-[38px] items-center rounded-md border border-[#bfc7c1] bg-white px-4 text-[12.5px] font-medium text-[#1a4331] transition-colors hover:border-[#1a4331] hover:bg-[#f7f6f2]"
                  >
                    Manage products
                  </button>
                  <button
                    type="button"
                    onClick={() => selectTab('collections')}
                    className="inline-flex min-h-[38px] items-center rounded-md border border-[#bfc7c1] bg-white px-4 text-[12.5px] font-medium text-[#1a4331] transition-colors hover:border-[#1a4331] hover:bg-[#f7f6f2]"
                  >
                    Manage collections
                  </button>
                </div>
              </section>
            </div>
          )}

          {/* 2. PRODUCTS */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <p className="text-[13px] text-ink-muted">
                  Manage titles, descriptions, collections, images, visibility status, display order, and safe CSV/JSON import.
                </p>
                <div className="flex flex-wrap gap-2">
                  <label className="jog-btn-secondary inline-flex min-h-[40px] cursor-pointer items-center gap-2 px-4 text-xs font-medium">
                    <UploadCloud className="h-3.5 w-3.5" />
                    Import CSV/JSON
                    <input
                      type="file"
                      accept=".csv,.json,text/csv,application/json"
                      className="hidden"
                      onChange={handleProductImport}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={startNewProduct}
                    className="jog-btn-primary inline-flex min-h-[40px] items-center gap-2 px-5 text-xs font-medium"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Product
                  </button>
                </div>
              </div>

              {/* Search & Filter */}
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="relative w-full md:w-80">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                  <input
                    type="search"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search title, SKU, description..."
                    className="h-10 w-full border border-line bg-paper pr-3 pl-9 text-xs text-ink focus:border-ink focus:outline-none"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={productCategoryFilter}
                    onChange={(e) => setProductCategoryFilter(e.target.value)}
                    className="h-10 border border-line bg-paper px-3 text-xs text-ink focus:border-ink focus:outline-none"
                  >
                    <option value="All">All Categories</option>
                    {orderedCollections.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                    {hasUncategorizedProducts && (
                      <option value="Uncategorized">Uncategorized</option>
                    )}
                  </select>
                  <select
                    value={productStatusFilter}
                    onChange={(e) => setProductStatusFilter(e.target.value as 'all' | 'active' | 'hidden')}
                    className="h-10 border border-line bg-paper px-3 text-xs text-ink focus:border-ink focus:outline-none"
                  >
                    <option value="all">All Statuses</option>
                    <option value="active">Active (Visible)</option>
                    <option value="hidden">Hidden (Unpublished)</option>
                  </select>
                </div>
              </div>

              {editingProduct && (
                <form
                  onSubmit={submitProduct}
                  className="border border-ink bg-paper p-5 sm:p-6"
                >
                  <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
                    <h3 className="font-display text-[20px] font-normal text-ink">
                      {editingProduct.name ? `Edit: ${editingProduct.name}` : 'New Product'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingProduct(null)}
                      aria-label="Close product editor"
                    >
                      <X className="h-4 w-4 text-ink-muted hover:text-ink" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-ink">Product Title *</label>
                      <input
                        type="text"
                        required
                        value={editingProduct.name}
                        onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                        className="mt-1 h-9 w-full border border-line bg-canvas/40 px-3 text-[13px] text-ink focus:border-ink focus:bg-paper focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-ink">Primary Category</label>
                      {(() => {
                        const currentCat = editingProduct.category.trim();
                        const matchedOption = orderedCollections.find(
                          (c) => c.name.trim().toLowerCase() === currentCat.toLowerCase()
                        );
                        const selectValue = matchedOption?.name ?? (currentCat || 'Uncategorized');
                        const needsExtraOption = !matchedOption;
                        return (
                          <select
                            value={selectValue}
                            onChange={(e) => {
                              const catName = e.target.value;
                              if (catName === 'Uncategorized') {
                                setEditingProduct({
                                  ...editingProduct,
                                  category: 'Uncategorized',
                                  collectionIds: [],
                                });
                                return;
                              }
                              const matched = orderedCollections.find(
                                (c) => c.name.trim().toLowerCase() === catName.trim().toLowerCase()
                              );
                              setEditingProduct({
                                ...editingProduct,
                                category: matched?.name ?? catName,
                                collectionIds: matched
                                  ? Array.from(
                                      new Set([
                                        matched.id,
                                        ...editingProduct.collectionIds.filter((id) => id !== matched.id),
                                      ])
                                    )
                                  : editingProduct.collectionIds,
                              });
                            }}
                            className="mt-1 h-9 w-full border border-line bg-canvas/40 px-3 text-[13px] text-ink focus:border-ink focus:bg-paper focus:outline-none"
                          >
                            {needsExtraOption && (
                              <option value={selectValue}>{selectValue}</option>
                            )}
                            {orderedCollections.map((c) => (
                              <option key={c.id} value={c.name}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        );
                      })()}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-ink">Reference / SKU (optional)</label>
                      <input
                        type="text"
                        value={editingProduct.sku ?? ''}
                        onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                        className="mt-1 h-9 w-full border border-line bg-canvas/40 px-3 text-[13px] text-ink focus:border-ink focus:bg-paper focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-ink">Display Order</label>
                      <input
                        type="number"
                        value={editingProduct.displayOrder ?? 1}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            displayOrder: Number(e.target.value) || 1,
                          })
                        }
                        className="mt-1 h-9 w-full border border-line bg-canvas/40 px-3 text-[13px] text-ink focus:border-ink focus:bg-paper focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="block text-xs font-medium text-ink">Description</label>
                    <textarea
                      rows={3}
                      value={editingProduct.description ?? ''}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, description: e.target.value })
                      }
                      className="mt-1 w-full border border-line bg-canvas/40 p-2.5 text-[13px] text-ink focus:border-ink focus:bg-paper focus:outline-none"
                    />
                  </div>

                  {/* Assigned Collections */}
                  <div className="mt-5">
                    <p className="text-xs font-medium text-ink">Assigned Collections</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {orderedCollections.map((col) => {
                        const checked = editingProduct.collectionIds.includes(col.id);
                        return (
                          <button
                            key={col.id}
                            type="button"
                            onClick={() => {
                              if (checked) {
                                const remainingIds = editingProduct.collectionIds.filter(
                                  (id) => id !== col.id
                                );
                                const wasPrimary =
                                  editingProduct.collectionIds[0] === col.id ||
                                  editingProduct.category.trim().toLowerCase() ===
                                    col.name.trim().toLowerCase();
                                const nextPrimaryCol = remainingIds[0]
                                  ? orderedCollections.find((c) => c.id === remainingIds[0])
                                  : undefined;
                                setEditingProduct({
                                  ...editingProduct,
                                  collectionIds: remainingIds,
                                  category: wasPrimary
                                    ? (nextPrimaryCol?.name ?? 'Uncategorized')
                                    : editingProduct.category,
                                });
                              } else {
                                const isCurrentlyEmpty =
                                  !editingProduct.category.trim() ||
                                  editingProduct.category.trim().toLowerCase() === 'uncategorized' ||
                                  editingProduct.collectionIds.length === 0;
                                setEditingProduct({
                                  ...editingProduct,
                                  collectionIds: isCurrentlyEmpty
                                    ? [col.id, ...editingProduct.collectionIds.filter((id) => id !== col.id)]
                                    : Array.from(new Set([...editingProduct.collectionIds, col.id])),
                                  category: isCurrentlyEmpty ? col.name : editingProduct.category,
                                });
                              }
                            }}
                            className={`border px-3 py-1.5 text-xs font-medium ${
                              checked
                                ? 'border-ink bg-ink text-canvas'
                                : 'border-line bg-canvas text-ink-muted hover:border-ink'
                            }`}
                          >
                            {col.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Images */}
                  <div className="mt-6 border-t border-line pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-medium text-ink">
                        Product Images{' '}
                        <span className="font-normal text-ink-muted">
                          {supabaseConnected
                            ? `(uploads to "${SUPABASE_BUCKET}" bucket · first image is Cover)`
                            : '(local preview · first image is Cover)'}
                        </span>
                      </p>
                      <span className="text-[11px] text-ink-muted">
                        JPG, PNG, WEBP, GIF · Multiple supported
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-3">
                      {editingProduct.images.map((img, i) => (
                        <div
                          key={`${img.slice(0, 24)}-${i}`}
                          className="group relative h-24 w-20 overflow-hidden border border-line bg-canvas"
                        >
                          <img src={img} alt={`Product image ${i + 1}`} className="h-full w-full object-cover object-top" />
                          {i === 0 && (
                            <span className="absolute top-1 left-1 bg-[#1a4331] px-1.5 py-0.5 text-[9px] font-semibold tracking-[0.06em] uppercase text-white">
                              Cover
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setEditingProduct({
                                ...editingProduct,
                                images: editingProduct.images.filter((_, idx) => idx !== i),
                              })
                            }
                            className="absolute top-1 right-1 bg-obsidian/85 p-0.5 text-white hover:bg-[#7a3531]"
                            aria-label={`Remove image ${i + 1}`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                          {editingProduct.images.length > 1 && (
                            <div className="absolute right-0 bottom-0 left-0 flex justify-between bg-obsidian/75 px-1 py-0.5 text-white">
                              <button
                                type="button"
                                disabled={i === 0}
                                onClick={() => moveProductImage(i, 'left')}
                                className="p-0.5 disabled:opacity-30"
                                aria-label={`Move image ${i + 1} left`}
                              >
                                <ArrowLeft className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                disabled={i === editingProduct.images.length - 1}
                                onClick={() => moveProductImage(i, 'right')}
                                className="p-0.5 disabled:opacity-30"
                                aria-label={`Move image ${i + 1} right`}
                              >
                                <ArrowRight className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                      <label className={`flex h-24 w-20 cursor-pointer flex-col items-center justify-center border border-dashed text-[10.5px] transition-colors ${uploadingImage ? 'border-[#1a4331] bg-[#1a4331]/5 text-[#1a4331]' : 'border-line text-ink-muted hover:border-ink hover:text-ink'}`}>
                        {uploadingImage ? (
                          <Loader2 className="mb-1 h-4 w-4 animate-spin" />
                        ) : (
                          <ImagePlus className="mb-1 h-4 w-4" />
                        )}
                        {uploadingImage ? 'Uploading...' : 'Upload'}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/*"
                          multiple
                          className="hidden"
                          disabled={uploadingImage}
                          onChange={(e) =>
                            void handleImageUpload(e, 'products', (urls) =>
                              setEditingProduct((curr) =>
                                curr
                                  ? {
                                      ...curr,
                                      images: Array.from(new Set([...curr.images, ...urls])),
                                    }
                                  : curr
                              )
                            )
                          }
                        />
                      </label>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <input
                        type="url"
                        value={newProductImageUrl}
                        onChange={(e) => setNewProductImageUrl(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addProductImageUrl();
                          }
                        }}
                        placeholder="Or paste HTTPS image URL..."
                        className="h-9 flex-1 border border-line bg-canvas/40 px-3 text-xs text-ink focus:border-ink focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={addProductImageUrl}
                        className="border border-ink px-4 text-xs font-medium text-ink hover:bg-surface"
                      >
                        Add URL
                      </button>
                    </div>
                  </div>

                  {/* Sizes & Colours */}
                  <div className="mt-6 grid grid-cols-1 gap-5 border-t border-line pt-5 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-medium text-ink">Sizes</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {DEFAULT_SIZES.map((sz) => {
                          const active = editingProduct.sizes.includes(sz);
                          return (
                            <button
                              key={sz}
                              type="button"
                              onClick={() =>
                                setEditingProduct({
                                  ...editingProduct,
                                  sizes: active
                                    ? editingProduct.sizes.filter((s) => s !== sz)
                                    : [...editingProduct.sizes, sz],
                                })
                              }
                              className={`h-8 min-w-[38px] border px-2 text-xs ${
                                active
                                  ? 'border-ink bg-ink text-canvas'
                                  : 'border-line text-ink-muted hover:border-ink'
                              }`}
                            >
                              {sz}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-ink">Colours</p>
                      <div className="mt-2 flex items-center gap-2">
                        <input
                          type="color"
                          value={newColourHex}
                          onChange={(e) => setNewColourHex(e.target.value)}
                          className="h-9 w-10 cursor-pointer border border-line bg-paper p-0.5"
                        />
                        <input
                          type="text"
                          value={newColourName}
                          onChange={(e) => setNewColourName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addProductColour();
                            }
                          }}
                          placeholder="e.g. Ivory"
                          className="h-9 flex-1 border border-line bg-canvas/40 px-2.5 text-xs text-ink"
                        />
                        <button
                          type="button"
                          onClick={addProductColour}
                          className="h-9 border border-ink px-3 text-xs font-medium text-ink hover:bg-surface"
                        >
                          Add
                        </button>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {editingProduct.colours.map((c) => (
                          <span key={c.name} className="inline-flex items-center gap-1.5 border border-line px-2 py-1 text-[11px] text-ink">
                            <span className="h-2.5 w-2.5 rounded-full border border-black/20" style={{ backgroundColor: c.hex }} />
                            {c.name}
                            <button
                              type="button"
                              onClick={() =>
                                setEditingProduct({
                                  ...editingProduct,
                                  colours: editingProduct.colours.filter((x) => x.name !== c.name),
                                })
                              }
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-6 border-t border-line pt-5 text-xs">
                    <label className="inline-flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={editingProduct.published}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            published: e.target.checked,
                            visibilityStatus: e.target.checked ? 'active' : 'hidden',
                          })
                        }
                        className="h-4 w-4 accent-ink"
                      />
                      Active (Visible on Public Catalogue)
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={editingProduct.featured}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, featured: e.target.checked })
                        }
                        className="h-4 w-4 accent-ink"
                      />
                      Featured on Homepage
                    </label>
                  </div>

                  <div className="mt-7 flex justify-end gap-3 border-t border-line pt-5">
                    <button
                      type="button"
                      onClick={() => setEditingProduct(null)}
                      className="border border-line px-5 py-2.5 text-xs text-ink"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingProduct || uploadingImage}
                      className="jog-btn-primary inline-flex items-center gap-2 px-7 py-2.5 text-xs font-medium disabled:opacity-55"
                    >
                      {savingProduct && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      {savingProduct ? 'Saving...' : 'Save Product'}
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredProducts.map((product, idx) => (
                  <div key={product.id} className="flex flex-col border border-line bg-paper p-3.5">
                    <div className="flex gap-3">
                      <div className="w-14 shrink-0">
                        {product.images[0] ? (
                          <MediaFrame
                            src={product.images[0]}
                            alt={product.name}
                            aspectClassName="aspect-[4/5]"
                            imgClassName="object-top"
                          />
                        ) : (
                          <div className="flex aspect-[4/5] w-full flex-col items-center justify-center border border-dashed border-line bg-canvas/70 px-1 text-center text-ink-muted">
                            <ImagePlus className="h-3.5 w-3.5 opacity-60" />
                            <span className="mt-1 text-[8px] font-medium tracking-[0.06em] uppercase opacity-70">
                              No photo
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 text-[10.5px] text-ink-muted">
                          <span className="truncate">{product.category}</span>
                          <span className="font-mono">
                            #{product.displayOrder ?? idx + 1} · {product.published ? 'active' : 'hidden'}
                          </span>
                        </div>
                        <h3 className="mt-0.5 truncate font-display text-[16px] leading-snug text-ink">
                          {product.name}
                        </h3>
                        <p className="mt-1 text-[10.5px] text-ink-muted">
                          {product.images.length} images · {product.collectionIds.length} collection(s)
                          {product.collectionIds.length === 0 && (
                            <span className="ml-1 font-medium text-[#9A5B13]">· Unlinked</span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => moveProductOrder(product.id, 'up')}
                          className="border border-line p-1 text-ink-muted hover:border-ink hover:text-ink"
                          aria-label={`Move ${product.name} up`}
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveProductOrder(product.id, 'down')}
                          className="border border-line p-1 text-ink-muted hover:border-ink hover:text-ink"
                          aria-label={`Move ${product.name} down`}
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            saveProduct({
                              ...product,
                              published: !product.published,
                              visibilityStatus: !product.published ? 'active' : 'hidden',
                            })
                          }
                          className="inline-flex items-center gap-1 border border-line px-2 py-1 text-[11px] text-ink hover:border-ink"
                        >
                          {product.published ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                          {product.published ? 'Hide' : 'Publish'}
                        </button>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            const matchedCol = product.collectionIds[0]
                              ? orderedCollections.find((c) => c.id === product.collectionIds[0])
                              : orderedCollections.find(
                                  (c) =>
                                    c.name.trim().toLowerCase() ===
                                    product.category.trim().toLowerCase()
                                );
                            setEditingProduct({
                              ...product,
                              category:
                                matchedCol?.name ?? (product.category.trim() || 'Uncategorized'),
                              collectionIds: [...product.collectionIds],
                            });
                          }}
                          className="font-medium text-ink underline underline-offset-4"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProduct(product.id)}
                          className="text-ink-muted hover:text-[#7a3531]"
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. COLLECTIONS */}
          {activeTab === 'collections' && (
            <div className="space-y-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <p className="text-[13px] text-ink-muted">
                  Manage collection copy, covers, visibility, display order, and assign/remove existing products without duplicating records.
                </p>
                <button
                  type="button"
                  onClick={startNewCollection}
                  className="jog-btn-primary inline-flex min-h-[40px] items-center gap-2 px-5 text-xs font-medium"
                >
                  <Plus className="h-3.5 w-3.5" />
                  New Collection
                </button>
              </div>

              {editingCollection && (
                <form onSubmit={submitCollection} className="border border-ink bg-paper p-5 sm:p-6">
                  <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
                    <h3 className="font-display text-[20px] font-normal text-ink">
                      {editingCollection.name ? `Edit: ${editingCollection.name}` : 'Create Collection'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingCollection(null)}
                      aria-label="Close collection editor"
                    >
                      <X className="h-4 w-4 text-ink-muted hover:text-ink" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-ink">Collection Name *</label>
                      <input
                        type="text"
                        required
                        value={editingCollection.name}
                        onChange={(e) =>
                          setEditingCollection({ ...editingCollection, name: e.target.value })
                        }
                        className="mt-1 h-9 w-full border border-line bg-canvas/40 px-3 text-[13px] text-ink focus:border-ink focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-ink">Editorial Headline</label>
                      <input
                        type="text"
                        value={editingCollection.headline}
                        onChange={(e) =>
                          setEditingCollection({ ...editingCollection, headline: e.target.value })
                        }
                        className="mt-1 h-9 w-full border border-line bg-canvas/40 px-3 text-[13px] text-ink focus:border-ink focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-ink">Short Description</label>
                      <textarea
                        rows={2}
                        value={editingCollection.shortDescription}
                        onChange={(e) =>
                          setEditingCollection({
                            ...editingCollection,
                            shortDescription: e.target.value,
                          })
                        }
                        className="mt-1 w-full border border-line bg-canvas/40 p-2.5 text-[13px] text-ink focus:border-ink focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-ink">Editorial Story</label>
                      <textarea
                        rows={2}
                        value={editingCollection.editorialStory}
                        onChange={(e) =>
                          setEditingCollection({
                            ...editingCollection,
                            editorialStory: e.target.value,
                          })
                        }
                        className="mt-1 w-full border border-line bg-canvas/40 p-2.5 text-[13px] text-ink focus:border-ink focus:outline-none"
                      />
                    </div>
                    <div className="space-y-3 sm:col-span-2">
                      <p className="text-xs font-medium text-ink">Cover Image</p>
                      <div className="flex flex-wrap items-center gap-4">
                        {editingCollection.coverImage ? (
                          <div className="relative h-24 w-36 overflow-hidden border border-line bg-canvas">
                            <img
                              src={editingCollection.coverImage}
                              alt={`${editingCollection.name || 'Collection'} cover`}
                              className="h-full w-full object-cover object-top"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setEditingCollection({ ...editingCollection, coverImage: undefined })
                              }
                              aria-label="Remove cover image"
                              className="absolute top-1 right-1 bg-obsidian/85 p-0.5 text-white hover:bg-[#7a3531]"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex h-24 w-36 items-center justify-center border border-dashed border-line bg-canvas/60 text-[11px] text-ink-muted">
                            No cover image
                          </div>
                        )}
                        <label className="inline-flex cursor-pointer items-center gap-1.5 border border-ink px-4 py-2 text-xs font-medium text-ink hover:bg-surface">
                          {uploadingImage ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <ImagePlus className="h-3.5 w-3.5" />
                          )}
                          {uploadingImage ? 'Uploading...' : 'Upload Cover Image'}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/*"
                            className="hidden"
                            disabled={uploadingImage}
                            onChange={(e) =>
                              void handleImageUpload(e, 'collections', (urls) =>
                                setEditingCollection((curr) =>
                                  curr && urls[0] ? { ...curr, coverImage: urls[0] } : curr
                                )
                              )
                            }
                          />
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={editingCollection.visible}
                            onChange={(e) =>
                              setEditingCollection({ ...editingCollection, visible: e.target.checked })
                            }
                            className="h-4 w-4 accent-ink"
                          />
                          Published Publicly
                        </label>
                      </div>
                      <div className="flex max-w-lg gap-2">
                        <input
                          type="url"
                          value={newCollectionCoverUrl}
                          onChange={(e) => setNewCollectionCoverUrl(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              const raw = newCollectionCoverUrl.trim();
                              if (!raw) return;
                              if (!/^(https?:\/\/|data:image\/)/i.test(raw)) {
                                showNotice('Please enter a valid HTTPS image URL.', 'error');
                                return;
                              }
                              setEditingCollection({ ...editingCollection, coverImage: raw });
                              setNewCollectionCoverUrl('');
                            }
                          }}
                          placeholder="Or paste HTTPS cover image URL..."
                          className="h-9 flex-1 border border-line bg-canvas/40 px-3 text-xs text-ink focus:border-ink focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const raw = newCollectionCoverUrl.trim();
                            if (!raw) return;
                            if (!/^(https?:\/\/|data:image\/)/i.test(raw)) {
                              showNotice('Please enter a valid HTTPS image URL.', 'error');
                              return;
                            }
                            setEditingCollection({ ...editingCollection, coverImage: raw });
                            setNewCollectionCoverUrl('');
                          }}
                          className="border border-ink px-4 text-xs font-medium text-ink hover:bg-surface"
                        >
                          Use URL
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Assign / Remove Existing Products (Zero Duplicates) */}
                  <div className="mt-6 border-t border-line pt-5">
                    <h4 className="text-xs font-medium text-ink">
                      Assigned Products in {editingCollection.name || 'this collection'}
                    </h4>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {state.products
                        .filter((p) => p.collectionIds.includes(editingCollection.id))
                        .map((prod) => (
                          <span
                            key={prod.id}
                            className="inline-flex items-center gap-2 border border-line bg-canvas px-3 py-1.5 text-xs text-ink"
                          >
                            {prod.name}
                            <button
                              type="button"
                              onClick={() => removeProductFromCollection(prod.id, editingCollection.id)}
                              className="text-ink-muted hover:text-[#7a3531]"
                              aria-label={`Remove ${prod.name}`}
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <select
                        value={assignProductChoice}
                        onChange={(e) => setAssignProductChoice(e.target.value)}
                        className="h-9 min-w-[220px] border border-line bg-paper px-3 text-xs text-ink"
                      >
                        <option value="">Select existing product to assign…</option>
                        {state.products
                          .filter((p) => !p.collectionIds.includes(editingCollection.id))
                          .map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({p.category})
                            </option>
                          ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          if (!assignProductChoice) return;
                          assignProductToCollection(assignProductChoice, editingCollection.id);
                          setAssignProductChoice('');
                        }}
                        className="h-9 border border-ink px-4 text-xs font-medium text-ink hover:bg-surface"
                      >
                        Assign Product
                      </button>
                    </div>
                  </div>

                  <div className="mt-6 flex justify-end gap-3 border-t border-line pt-5">
                    <button
                      type="button"
                      onClick={() => setEditingCollection(null)}
                      className="border border-line px-5 py-2.5 text-xs text-ink"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingCollection || uploadingImage}
                      className="jog-btn-primary inline-flex items-center gap-2 px-7 py-2.5 text-xs font-medium disabled:opacity-55"
                    >
                      {savingCollection && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      {savingCollection ? 'Saving...' : 'Save Collection'}
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {orderedCollections.map((col, idx) => {
                  const assignedCount = state.products.filter(
                    (p) => p.collectionIds.includes(col.id) || p.category.toLowerCase() === col.name.toLowerCase()
                  ).length;
                  return (
                    <div key={col.id} className="border border-line bg-paper p-3.5">
                      <MediaFrame
                        src={col.coverImage}
                        alt={col.name}
                        aspectClassName="aspect-[16/10]"
                        imgClassName={idx === 1 ? 'object-center' : 'object-top'}
                        fallbackIndex={`0${idx + 1}`}
                        fallbackTitle={col.name}
                      />
                      <div className="mt-3 flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-[18px] text-ink">{col.name}</h3>
                        <span className="font-mono text-[10.5px] text-ink-muted">
                          {col.visible ? 'Public' : 'Hidden'}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                        {col.shortDescription}
                      </p>
                      <p className="mt-2 text-[11px] text-ink-muted">
                        {assignedCount} product(s) · Order #{col.displayOrder ?? col.sortOrder}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => moveCollectionOrder(col.id, 'up')}
                            className="border border-line p-1 text-ink-muted hover:border-ink hover:text-ink"
                            aria-label={`Move ${col.name} up`}
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveCollectionOrder(col.id, 'down')}
                            className="border border-line p-1 text-ink-muted hover:border-ink hover:text-ink"
                            aria-label={`Move ${col.name} down`}
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setEditingCollection(col)}
                            className="font-medium text-ink underline underline-offset-4"
                          >
                            Manage
                          </button>
                          {state.collections.length > 3 && (
                            <button
                              type="button"
                              onClick={() => deleteCollection(col.id)}
                              className="text-ink-muted hover:text-[#7a3531]"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. CUSTOMER REQUESTS / ENQUIRIES */}
          {activeTab === 'enquiries' && (
            <div className="space-y-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <p className="text-[13px] text-ink-muted">
                  Search by reference or mobile number, update status (New / Contacted / Completed), call or email customers, and add internal notes.
                </p>
                <div className="flex flex-wrap gap-2">
                  {supabaseConnected && isAdminAuthorized && (
                    <button
                      type="button"
                      onClick={() => void loadRemoteEnquiries()}
                      disabled={enquiriesLoading}
                      className="inline-flex min-h-[40px] items-center gap-2 border border-line px-4 text-xs font-medium text-ink hover:border-ink"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${enquiriesLoading ? 'animate-spin' : ''}`} />
                      Refresh
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => exportSafeEnquiriesCsv(filteredEnquiries)}
                    className="inline-flex min-h-[40px] items-center gap-2 border border-ink px-4 text-xs font-medium text-ink hover:bg-ink hover:text-canvas"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export CSV ({filteredEnquiries.length})
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-2">
                  {['All', ...ENQUIRY_STATUSES].map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setEnquiryStatusFilter(status)}
                      className={`px-3.5 py-1.5 text-xs font-medium ${
                        enquiryStatusFilter === status
                          ? 'bg-ink text-canvas'
                          : 'border border-line bg-paper text-ink-muted hover:border-ink hover:text-ink'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
                <div className="relative w-full sm:w-80">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                  <input
                    type="search"
                    value={enquirySearch}
                    onChange={(e) => setEnquirySearch(e.target.value)}
                    placeholder="Search reference or mobile..."
                    className="h-10 w-full border border-line bg-paper pr-3 pl-9 text-xs text-ink focus:border-ink focus:outline-none"
                  />
                </div>
              </div>

              <div className="border border-line bg-paper">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[780px] text-left text-xs">
                    <thead className="border-b border-line bg-canvas/60 text-ink-muted">
                      <tr>
                        <th className="px-4 py-2.5 font-medium">Reference</th>
                        <th className="px-4 py-2.5 font-medium">Submitted</th>
                        <th className="px-4 py-2.5 font-medium">Mobile / Email</th>
                        <th className="px-4 py-2.5 font-medium">Message</th>
                        <th className="px-4 py-2.5 font-medium">Status</th>
                        <th className="px-4 py-2.5 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {filteredEnquiries.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-4 py-10 text-center text-ink-muted">
                            No customer requests found.
                          </td>
                        </tr>
                      ) : (
                        filteredEnquiries.map((enq) => (
                          <tr key={enq.id} className="hover:bg-canvas/40">
                            <td className="px-4 py-2.5 font-mono text-ink">
                              <button
                                type="button"
                                onClick={() => setSelectedEnquiry(enq)}
                                className="underline underline-offset-4"
                              >
                                {enq.reference ?? enq.id}
                              </button>
                            </td>
                            <td className="px-4 py-2.5 font-mono tabular-nums text-ink-muted">
                              {formatReadableDate(enq.createdAt)}
                            </td>
                            <td className="px-4 py-2.5">
                              <div className="font-mono text-ink">{enq.mobile || '—'}</div>
                              {enq.email && <div className="text-ink-muted">{enq.email}</div>}
                            </td>
                            <td className="max-w-[260px] truncate px-4 py-2.5 text-ink-muted">
                              {enq.message}
                            </td>
                            <td className="px-4 py-2.5">
                              <select
                                value={enq.status}
                                onChange={(e) =>
                                  void handleEnquiryStatusChange(enq, e.target.value as EnquiryStatus)
                                }
                                className="h-7 border border-line bg-paper px-2 text-xs text-ink focus:border-ink focus:outline-none"
                              >
                                {ENQUIRY_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="px-4 py-2.5 text-right">
                              <div className="inline-flex items-center gap-2">
                                {enq.mobile && (
                                  <a
                                    href={`tel:${enq.mobile.replace(/\s+/g, '')}`}
                                    className="border border-line p-1.5 text-ink hover:border-ink"
                                    aria-label={`Call ${enq.mobile}`}
                                  >
                                    <Phone className="h-3.5 w-3.5" />
                                  </a>
                                )}
                                {enq.email && (
                                  <a
                                    href={`mailto:${enq.email}`}
                                    className="border border-line p-1.5 text-ink hover:border-ink"
                                    aria-label={`Email ${enq.email}`}
                                  >
                                    <Mail className="h-3.5 w-3.5" />
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteEnquiry(enq)}
                                  className="p-1.5 text-ink-muted hover:text-[#7a3531]"
                                  aria-label={`Delete ${enq.reference ?? enq.id}`}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {selectedEnquiry && (
                <div className="border border-ink bg-paper p-6 sm:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
                    <div>
                      <p className="font-mono text-xs text-ink-muted">
                        {selectedEnquiry.reference ?? selectedEnquiry.id} ·{' '}
                        {formatReadableDate(selectedEnquiry.createdAt)} · {selectedEnquiry.status}
                      </p>
                      <h3 className="mt-1 font-display text-2xl text-ink">
                        {selectedEnquiry.subject || 'Customer Enquiry'}
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-4 text-xs">
                        {selectedEnquiry.mobile && (
                          <a
                            href={`tel:${selectedEnquiry.mobile.replace(/\s+/g, '')}`}
                            className="inline-flex items-center gap-1.5 font-medium text-ink underline underline-offset-4"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            Call {selectedEnquiry.mobile}
                          </a>
                        )}
                        {selectedEnquiry.email && (
                          <a
                            href={`mailto:${selectedEnquiry.email}`}
                            className="inline-flex items-center gap-1.5 font-medium text-ink underline underline-offset-4"
                          >
                            <Mail className="h-3.5 w-3.5" />
                            Email {selectedEnquiry.email}
                          </a>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedEnquiry(null)}
                      aria-label="Close detail"
                    >
                      <X className="h-5 w-5 text-ink-muted hover:text-ink" />
                    </button>
                  </div>

                  <p className="mt-5 text-sm leading-relaxed text-ink">
                    {selectedEnquiry.message}
                  </p>

                  {((selectedEnquiry.items?.length ?? 0) > 0 || selectedEnquiry.productRef) && (
                    <div className="mt-5 border-t border-line pt-4">
                      <p className="text-xs font-medium text-ink">Related Products</p>
                      <ul className="mt-2 space-y-1 text-xs text-ink-muted">
                        {selectedEnquiry.productRef && <li>Reference: {selectedEnquiry.productRef}</li>}
                        {selectedEnquiry.items?.map((it, idx) => (
                          <li key={idx}>
                            {it.productName} {it.sku ? `(${it.sku})` : ''}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Internal Notes */}
                  <div className="mt-6 border-t border-line pt-5">
                    <h4 className="text-xs font-medium text-ink">Internal Notes</h4>
                    <form onSubmit={handleSaveInternalNote} className="mt-2 flex gap-2">
                      <input
                        type="text"
                        value={newNoteText}
                        onChange={(e) => setNewNoteText(e.target.value)}
                        placeholder="Add staff follow-up note..."
                        className="h-9 flex-1 border border-line bg-canvas/50 px-3 text-xs text-ink focus:border-ink focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={savingNote || !newNoteText.trim()}
                        className="jog-btn-primary h-9 px-4 text-xs font-medium disabled:opacity-50"
                      >
                        Add Note
                      </button>
                    </form>
                    {(selectedEnquiry.internalNotes?.length ?? 0) > 0 && (
                      <ul className="mt-3 space-y-2">
                        {selectedEnquiry.internalNotes?.map((n) => (
                          <li key={n.id} className="border border-line bg-canvas/40 px-3 py-2 text-xs">
                            <p className="text-ink">{n.note}</p>
                            <p className="mt-1 text-[10px] text-ink-muted">
                              {n.authorEmail ?? 'Admin'} · {formatReadableDate(n.createdAt)}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 5. REGISTERED CUSTOMERS */}
          {activeTab === 'customers' && (
            <RegisteredCustomersTab onCustomersLoaded={setCachedCustomers} />
          )}

          {/* 6. EXPORT DATA */}
          {activeTab === 'export' && (
            <ExportDataTab enquiries={effectiveEnquiries} cachedCustomers={cachedCustomers} />
          )}

          {/* BRAND STUDIO: MEDIA & LOGO */}
          {activeTab === 'media' && <ZipMediaImporter />}

          {/* BRAND STUDIO: STORES */}
          {activeTab === 'stores' && (
            <div className="space-y-6">
              <p className="text-[13px] text-ink-muted">
                Manage confirmed Tamil Nadu addresses, phone numbers, opening hours, and showroom photos.
              </p>
              {editingStore && (
                <form onSubmit={submitStore} className="border border-ink bg-paper p-5 sm:p-6">
                  <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
                    <h3 className="font-display text-[20px] text-ink">Edit: {editingStore.name}</h3>
                    <button type="button" onClick={() => setEditingStore(null)}>
                      <X className="h-4 w-4 text-ink-muted hover:text-ink" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <label className="block text-xs text-ink">
                      Store Name *
                      <input
                        type="text"
                        required
                        value={editingStore.name}
                        onChange={(e) => setEditingStore({ ...editingStore, name: e.target.value })}
                        className="mt-1 h-9 w-full border border-line bg-canvas/40 px-3 text-[13px]"
                      />
                    </label>
                    <label className="block text-xs text-ink">
                      Landmark
                      <input
                        type="text"
                        value={editingStore.landmark}
                        onChange={(e) => setEditingStore({ ...editingStore, landmark: e.target.value })}
                        className="mt-1 h-10 w-full border border-line bg-canvas/40 px-3 text-sm"
                      />
                    </label>
                    <label className="block text-xs text-ink">
                      Locality
                      <input
                        type="text"
                        value={editingStore.locality}
                        onChange={(e) => setEditingStore({ ...editingStore, locality: e.target.value })}
                        className="mt-1 h-10 w-full border border-line bg-canvas/40 px-3 text-sm"
                      />
                    </label>
                    <label className="block text-xs text-ink">
                      District
                      <input
                        type="text"
                        value={editingStore.district}
                        onChange={(e) => setEditingStore({ ...editingStore, district: e.target.value })}
                        className="mt-1 h-10 w-full border border-line bg-canvas/40 px-3 text-sm"
                      />
                    </label>
                    <label className="block text-xs text-ink">
                      Phone (optional)
                      <input
                        type="text"
                        value={editingStore.phone ?? ''}
                        onChange={(e) => setEditingStore({ ...editingStore, phone: e.target.value || undefined })}
                        className="mt-1 h-10 w-full border border-line bg-canvas/40 px-3 text-sm"
                      />
                    </label>
                    <label className="block text-xs text-ink">
                      Opening Hours (optional)
                      <input
                        type="text"
                        value={editingStore.openingHours?.[0]?.hours ?? ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditingStore({
                            ...editingStore,
                            openingHours: val
                              ? [{ days: editingStore.openingHours?.[0]?.days || 'Daily', hours: val }]
                              : undefined,
                          });
                        }}
                        placeholder="e.g. 10:00 AM – 9:00 PM"
                        className="mt-1 h-10 w-full border border-line bg-canvas/40 px-3 text-sm"
                      />
                    </label>
                    <label className="block text-xs text-ink sm:col-span-2">
                      Full Address *
                      <input
                        type="text"
                        required
                        value={editingStore.address}
                        onChange={(e) => setEditingStore({ ...editingStore, address: e.target.value })}
                        className="mt-1 h-10 w-full border border-line bg-canvas/40 px-3 text-sm"
                      />
                    </label>
                    <label className="block text-xs text-ink sm:col-span-2">
                      Google Maps Link
                      <input
                        type="url"
                        value={editingStore.mapsUrl}
                        onChange={(e) => setEditingStore({ ...editingStore, mapsUrl: e.target.value })}
                        className="mt-1 h-10 w-full border border-line bg-canvas/40 px-3 text-sm"
                      />
                    </label>
                  </div>
                  <div className="mt-6 flex justify-end gap-3">
                    <button type="button" onClick={() => setEditingStore(null)} className="border border-line px-5 py-2 text-xs">
                      Cancel
                    </button>
                    <button type="submit" className="jog-btn-primary px-6 py-2 text-xs font-medium">
                      Save Store
                    </button>
                  </div>
                </form>
              )}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {state.stores.map((store) => (
                  <div key={store.id} className="border border-line bg-paper p-4">
                    <p className="font-mono text-[10.5px] text-ink-muted">STORE {store.code}</p>
                    <h3 className="mt-0.5 font-display text-[19px] text-ink">{store.name}</h3>
                    <p className="mt-1 text-xs text-ink-muted">{store.address}</p>
                    <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setEditingStore(store)}
                        className="font-medium text-ink underline underline-offset-4"
                      >
                        Edit Store
                      </button>
                      {state.stores.length > 1 && (
                        <button
                          type="button"
                          onClick={() => deleteStore(store.id)}
                          className="text-ink-muted hover:text-[#7a3531]"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BRAND STUDIO: THEME */}
          {activeTab === 'theme' && (
            <div className="space-y-5">
              <p className="text-[12.5px] text-ink-muted">
                Customize presets, light/dark mode, colours, font styles, and font size across the public storefront.
              </p>
              <div className="jog-admin-card p-5 sm:p-6">
                <ThemeControls />
              </div>
            </div>
          )}

          {/* BRAND STUDIO: CONTENT & SQL SCHEMA */}
          {activeTab === 'content' && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateSiteContent(contentDraft);
                }}
                className="border border-line bg-paper p-5 sm:p-6"
              >
                <h2 className="font-display text-[22px] font-normal text-ink">
                  Homepage &amp; Contact Settings
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block text-xs text-ink">
                    Hero Headline
                    <input
                      type="text"
                      value={contentDraft.heroHeadline}
                      onChange={(e) => setContentDraft({ ...contentDraft, heroHeadline: e.target.value })}
                      className="mt-1 h-9 w-full border border-line bg-canvas/40 px-3 text-[13px]"
                    />
                  </label>
                  <label className="block text-xs text-ink">
                    Brand Phone (optional)
                    <input
                      type="text"
                      value={contentDraft.contactPhone ?? ''}
                      onChange={(e) => setContentDraft({ ...contentDraft, contactPhone: e.target.value || undefined })}
                      className="mt-1 h-9 w-full border border-line bg-canvas/40 px-3 text-[13px]"
                    />
                  </label>
                  <label className="block text-xs text-ink sm:col-span-2">
                    Hero Statement
                    <textarea
                      rows={2}
                      value={contentDraft.heroStatement}
                      onChange={(e) => setContentDraft({ ...contentDraft, heroStatement: e.target.value })}
                      className="mt-1 w-full border border-line bg-canvas/40 p-2.5 text-[13px]"
                    />
                  </label>
                </div>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
                  <button
                    type="button"
                    onClick={resetAllData}
                    className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-[#7a3531]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset Local Archive
                  </button>
                  <button type="submit" className="jog-btn-primary px-5 py-2 text-xs font-medium">
                    Save Settings
                  </button>
                </div>
              </form>

              <div className="border border-line bg-paper p-5 sm:p-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="font-display text-[19px] font-normal text-ink">
                      JOGFASHION Supabase Alignment SQL
                    </h3>
                    <p className="mt-1 text-xs text-ink-muted">
                      Reference SQL matching <span className="font-mono">collections</span>, <span className="font-mono">products</span>, <span className="font-mono">product_images</span>, <span className="font-mono">customer_enquiries</span>, <span className="font-mono">enquiry_items</span>, <span className="font-mono">enquiry_internal_notes</span>, <span className="font-mono">submit_enquiry</span>, and <span className="font-mono">admin_list_customers</span>.
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={copySchemaSql}
                      className="inline-flex items-center gap-1.5 border border-line px-4 py-2 text-xs text-ink hover:border-ink"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy SQL
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSchemaSql((prev) => !prev)}
                      className="border border-ink px-4 py-2 text-xs font-medium text-ink hover:bg-surface"
                    >
                      {showSchemaSql ? 'Hide SQL' : 'View SQL'}
                    </button>
                  </div>
                </div>
                {showSchemaSql && (
                  <pre className="mt-5 max-h-96 overflow-auto border border-line bg-obsidian p-5 font-mono text-[11px] leading-relaxed text-[#f6f4ef]/90 jog-scroll-thin">
                    {SUPABASE_SCHEMA_SQL}
                  </pre>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
