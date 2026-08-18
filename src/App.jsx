import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation, useNavigate, Link } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ShopProvider, useShop } from './context/ShopContext';
import ScrollToTop from './components/ScrollToTop';
import SmoothScroll from './components/SmoothScroll';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import MaintenanceScreen from './components/MaintenanceScreen';
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import {
  OrderConfirmationPage,
  AboutPage,
} from './pages/SimplePages';
import OrderTrackingPage from './pages/OrderTrackingPage';
import ContactPage from './pages/ContactPage';
import CollectionsPage from './pages/CollectionsPage';
import AccountPage from './pages/AccountPage';
import { AdminLayout, AdminLoginPage } from './pages/AdminPage';
import { Flame, ShieldAlert, Lock, Settings } from 'lucide-react';

/* ── Warm up primary logo in background ──────────────────── */
const ESSENTIAL_IMAGES = [
  '/logo.png',
  '/bacground-image.png',
];

function preloadAsset(src) {
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
}

/* ── Public layout (with navbar + home-only footer + maintenance banner) ── */
function PublicLayout({ children }) {
  const location = useLocation();
  const { maintenance } = useShop();
  const isHomePage = location.pathname === '/';
  const hasBypass = localStorage.getItem('bushra_admin_bypass') === 'true' || localStorage.getItem('bushra_token');

  return (
    <>
      {maintenance?.enabled && hasBypass && (
        <div className="bg-amber-600 text-stone-950 px-4 py-2 text-xs font-semibold flex items-center justify-between z-50 sticky top-0 shadow-md">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-stone-950 animate-pulse" />
            <span>Mode Maintenance ACTIF pour les visiteurs — Vous êtes en mode prévisualisation Direction.</span>
          </div>
          <Link
            to="/admin/super-admin"
            className="px-3 py-1 bg-stone-950 text-amber-400 rounded-lg hover:bg-stone-900 transition-colors text-[11px] font-bold"
          >
            Gérer la Maintenance
          </Link>
        </div>
      )}
      <Navbar />
      {children}
      {isHomePage && <Footer />}
      <FloatingWhatsApp />
    </>
  );
}

/* ── Main App Router with Maintenance Gatekeeper ─────────── */
function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();
  const { maintenance } = useShop();
  const { user } = useAuth();
  const [bypassActive, setBypassActive] = useState(() => {
    return localStorage.getItem('bushra_admin_bypass') === 'true';
  });

  const isAdminRoute = location.pathname.startsWith('/admin');
  const isMaintenanceActive = maintenance?.enabled && !isAdminRoute && !bypassActive && user?.role !== 'admin' && user?.role !== 'superadmin';

  if (isMaintenanceActive) {
    return (
      <MaintenanceScreen
        onAdminBypass={() => {
          setBypassActive(true);
        }}
        onOpenAdminLogin={() => {
          navigate('/admin/login');
        }}
      />
    );
  }

  return (
    <Routes>
      {/* Admin routes — always available */}
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin/*" element={<AdminLayout />} />

      {/* Public routes */}
      <Route
        path="/*"
        element={
          <PublicLayout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/produits" element={<ProductsPage />} />
              <Route path="/produits/:id" element={<ProductDetailPage />} />
              <Route path="/collections" element={<CollectionsPage />} />
              <Route path="/panier" element={<CartPage />} />
              <Route path="/commande" element={<CheckoutPage />} />
              <Route path="/commande/confirmation" element={<OrderConfirmationPage />} />
              <Route path="/commande/suivi" element={<OrderTrackingPage />} />
              <Route path="/a-propos" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/compte" element={<AccountPage />} />
              {/* Fallback */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </PublicLayout>
        }
      />
    </Routes>
  );
}

export default function App() {
  useEffect(() => {
    // Light asset pre-warm only after initial page is interactive
    const timer = setTimeout(() => {
      ESSENTIAL_IMAGES.forEach(preloadAsset);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <SmoothScroll>
        <AuthProvider>
          <ShopProvider>
            <CartProvider>
              <AppContent />
            </CartProvider>
          </ShopProvider>
        </AuthProvider>
      </SmoothScroll>
    </BrowserRouter>
  );
}


function NotFound() {
  return (
    <div className="not-found">
      <div className="not-found__icon"><Flame size={64} strokeWidth={1.5} color="var(--color-amber)" /></div>
      <h1 className="not-found__title">404</h1>
      <p className="not-found__desc">Cette page n'existe pas ou a été déplacée.</p>
      <a href="/" className="btn btn--primary">Retour à l'accueil</a>
    </div>
  );
}
