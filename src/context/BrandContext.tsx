import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { User } from '@supabase/supabase-js';
import type {
  BrandState,
  Collection,
  EnquiryStatus,
  Product,
  SiteContent,
  StoreLocation,
  ThemeSettings,
  UnassignedMediaItem,
  VisitorEnquiry,
} from '../types/brand';
import { clearBrandState, loadBrandState, saveBrandState } from '../lib/storage';
import { DEFAULT_THEME, applyThemeToDocument } from '../data/themePresets';
import {
  checkIsAdminUser,
  deleteSupabaseCollection,
  deleteSupabaseProduct,
  fetchSupabaseCatalog,
  isSupabaseConfigured,
  submitSupabaseEnquiry,
  supabase,
  updateSupabaseDisplayOrders,
  upsertSupabaseCollection,
  upsertSupabaseProduct,
} from '../lib/supabase';

interface RouteMatch {
  pathname: string;
  segments: string[];
  query: URLSearchParams;
}

function parseHashRoute(): RouteMatch {
  const rawHash = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = rawHash.split('?');
  const normalized = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;
  const cleanPath = normalized.length > 1 ? normalized.replace(/\/+$/, '') : '/';
  return {
    pathname: cleanPath,
    segments: cleanPath.split('/').filter(Boolean),
    query: new URLSearchParams(queryPart ?? ''),
  };
}

interface ToastMessage {
  id: string;
  text: string;
  tone: 'neutral' | 'error';
}

export interface EnquiryModalDefaults {
  subject?: string;
  productRef?: string;
  enquiryType?: string;
  message?: string;
}

interface BrandContextValue {
  state: BrandState;
  route: RouteMatch;
  navigate: (to: string) => void;
  toast: ToastMessage | null;
  dismissToast: () => void;
  showNotice: (text: string, tone?: 'neutral' | 'error') => void;
  // Global enquiry popup
  enquiryModalOpen: boolean;
  enquiryModalDefaults: EnquiryModalDefaults;
  openEnquiryModal: (defaults?: EnquiryModalDefaults) => void;
  closeEnquiryModal: () => void;
  // Enquiry actions
  submitEnquiry: (
    payload: Omit<VisitorEnquiry, 'id' | 'status' | 'createdAt'>
  ) => Promise<VisitorEnquiry>;
  updateEnquiryStatus: (id: string, status: EnquiryStatus) => void;
  deleteEnquiry: (id: string) => void;
  // Product CRUD
  saveProduct: (product: Product) => Promise<boolean>;
  deleteProduct: (id: string) => Promise<boolean>;
  reorderProducts: (orderedIds: string[]) => void;
  // Collection CRUD
  saveCollection: (collection: Collection) => Promise<boolean>;
  deleteCollection: (id: string) => Promise<boolean>;
  reorderCollections: (orderedIds: string[]) => void;
  assignProductToCollection: (productId: string, collectionId: string) => void;
  removeProductFromCollection: (productId: string, collectionId: string) => void;
  // Store CRUD
  saveStore: (store: StoreLocation) => void;
  deleteStore: (id: string) => void;
  // Unassigned media archive (from client ZIP uploads)
  addUnassignedMedia: (items: UnassignedMediaItem[]) => void;
  removeUnassignedMedia: (id: string) => void;
  // Site content & theme
  updateSiteContent: (patch: Partial<SiteContent>) => void;
  updateTheme: (patch: Partial<ThemeSettings>) => void;
  resetTheme: () => void;
  resetAllData: () => void;
  // Supabase & Auth state
  supabaseConnected: boolean;
  catalogLoading: boolean;
  catalogError: string | null;
  authLoading: boolean;
  authUser: User | null;
  isAdminAuthorized: boolean;
  isAdminAuthenticated: boolean;
  isLocalSandbox: boolean;
  refreshCatalogFromBackend: (includeHidden?: boolean) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  registerWithEmail: (
    email: string,
    password: string,
    fullName?: string
  ) => Promise<{ ok: boolean; message?: string; error?: string }>;
  signInWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  requestPasswordReset: (
    email: string
  ) => Promise<{ ok: boolean; message?: string; error?: string }>;
  enterLocalSandbox: () => void;
  logoutAdmin: () => Promise<void>;
  signOutCustomer: () => Promise<void>;
}

const BrandContext = createContext<BrandContextValue | null>(null);

export function BrandProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<BrandState>(() => loadBrandState());
  const [route, setRoute] = useState<RouteMatch>(() => parseHashRoute());
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [isAdminAuthorized, setIsAdminAuthorized] = useState<boolean>(false);
  const [catalogLoading, setCatalogLoading] = useState<boolean>(false);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  // In-memory only flag for disconnected local sandbox (never persisted in localStorage/sessionStorage)
  const [isLocalSandbox, setIsLocalSandbox] = useState<boolean>(false);
  const [enquiryModalOpen, setEnquiryModalOpen] = useState<boolean>(false);
  const [enquiryModalDefaults, setEnquiryModalDefaults] = useState<EnquiryModalDefaults>({});

  const openEnquiryModal = useCallback((defaults: EnquiryModalDefaults = {}) => {
    setEnquiryModalDefaults(defaults);
    setEnquiryModalOpen(true);
  }, []);

  const closeEnquiryModal = useCallback(() => {
    setEnquiryModalOpen(false);
  }, []);

  const showNotice = useCallback((text: string, tone: 'neutral' | 'error' = 'neutral') => {
    setToast({ id: String(Date.now()), text, tone });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    applyThemeToDocument(state.theme);
  }, [state.theme]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Real Supabase Auth listener (fail-closed admin role check)
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    const client = supabase;
    let active = true;

    const hydrateSession = async () => {
      try {
        const { data } = await client.auth.getSession();
        const user = data.session?.user ?? null;
        if (!active) return;
        setAuthUser(user);
        const adminOk = await checkIsAdminUser(user);
        if (!active) return;
        setIsAdminAuthorized(adminOk);
      } finally {
        if (active) setAuthLoading(false);
      }
    };

    void hydrateSession();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user ?? null;
      setAuthUser(user);
      if (!user) {
        setIsAdminAuthorized(false);
        return;
      }
      void checkIsAdminUser(user).then((ok) => {
        if (active) setIsAdminAuthorized(ok);
      });
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const persist = useCallback(
    (updater: (prev: BrandState) => BrandState) => {
      setState((prev) => {
        const next = updater(prev);
        const result = saveBrandState(next);
        if (!result.ok && result.error) {
          showNotice(result.error, 'error');
        }
        return next;
      });
    },
    [showNotice]
  );

  const refreshCatalogFromBackend = useCallback(
    async (includeHidden = false) => {
      if (!supabase) return;
      setCatalogLoading(true);
      setCatalogError(null);
      try {
        const remote = await fetchSupabaseCatalog(includeHidden);
        if (remote.warnings && remote.warnings.length > 0 && includeHidden) {
          setCatalogError(remote.warnings.join(' '));
        }
        persist((prev) => ({
          ...prev,
          collections:
            remote.collections.length > 0 ? remote.collections : prev.collections,
          products:
            remote.products.length > 0 ? remote.products : prev.products,
        }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Could not sync catalog from Supabase.';
        setCatalogError(message);
        if (includeHidden) {
          showNotice(message, 'error');
        }
      } finally {
        setCatalogLoading(false);
      }
    },
    [persist, showNotice]
  );

  // Sync live public catalog on startup when Supabase is configured
  useEffect(() => {
    if (!supabase) return;
    void refreshCatalogFromBackend(isAdminAuthorized);
  }, [isAdminAuthorized, refreshCatalogFromBackend]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const titles: Record<string, string> = {
      '/': "JOG – John O' Groats | Men's Fashion & Editorial Catalogue",
      '/collections': "Collections | JOG – John O' Groats",
      '/catalogue': "Product Catalogue | JOG – John O' Groats",
      '/about': "Our Story | JOG – John O' Groats",
      '/stores': "Our Stores | JOG – John O' Groats",
      '/contact': "Contact & Enquiries | JOG – John O' Groats",
      '/account': "Customer Account | JOG – John O' Groats",
      '/privacy': "Privacy & Data Consent | JOG – John O' Groats",
      '/admin': "Admin Dashboard | JOG – John O' Groats",
    };
    const baseKey = route.segments.length ? `/${route.segments[0]}` : '/';
    document.title = titles[baseKey] ?? titles['/'];
  }, [route]);

  const navigate = useCallback((to: string) => {
    const normalized = to.startsWith('#') ? to : `#${to.startsWith('/') ? to : `/${to}`}`;
    if (window.location.hash === normalized) {
      setRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.location.hash = normalized;
  }, []);

  const submitEnquiry = useCallback(
    async (
      payload: Omit<VisitorEnquiry, 'id' | 'status' | 'createdAt'>
    ): Promise<VisitorEnquiry> => {
      let id = `enq-${Date.now().toString(36)}`;
      let reference = `JOG-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      let source: 'supabase' | 'local' = 'local';

      if (supabase) {
        const res = await submitSupabaseEnquiry({
          mobile: payload.mobile,
          email: payload.email,
          name: payload.name,
          city: payload.city,
          enquiryType: payload.enquiryType,
          subject: payload.subject,
          message: payload.message,
          productRef: payload.productRef,
          items: payload.items,
        });
        id = res.id;
        reference = res.reference;
        source = 'supabase';
      }

      const record: VisitorEnquiry = {
        ...payload,
        id,
        reference,
        status: 'New',
        createdAt: new Date().toISOString(),
        source,
      };
      persist((prev) => ({
        ...prev,
        enquiries: [record, ...prev.enquiries],
      }));
      return record;
    },
    [persist]
  );

  const updateEnquiryStatus = useCallback(
    (id: string, status: EnquiryStatus) => {
      persist((prev) => ({
        ...prev,
        enquiries: prev.enquiries.map((enq) => (enq.id === id ? { ...enq, status } : enq)),
      }));
      showNotice(`Enquiry marked as ${status}.`);
    },
    [persist, showNotice]
  );

  const deleteEnquiry = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        enquiries: prev.enquiries.filter((enq) => enq.id !== id),
      }));
      showNotice('Enquiry removed.');
    },
    [persist, showNotice]
  );

  const saveProduct = useCallback(
    async (product: Product): Promise<boolean> => {
      const normalized: Product = {
        ...product,
        images: Array.from(new Set(product.images.map((u) => u.trim()).filter(Boolean))),
        visibilityStatus: product.published ? 'active' : 'hidden',
      };
      const commitLocal = (finalProduct: Product, syncedCollection?: Collection) =>
        persist((prev) => {
          const exists = prev.products.some((item) => item.id === finalProduct.id);
          let nextCollections = prev.collections;
          if (syncedCollection) {
            const matchIdx = prev.collections.findIndex(
              (c) =>
                c.id === syncedCollection.id ||
                c.slug.toLowerCase() === syncedCollection.slug.toLowerCase() ||
                c.name.trim().toLowerCase() === syncedCollection.name.trim().toLowerCase()
            );
            nextCollections =
              matchIdx >= 0
                ? prev.collections.map((c, idx) => (idx === matchIdx ? { ...c, ...syncedCollection } : c))
                : [...prev.collections, syncedCollection];
          }
          return {
            ...prev,
            collections: nextCollections,
            products: exists
              ? prev.products.map((item) => (item.id === finalProduct.id ? finalProduct : item))
              : [
                  {
                    ...finalProduct,
                    displayOrder: finalProduct.displayOrder ?? prev.products.length + 1,
                  },
                  ...prev.products,
                ],
          };
        });

      if (supabase && isAdminAuthorized) {
        try {
          const catLower = normalized.category.trim().toLowerCase();
          const collectionHint =
            (normalized.collectionIds[0]
              ? state.collections.find((c) => c.id === normalized.collectionIds[0])
              : undefined) ??
            (catLower && catLower !== 'uncategorized'
              ? state.collections.find((c) => c.name.trim().toLowerCase() === catLower)
              : undefined);

          const synced = await upsertSupabaseProduct(normalized, collectionHint);
          const finalProduct: Product = {
            ...normalized,
            category: synced.category,
            collectionIds: synced.collectionIds,
          };
          commitLocal(finalProduct, synced.syncedCollection);
          showNotice(`Saved "${finalProduct.name}" under ${finalProduct.category}.`);
          return true;
        } catch (err) {
          showNotice(err instanceof Error ? err.message : 'Supabase product sync failed.', 'error');
          return false;
        }
      }

      commitLocal(normalized);
      showNotice(`Saved "${normalized.name}" under ${normalized.category}.`);
      return true;
    },
    [isAdminAuthorized, persist, showNotice, state.collections]
  );

  const deleteProduct = useCallback(
    async (id: string): Promise<boolean> => {
      const commitLocal = () =>
        persist((prev) => ({
          ...prev,
          products: prev.products.filter((item) => item.id !== id),
        }));

      if (supabase && isAdminAuthorized) {
        try {
          await deleteSupabaseProduct(id);
          commitLocal();
          showNotice('Product removed from catalogue.');
          return true;
        } catch (err) {
          showNotice(err instanceof Error ? err.message : 'Supabase delete failed.', 'error');
          return false;
        }
      }

      commitLocal();
      showNotice('Product removed from catalogue.');
      return true;
    },
    [isAdminAuthorized, persist, showNotice]
  );

  const reorderProducts = useCallback(
    (orderedIds: string[]) => {
      const rank = new Map(orderedIds.map((id, idx) => [id, idx + 1]));
      const commitLocal = () =>
        persist((prev) => {
          const updated = prev.products
            .map((p) => ({
              ...p,
              displayOrder: rank.get(p.id) ?? p.displayOrder ?? 999,
            }))
            .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));
          return { ...prev, products: updated };
        });

      if (supabase && isAdminAuthorized) {
        void updateSupabaseDisplayOrders('products', orderedIds)
          .then(() => {
            commitLocal();
            showNotice('Product display order updated.');
          })
          .catch((err) => {
            showNotice(err instanceof Error ? err.message : 'Failed to save product order.', 'error');
          });
        return;
      }

      commitLocal();
      showNotice('Product display order updated.');
    },
    [isAdminAuthorized, persist, showNotice]
  );

  const saveCollection = useCallback(
    async (collection: Collection): Promise<boolean> => {
      const normalized: Collection = {
        ...collection,
        displayOrder: collection.displayOrder ?? collection.sortOrder,
        sortOrder: collection.sortOrder ?? collection.displayOrder ?? 0,
      };
      const commitLocal = (finalCollection: Collection) =>
        persist((prev) => {
          const exists = prev.collections.some(
            (item) => item.id === normalized.id || item.id === finalCollection.id
          );
          return {
            ...prev,
            collections: exists
              ? prev.collections.map((item) =>
                  item.id === normalized.id || item.id === finalCollection.id
                    ? finalCollection
                    : item
                )
              : [...prev.collections, finalCollection],
          };
        });

      if (supabase && isAdminAuthorized) {
        try {
          const saved = await upsertSupabaseCollection(normalized);
          const finalCollection: Collection = {
            ...normalized,
            id: saved.id,
            slug: saved.slug,
            name: saved.name,
          };
          commitLocal(finalCollection);
          showNotice(`Saved collection "${finalCollection.name}".`);
          return true;
        } catch (err) {
          showNotice(err instanceof Error ? err.message : 'Supabase collection sync failed.', 'error');
          return false;
        }
      }

      commitLocal(normalized);
      showNotice(`Saved collection "${normalized.name}".`);
      return true;
    },
    [isAdminAuthorized, persist, showNotice]
  );

  const deleteCollection = useCallback(
    async (id: string): Promise<boolean> => {
      const commitLocal = () =>
        persist((prev) => ({
          ...prev,
          collections: prev.collections.filter((item) => item.id !== id),
        }));

      if (supabase && isAdminAuthorized) {
        try {
          await deleteSupabaseCollection(id);
          commitLocal();
          showNotice('Collection removed.');
          return true;
        } catch (err) {
          showNotice(err instanceof Error ? err.message : 'Supabase delete failed.', 'error');
          return false;
        }
      }

      commitLocal();
      showNotice('Collection removed.');
      return true;
    },
    [isAdminAuthorized, persist, showNotice]
  );

  const reorderCollections = useCallback(
    (orderedIds: string[]) => {
      const rank = new Map(orderedIds.map((id, idx) => [id, idx + 1]));
      const commitLocal = () =>
        persist((prev) => {
          const updated = prev.collections
            .map((c) => {
              const nextOrder = rank.get(c.id) ?? c.sortOrder ?? 999;
              return { ...c, sortOrder: nextOrder, displayOrder: nextOrder };
            })
            .sort((a, b) => a.sortOrder - b.sortOrder);
          return { ...prev, collections: updated };
        });

      if (supabase && isAdminAuthorized) {
        void updateSupabaseDisplayOrders('collections', orderedIds)
          .then(() => {
            commitLocal();
            showNotice('Collection display order updated.');
          })
          .catch((err) => {
            showNotice(err instanceof Error ? err.message : 'Failed to save collection order.', 'error');
          });
        return;
      }

      commitLocal();
      showNotice('Collection display order updated.');
    },
    [isAdminAuthorized, persist, showNotice]
  );

  const assignProductToCollection = useCallback(
    (productId: string, collectionId: string) => {
      const targetProd = state.products.find((p) => p.id === productId);
      const targetCol = state.collections.find((c) => c.id === collectionId);
      if (!targetProd || targetProd.collectionIds.includes(collectionId)) return;

      const isUnassigned =
        !targetProd.category.trim() ||
        targetProd.category.trim().toLowerCase() === 'uncategorized' ||
        targetProd.collectionIds.length === 0;

      const updatedProduct: Product = {
        ...targetProd,
        collectionIds: isUnassigned
          ? [collectionId, ...targetProd.collectionIds.filter((id) => id !== collectionId)]
          : [...targetProd.collectionIds, collectionId],
        category: isUnassigned ? (targetCol?.name || targetProd.category) : targetProd.category,
      };

      const commitLocal = (finalProduct: Product, syncedCollection?: Collection) =>
        persist((prev) => {
          let nextCollections = prev.collections;
          if (syncedCollection) {
            const matchIdx = prev.collections.findIndex(
              (c) =>
                c.id === syncedCollection.id ||
                c.slug.toLowerCase() === syncedCollection.slug.toLowerCase() ||
                c.name.trim().toLowerCase() === syncedCollection.name.trim().toLowerCase()
            );
            nextCollections =
              matchIdx >= 0
                ? prev.collections.map((c, idx) => (idx === matchIdx ? { ...c, ...syncedCollection } : c))
                : [...prev.collections, syncedCollection];
          }
          return {
            ...prev,
            collections: nextCollections,
            products: prev.products.map((p) => (p.id === productId ? finalProduct : p)),
          };
        });

      if (supabase && isAdminAuthorized) {
        void upsertSupabaseProduct(updatedProduct, targetCol)
          .then((synced) => {
            commitLocal(
              {
                ...updatedProduct,
                category: synced.category,
                collectionIds: synced.collectionIds,
              },
              synced.syncedCollection
            );
            showNotice(`Product assigned to ${synced.category}.`);
          })
          .catch((err) => {
            showNotice(
              err instanceof Error ? err.message : 'Failed to assign product in Supabase.',
              'error'
            );
          });
        return;
      }

      commitLocal(updatedProduct);
      showNotice('Product assigned to collection.');
    },
    [isAdminAuthorized, persist, showNotice, state.collections, state.products]
  );

  const removeProductFromCollection = useCallback(
    (productId: string, collectionId: string) => {
      const targetProd = state.products.find((p) => p.id === productId);
      if (!targetProd || !targetProd.collectionIds.includes(collectionId)) return;

      const remainingIds = targetProd.collectionIds.filter((cid) => cid !== collectionId);
      const removedCol = state.collections.find((c) => c.id === collectionId);
      const wasPrimary =
        targetProd.collectionIds[0] === collectionId ||
        (removedCol && removedCol.name.trim().toLowerCase() === targetProd.category.trim().toLowerCase());
      const nextPrimaryCol = remainingIds[0]
        ? state.collections.find((c) => c.id === remainingIds[0])
        : undefined;

      const updatedProduct: Product = {
        ...targetProd,
        collectionIds: remainingIds,
        category: wasPrimary ? (nextPrimaryCol?.name ?? 'Uncategorized') : targetProd.category,
      };

      const commitLocal = (finalProduct: Product) =>
        persist((prev) => ({
          ...prev,
          products: prev.products.map((p) => (p.id === productId ? finalProduct : p)),
        }));

      if (supabase && isAdminAuthorized) {
        void upsertSupabaseProduct(updatedProduct)
          .then((synced) => {
            commitLocal({
              ...updatedProduct,
              category: synced.category,
              collectionIds: synced.collectionIds,
            });
            showNotice('Product removed from collection.');
          })
          .catch((err) => {
            showNotice(
              err instanceof Error ? err.message : 'Failed to remove product in Supabase.',
              'error'
            );
          });
        return;
      }

      commitLocal(updatedProduct);
      showNotice('Product removed from collection.');
    },
    [isAdminAuthorized, persist, showNotice, state.collections, state.products]
  );

  const saveStore = useCallback(
    (store: StoreLocation) => {
      persist((prev) => {
        const exists = prev.stores.some((item) => item.id === store.id);
        return {
          ...prev,
          stores: exists
            ? prev.stores.map((item) => (item.id === store.id ? store : item))
            : [...prev.stores, store],
        };
      });
      showNotice(`Saved store "${store.name}".`);
    },
    [persist, showNotice]
  );

  const deleteStore = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        stores: prev.stores.filter((item) => item.id !== id),
      }));
      showNotice('Store location removed.');
    },
    [persist, showNotice]
  );

  const addUnassignedMedia = useCallback(
    (items: UnassignedMediaItem[]) => {
      persist((prev) => ({
        ...prev,
        unassignedMedia: [...items, ...prev.unassignedMedia],
      }));
    },
    [persist]
  );

  const removeUnassignedMedia = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        unassignedMedia: prev.unassignedMedia.filter((item) => item.id !== id),
      }));
    },
    [persist]
  );

  const updateSiteContent = useCallback(
    (patch: Partial<SiteContent>) => {
      persist((prev) => ({
        ...prev,
        content: { ...prev.content, ...patch },
      }));
      showNotice('Website content updated.');
    },
    [persist, showNotice]
  );

  const updateTheme = useCallback(
    (patch: Partial<ThemeSettings>) => {
      persist((prev) => ({
        ...prev,
        theme: { ...prev.theme, ...patch },
      }));
    },
    [persist]
  );

  const resetTheme = useCallback(() => {
    persist((prev) => ({
      ...prev,
      theme: DEFAULT_THEME,
    }));
    showNotice('Theme reset to Ivory Editorial default.');
  }, [persist, showNotice]);

  const resetAllData = useCallback(() => {
    const fresh = clearBrandState();
    setState(fresh);
    showNotice('Reset to initial JOG Tamil Nadu brand setup.');
  }, [showNotice]);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      return {
        ok: false,
        error: 'Supabase credentials are not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
      };
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    const user = data.user ?? null;
    setAuthUser(user);
    const adminOk = await checkIsAdminUser(user);
    setIsAdminAuthorized(adminOk);
    return { ok: true };
  }, []);

  const registerWithEmail = useCallback(
    async (email: string, password: string, fullName?: string) => {
      if (!supabase) {
        return {
          ok: false,
          error: 'Supabase credentials are not configured yet. Registration requires Supabase Auth.',
        };
      }
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: fullName?.trim() ? { full_name: fullName.trim() } : undefined,
        },
      });
      if (error) {
        return { ok: false, error: error.message };
      }
      return {
        ok: true,
        message: 'Registration submitted. Please verify your email inbox to confirm your account.',
      };
    },
    []
  );

  const signInWithGoogle = useCallback(async () => {
    if (!supabase) {
      return {
        ok: false,
        error: 'Google OAuth requires VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
      };
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}${window.location.pathname}${window.location.hash}`,
      },
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    if (!supabase) {
      return {
        ok: false,
        error: 'Password reset requires Supabase Auth (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY).',
      };
    }
    const trimmed = email.trim();
    if (!trimmed) {
      return { ok: false, error: 'Please enter your email address.' };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(trimmed, {
      redirectTo: `${window.location.origin}${window.location.pathname}#/account`,
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    return {
      ok: true,
      message: 'If an account exists for this email, a password reset link has been sent.',
    };
  }, []);

  const enterLocalSandbox = useCallback(() => {
    if (isSupabaseConfigured) return;
    setIsLocalSandbox(true);
    showNotice('Opened local preview sandbox (disconnected from Supabase).');
  }, [showNotice]);

  const logoutAdmin = useCallback(async () => {
    setIsLocalSandbox(false);
    setIsAdminAuthorized(false);
    if (supabase) {
      await supabase.auth.signOut();
    }
    setAuthUser(null);
    showNotice('Signed out cleanly.');
  }, [showNotice]);

  const signOutCustomer = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setAuthUser(null);
    setIsAdminAuthorized(false);
    showNotice('Signed out of your account.');
  }, [showNotice]);

  // Strict fail-closed: only verified Supabase admins enter admin when Supabase is configured;
  // local sandbox exists strictly when Supabase env vars are absent.
  const isAdminAuthenticated = isSupabaseConfigured
    ? Boolean(authUser && isAdminAuthorized)
    : isLocalSandbox;

  const value = useMemo<BrandContextValue>(
    () => ({
      state,
      route,
      navigate,
      toast,
      dismissToast,
      showNotice,
      enquiryModalOpen,
      enquiryModalDefaults,
      openEnquiryModal,
      closeEnquiryModal,
      submitEnquiry,
      updateEnquiryStatus,
      deleteEnquiry,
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
      addUnassignedMedia,
      removeUnassignedMedia,
      updateSiteContent,
      updateTheme,
      resetTheme,
      resetAllData,
      supabaseConnected: isSupabaseConfigured,
      catalogLoading,
      catalogError,
      authLoading,
      authUser,
      isAdminAuthorized,
      isAdminAuthenticated,
      isLocalSandbox,
      refreshCatalogFromBackend,
      signInWithEmail,
      registerWithEmail,
      signInWithGoogle,
      requestPasswordReset,
      enterLocalSandbox,
      logoutAdmin,
      signOutCustomer,
    }),
    [
      state,
      route,
      navigate,
      toast,
      dismissToast,
      showNotice,
      enquiryModalOpen,
      enquiryModalDefaults,
      openEnquiryModal,
      closeEnquiryModal,
      submitEnquiry,
      updateEnquiryStatus,
      deleteEnquiry,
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
      addUnassignedMedia,
      removeUnassignedMedia,
      updateSiteContent,
      updateTheme,
      resetTheme,
      resetAllData,
      catalogLoading,
      catalogError,
      authLoading,
      authUser,
      isAdminAuthorized,
      isAdminAuthenticated,
      isLocalSandbox,
      refreshCatalogFromBackend,
      signInWithEmail,
      registerWithEmail,
      signInWithGoogle,
      requestPasswordReset,
      enterLocalSandbox,
      logoutAdmin,
      signOutCustomer,
    ]
  );

  return <BrandContext.Provider value={value}>{children}</BrandContext.Provider>;
}

export function useBrand(): BrandContextValue {
  const ctx = useContext(BrandContext);
  if (!ctx) throw new Error('useBrand must be used inside BrandProvider');
  return ctx;
}
