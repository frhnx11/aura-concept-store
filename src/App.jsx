import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import './styles/layout.css';
import './styles/home.css';
import './styles/shop.css';
import './styles/product.css';
import './styles/pages.css';
import { A11yProvider } from './store/A11yContext.jsx';
import { UIProvider, useUI } from './store/UIContext.jsx';
import { ShopProvider } from './store/ShopContext.jsx';
import { MotionProvider } from './store/MotionContext.jsx';
import { TransitionProvider, Cursor } from './components/Motion.jsx';
import Header from './components/Header.jsx';
import Footer, { Toast } from './components/Footer.jsx';
import FullMenu from './components/FullMenu.jsx';
import SearchOverlay from './components/SearchOverlay.jsx';
import BagDrawer from './components/BagDrawer.jsx';
import { QuickView, SizeChartModal, VirtualFitModal } from './components/ProductModals.jsx';
import { A11yFab, A11yPanel, CvdFilters, ReadingGuide, useShortcuts } from './components/Accessibility.jsx';
import Home from './pages/Home.jsx';

const Shop = lazy(() => import('./pages/Shop.jsx'));
const Product = lazy(() => import('./pages/Product.jsx'));
const Collections = lazy(() => import('./pages/Collections.jsx'));
const Collection = lazy(() => import('./pages/Collection.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const Films = lazy(() => import('./pages/Films.jsx'));
const Checkout = lazy(() => import('./pages/Checkout.jsx'));
const Wishlist = lazy(() => import('./pages/Wishlist.jsx'));
const Credits = lazy(() => import('./pages/Credits.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

function Shell() {
  const { overlay } = useUI();
  useShortcuts();
  return (
    <MotionProvider locked={!!overlay}>
      <TransitionProvider>
        <a href="#main" className="skip-link">Skip to content</a>
        <Header />
        <main id="main" tabIndex={-1}>
          <Suspense fallback={<div className="page-loading" aria-busy="true" />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/product/:id" element={<Product />} />
              <Route path="/collections" element={<Collections />} />
              <Route path="/collections/:id" element={<Collection />} />
              <Route path="/about" element={<About />} />
              <Route path="/films" element={<Films />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/wishlist" element={<Wishlist />} />
              <Route path="/credits" element={<Credits />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
        <FullMenu />
        <SearchOverlay />
        <BagDrawer />
        <QuickView />
        <SizeChartModal />
        <VirtualFitModal />
        <A11yPanel />
        <A11yFab />
        <Toast />
        <Cursor />
        <ReadingGuide />
        <CvdFilters />
      </TransitionProvider>
    </MotionProvider>
  );
}

export default function App() {
  return (
    <A11yProvider>
      <UIProvider>
        <ShopProvider>
          <Shell />
        </ShopProvider>
      </UIProvider>
    </A11yProvider>
  );
}
