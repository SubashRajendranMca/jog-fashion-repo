import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { BrandProvider, useBrand } from './context/BrandContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Toast } from './components/Toast';
import { EnquiryModal } from './components/EnquiryModal';
import { CustomerRegisterModal } from './components/CustomerRegisterModal';
import { CinematicIntro, markIntroDone, shouldPlayIntro } from './components/CinematicIntro';
import {
  CollectionTransition,
  type CollectionTransitionRect,
  type CollectionTransitionState,
} from './components/CollectionTransition';
import { SmoothScroll } from './components/motion/SmoothScroll';
import { EDITORIAL_EASE, ScrollProgressBar } from './components/motion/MotionPrimitives';
import { HomePage } from './pages/HomePage';
import { CollectionsPage } from './pages/CollectionsPage';
import { CataloguePage } from './pages/CataloguePage';
import { AboutPage } from './pages/AboutPage';
import { StoresPage } from './pages/StoresPage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { AdminPage } from './pages/AdminPage';
import { CustomerAuthPage } from './pages/CustomerAuthPage';

function AppRouter() {
  const { route, navigate, enquiryModalOpen, authUser } = useBrand();
  const [section, slug] = route.segments;

  const isAdmin = section === 'admin';
  const isAccount = section === 'account';
  const isHome = section === undefined;

  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const hash = window.location.hash.replace(/^#/, '');
    if (hash.startsWith('/admin')) return false;
    return shouldPlayIntro();
  });

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [dismissedRouteKey, setDismissedRouteKey] = useState<string | null>(null);
  const [collectionTransition, setCollectionTransition] =
    useState<CollectionTransitionState | null>(null);
  const transTimersRef = useRef<number[]>([]);

  useEffect(() => {
    if (isAdmin && showIntro) {
      markIntroDone();
      setShowIntro(false);
    }
  }, [isAdmin, showIntro]);

  useEffect(() => {
    if (showIntro) {
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }
  }, [showIntro]);

  useEffect(() => {
    return () => {
      transTimersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  // Close the register popup immediately when navigating to a different module
  useEffect(() => {
    setRegisterModalOpen(false);
    setDismissedRouteKey(null);
  }, [route.pathname]);

  // Open the customer register popup 5 seconds after opening each public module/route
  useEffect(() => {
    if (
      isAdmin ||
      isAccount ||
      authUser ||
      (showIntro && isHome) ||
      enquiryModalOpen ||
      mobileMenuOpen ||
      registerModalOpen ||
      dismissedRouteKey === route.pathname
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      setRegisterModalOpen(true);
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [
    route.pathname,
    isAdmin,
    isAccount,
    isHome,
    authUser,
    showIntro,
    enquiryModalOpen,
    mobileMenuOpen,
    registerModalOpen,
    dismissedRouteKey,
  ]);

  const handleCloseRegisterModal = useCallback(() => {
    setRegisterModalOpen(false);
    setDismissedRouteKey(route.pathname);
  }, [route.pathname]);

  const handleIntroComplete = useCallback(() => {
    document.body.style.overflow = '';
    setShowIntro(false);
  }, []);

  const handleCollectionNavigate = useCallback(
    (
      targetSlug: string,
      image?: string,
      name?: string,
      index = 0,
      sourceRect?: CollectionTransitionRect | null
    ) => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced || route.pathname === `/collections/${targetSlug}`) {
        navigate(`/collections/${targetSlug}`);
        return;
      }

      transTimersRef.current.forEach((t) => window.clearTimeout(t));
      transTimersRef.current = [];

      setCollectionTransition({
        image,
        title: name ?? targetSlug.replace(/-/g, ' '),
        indexLabel: `0${index + 1} · Collection`,
        sourceRect: sourceRect ?? null,
      });

      const navTimer = window.setTimeout(() => {
        navigate(`/collections/${targetSlug}`);
      }, 460);

      const closeTimer = window.setTimeout(() => {
        setCollectionTransition(null);
      }, 860);

      transTimersRef.current = [navTimer, closeTimer];
    },
    [navigate, route.pathname]
  );

  const renderPage = () => {
    switch (section) {
      case undefined:
        return <HomePage onCollectionNavigate={handleCollectionNavigate} />;
      case 'collections':
        return (
          <CollectionsPage
            slug={slug}
            onCollectionNavigate={handleCollectionNavigate}
          />
        );
      case 'catalogue':
        return <CataloguePage />;
      case 'products':
        return <CataloguePage productSlug={slug} />;
      case 'about':
        return <AboutPage />;
      case 'stores':
        return <StoresPage />;
      case 'contact':
        return <ContactPage />;
      case 'privacy':
        return <PrivacyPage />;
      case 'account':
        return <CustomerAuthPage />;
      case 'admin':
        return <AdminPage />;
      default:
        return <HomePage onCollectionNavigate={handleCollectionNavigate} />;
    }
  };

  const scrollLocked =
    showIntro || mobileMenuOpen || enquiryModalOpen || registerModalOpen;

  return (
    <div
      className={`flex min-h-screen flex-col ${
        isAdmin ? 'bg-[#f3f1ec] text-[#1a4331]' : 'bg-canvas text-ink'
      }`}
    >
      <SmoothScroll
        enabled={!isAdmin}
        locked={scrollLocked}
        routeKey={route.pathname}
      />

      {!isAdmin && showIntro && isHome && (
        <CinematicIntro onComplete={handleIntroComplete} />
      )}

      {!isAdmin && <CollectionTransition active={collectionTransition} />}

      {!isAdmin && <ScrollProgressBar />}
      {!isAdmin && (
        <Header
          onMobileMenuChange={setMobileMenuOpen}
          onCollectionNavigate={handleCollectionNavigate}
        />
      )}

      {/* Render route immediately with subtle entrance (eliminates blank wait-mode flash!) */}
      <div className="flex-1">
        <motion.div
          key={route.pathname}
          initial={isAdmin ? false : { opacity: 0.92 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
        >
          {renderPage()}
        </motion.div>
      </div>

      {!isAdmin && <Footer />}
      {!isAdmin && <EnquiryModal />}
      {!isAdmin && (
        <CustomerRegisterModal
          open={registerModalOpen}
          onClose={handleCloseRegisterModal}
        />
      )}
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrandProvider>
        <AppRouter />
      </BrandProvider>
    </MotionConfig>
  );
}
