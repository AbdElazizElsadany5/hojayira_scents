import { useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import { LanguageProvider } from './context/LanguageContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import CareModal from './components/CareModal';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboardPage from './pages/AdminDashboardPage';

const ToastBanner = () => {
  const { toast } = useCart();
  if (!toast) return null;
  return (
    <div className="fixed bottom-6 right-6 z-[130] bg-burgundy-dark text-white px-5 py-3 rounded-full border border-gold-accent/40 shadow-2xl text-xs font-semibold animate-bounce">
      {toast}
    </div>
  );
};

const AppShell = () => {
  const [careModal, setCareModal] = useState({ open: false, tab: 'shipping' });
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  const openCare = (tab) => setCareModal({ open: true, tab });

  return (
    <div className="min-h-screen flex flex-col bg-rose-bg text-ink-dark">
      {!isAdminRoute && <Navbar />}
      <CartDrawer />
      <CareModal
        isOpen={careModal.open}
        initialTab={careModal.tab}
        onClose={() => setCareModal((prev) => ({ ...prev, open: false }))}
      />
      <ToastBanner />

      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailsPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <CheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminRequired>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>

      {!isAdminRoute && <Footer onOpenCare={openCare} />}
    </div>
  );
};

function App() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();

  const content = (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <CartProvider>
            <AppShell />
          </CartProvider>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );

  if (googleClientId) {
    return <GoogleOAuthProvider clientId={googleClientId}>{content}</GoogleOAuthProvider>;
  }
  return content;
}

export default App;
