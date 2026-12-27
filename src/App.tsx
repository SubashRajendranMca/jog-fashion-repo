import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { BrandProvider, useBrand } from './context/BrandContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Toast } from './components/Toast';
import { ThemeDrawer } from './components/ThemePanel';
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
  const { route } = useBrand();
  const [section, slug] = route.segments;

  const isAdmin = section === 'admin';

  const renderPage = () => {
    switch (section) {
      case undefined:
        return <HomePage />;
      case 'collections':
        return <CollectionsPage slug={slug} />;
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
        return <HomePage />;
    }
  };

  return (
    <div className={`flex min-h-screen flex-col ${isAdmin ? 'bg-[#f3f1ec] text-[#1a4331]' : 'bg-canvas text-ink'}`}>
      {!isAdmin && <Header />}
      <div className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={route.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </div>
      {!isAdmin && <Footer />}
      {!isAdmin && <ThemeDrawer />}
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
