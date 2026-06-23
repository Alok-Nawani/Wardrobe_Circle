import React, { Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import useAuthStore from './store/authStore.js';
import useSocketStore from './store/socketStore.js';
import Navbar from './components/layout/Navbar.jsx';
import BottomNav from './components/layout/BottomNav.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

// Lazy-loaded pages for code splitting
const HomePage          = React.lazy(() => import('./pages/HomePage.jsx'));
const LoginPage         = React.lazy(() => import('./pages/LoginPage.jsx'));
const RegisterPage      = React.lazy(() => import('./pages/RegisterPage.jsx'));
const ListingsPage      = React.lazy(() => import('./pages/ListingsPage.jsx'));
const ListingDetailPage = React.lazy(() => import('./pages/ListingDetailPage.jsx'));
const CreateListingPage = React.lazy(() => import('./pages/CreateListingPage.jsx'));
const MyRentalsPage     = React.lazy(() => import('./pages/MyRentalsPage.jsx'));
const ProfilePage       = React.lazy(() => import('./pages/ProfilePage.jsx'));
const ChatPage          = React.lazy(() => import('./pages/ChatPage.jsx'));
const WishlistPage      = React.lazy(() => import('./pages/WishlistPage.jsx'));
const AdminDashboardPage = React.lazy(() => import('./pages/AdminDashboardPage.jsx'));
const DigitalClosetPage  = React.lazy(() => import('./pages/DigitalClosetPage.jsx'));
const AIStylistPage      = React.lazy(() => import('./pages/AIStylistPage.jsx'));
const ShopPage           = React.lazy(() => import('./pages/ShopPage.jsx'));

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
  </div>
);

export default function App() {
  const { isAuth, fetchMe, accessToken } = useAuthStore();
  const { connect, disconnect } = useSocketStore();

  useEffect(() => {
    fetchMe();
  }, []);

  useEffect(() => {
    if (isAuth && accessToken) {
      connect(accessToken);
    } else {
      disconnect();
    }
  }, [isAuth, accessToken]);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#27272a',
            color: '#ffffff',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '12px',
          },
        }}
      />
      <main className="pt-16 pb-16">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route element={
              <>
                <Navbar />
                <Outlet />
                <BottomNav />
              </>
            }>
              <Route path="/"             element={<HomePage />} />
              <Route path="/login"        element={<LoginPage />} />
              <Route path="/register"     element={<RegisterPage />} />
              <Route path="/listings"     element={<ListingsPage />} />
              <Route path="/listings/:id" element={<ListingDetailPage />} />
              <Route path="/users/:id"    element={<ProfilePage />} />

              {/* Protected Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/create-listing" element={<CreateListingPage />} />
                <Route path="/my-rentals"     element={<MyRentalsPage />} />
                <Route path="/messages"       element={<ChatPage />} />
                <Route path="/messages/:rentalId" element={<ChatPage />} />
                <Route path="/wishlist"       element={<WishlistPage />} />
                <Route path="/profile"        element={<ProfilePage />} />
                <Route path="/digital-twin"   element={<DigitalClosetPage />} />
                <Route path="/ai-stylist"     element={<AIStylistPage />} />
                <Route path="/shop"           element={<ShopPage />} />
              </Route>
            </Route>

            {/* Admin Routes */}
            <Route element={<ProtectedRoute requiredRole="admin" />}>
              <Route path="/admin" element={<AdminDashboardPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
    </BrowserRouter>
  );
}
