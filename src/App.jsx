import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { AuthProvider } from '@/context/AuthContext';
import { LocationProvider } from '@/context/LocationContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { ToastProvider } from '@/context/ToastContext';
import { ForgotPasswordPage, LoginPage, RegisterPage } from '@/pages/customer/AuthPages';
import { BusinessDetailPage } from '@/pages/customer/BusinessDetailPage';
import { DiscoverPage } from '@/pages/customer/DiscoverPage';
import { LandingPage } from '@/pages/customer/LandingPage';
import { MapExplorerPage } from '@/pages/customer/MapExplorerPage';
import { OfferDetailPage } from '@/pages/customer/OfferDetailPage';
import { ProfilePage } from '@/pages/customer/ProfilePage';
import { SavedPage } from '@/pages/customer/SavedPage';
import { VideosFeedPage } from '@/pages/customer/VideosFeedPage';
import { MerchantAnalyticsPage } from '@/pages/merchant/MerchantAnalyticsPage';
import { MerchantBusinessPage } from '@/pages/merchant/MerchantBusinessPage';
import { MerchantOffersPage } from '@/pages/merchant/MerchantOffersPage';
import { MerchantOverviewPage } from '@/pages/merchant/MerchantOverviewPage';
import { MerchantSubscriptionPage } from '@/pages/merchant/MerchantSubscriptionPage';
import { MerchantVideosPage } from '@/pages/merchant/MerchantVideosPage';
import { AdminAuditPage } from '@/pages/admin/AdminAuditPage';
import { AdminModerationPage } from '@/pages/admin/AdminModerationPage';
import { AdminOverviewPage } from '@/pages/admin/AdminOverviewPage';
import { AdminPlansPage } from '@/pages/admin/AdminPlansPage';
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage';
import { AdminVerificationsPage } from '@/pages/admin/AdminVerificationsPage';

export const AppRoutes = () => (
  <AppShell>
    <Routes>
      {/* Customer Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/discover" element={<DiscoverPage />} />
      <Route path="/videos" element={<VideosFeedPage />} />
      <Route path="/map" element={<MapExplorerPage />} />
      <Route path="/businesses/:businessId" element={<BusinessDetailPage />} />
      <Route path="/offers/:offerId" element={<OfferDetailPage />} />
      <Route path="/saved" element={<SavedPage />} />
      <Route path="/profile" element={<ProfilePage />} />

      {/* Auth Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      {/* Merchant Routes */}
      <Route path="/merchant" element={<MerchantOverviewPage />} />
      <Route path="/merchant/business" element={<MerchantBusinessPage />} />
      <Route path="/merchant/offers" element={<MerchantOffersPage />} />
      <Route path="/merchant/videos" element={<MerchantVideosPage />} />
      <Route path="/merchant/analytics" element={<MerchantAnalyticsPage />} />
      <Route path="/merchant/subscription" element={<MerchantSubscriptionPage />} />

      {/* Admin Routes */}
      <Route path="/admin" element={<AdminOverviewPage />} />
      <Route path="/admin/verifications" element={<AdminVerificationsPage />} />
      <Route path="/admin/moderation" element={<AdminModerationPage />} />
      <Route path="/admin/users" element={<AdminUsersPage />} />
      <Route path="/admin/plans" element={<AdminPlansPage />} />
      <Route path="/admin/audit" element={<AdminAuditPage />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </AppShell>
);

export const App = () => (
  <ThemeProvider>
    <ToastProvider>
      <AuthProvider>
        <LocationProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </LocationProvider>
      </AuthProvider>
    </ToastProvider>
  </ThemeProvider>
);

export default App;
