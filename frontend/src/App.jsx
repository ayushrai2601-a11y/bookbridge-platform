import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import ProtectedRoute from './components/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import DigitalLibrary from './pages/DigitalLibrary';
import BookDetail from './pages/BookDetail';
import UserDashboard from './pages/UserDashboard';
import DonateBook from './pages/DonateBook';
import Borrowings from './pages/Borrowings';
import ExchangeMarket from './pages/ExchangeMarket';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';

import AdminOverview from './pages/admin/AdminOverview';
import AdminBooks from './pages/admin/AdminBooks';
import AdminCirculation from './pages/admin/AdminCirculation';
import AdminDonations from './pages/admin/AdminDonations';
import AdminExchanges from './pages/admin/AdminExchanges';
import AdminCategories from './pages/admin/AdminCategories';
import AdminUsers from './pages/admin/AdminUsers';

function AdaptiveLayout() {
  const { isAuthenticated, loading } = useAuth();
  if (!loading && isAuthenticated) {
    return <DashboardLayout />;
  }
  return <PublicLayout />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <Routes>
            {/* Public Website Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
            </Route>

            {/* Publicly viewable, upgrades to Sidebar Dashboard when signed in */}
            <Route element={<AdaptiveLayout />}>
              <Route path="/library" element={<DigitalLibrary />} />
              <Route path="/library/:id" element={<BookDetail />} />
              <Route path="/exchange" element={<ExchangeMarket />} />
            </Route>

            {/* Authenticated Member / Staff Workspace */}
            <Route
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<UserDashboard />} />
              <Route path="/borrowings" element={<Borrowings />} />
              <Route path="/donations" element={<DonateBook />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/profile" element={<Profile />} />
            </Route>

            {/* Librarian & Admin Operations */}
            <Route
              element={
                <ProtectedRoute allowedRoles={['admin', 'librarian']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/admin" element={<AdminOverview />} />
              <Route path="/admin/books" element={<AdminBooks />} />
              <Route path="/admin/circulation" element={<AdminCirculation />} />
              <Route path="/admin/donations" element={<AdminDonations />} />
              <Route path="/admin/exchanges" element={<AdminExchanges />} />
              <Route path="/admin/categories" element={<AdminCategories />} />
            </Route>

            {/* Admin-Only Routes */}
            <Route
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/admin/users" element={<AdminUsers />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
