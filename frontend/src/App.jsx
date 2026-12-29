import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import RequireRole from './components/RequireRole';
import LoginPage from './pages/LoginPage';
import LandingPage from './pages/LandingPage';
import CommandCenterPage from './pages/CommandCenterPage';
import MarketplacePreviewPage from './pages/MarketplacePreviewPage';

const AccountSecurityPage = lazy(() => import('./pages/AccountSecurityPage'));
const ProgressPage = lazy(() => import('./pages/ProgressPage'));
const AssetDetailPage = lazy(() => import('./pages/AssetDetailPage'));
const InvestmentsPage = lazy(() => import('./pages/InvestmentsPage'));
const MyVehiclesPage = lazy(() => import('./pages/MyVehiclesPage'));
const OperationsPage = lazy(() => import('./pages/OperationsPage'));
const TransfersPage = lazy(() => import('./pages/TransfersPage'));
const ReportsAuditPage = lazy(() => import('./pages/ReportsAuditPage'));
const AdminStudioPage = lazy(() => import('./pages/AdminStudioPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));

function PageFallback() {
  return <div className="h-64 rounded-3xl bg-white border border-slate-200 animate-pulse" />;
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<LandingPage />} />
            <Route
              path="/about"
              element={
                <Suspense fallback={<PageFallback />}>
                  <AboutPage />
                </Suspense>
              }
            />
            <Route
              path="/terms"
              element={
                <Suspense fallback={<PageFallback />}>
                  <TermsPage />
                </Suspense>
              }
            />
            <Route
              path="/privacy"
              element={
                <Suspense fallback={<PageFallback />}>
                  <PrivacyPage />
                </Suspense>
              }
            />
            <Route
              path="/contact"
              element={
                <Suspense fallback={<PageFallback />}>
                  <ContactPage />
                </Suspense>
              }
            />
            <Route
              path="/*"
              element={
                <Layout>
                  <Suspense fallback={<PageFallback />}>
                    <Routes>
                      <Route
                        path="/progress"
                        element={
                          <RequireRole allowedRoles={['ADMIN']}>
                            <ProgressPage />
                          </RequireRole>
                        }
                      />
                      <Route
                        path="/account"
                        element={
                          <RequireRole allowedRoles={['ADMIN', 'OWNER', 'INVESTOR', 'OPERATOR']}>
                            <AccountSecurityPage />
                          </RequireRole>
                        }
                      />
                      <Route path="/command-center" element={<CommandCenterPage />} />
                      <Route path="/marketplace" element={<MarketplacePreviewPage />} />
                      <Route path="/marketplace/:id" element={<AssetDetailPage />} />
                      <Route
                        path="/investments"
                        element={
                          <RequireRole allowedRoles={['ADMIN', 'INVESTOR']}>
                            <InvestmentsPage />
                          </RequireRole>
                        }
                      />
                      <Route
                        path="/my-vehicles"
                        element={
                          <RequireRole allowedRoles={['ADMIN', 'OWNER']}>
                            <MyVehiclesPage />
                          </RequireRole>
                        }
                      />
                      <Route
                        path="/operations"
                        element={
                          <RequireRole allowedRoles={['ADMIN', 'OWNER', 'OPERATOR']}>
                            <OperationsPage />
                          </RequireRole>
                        }
                      />
                      <Route path="/transfers" element={<TransfersPage />} />
                      <Route
                        path="/reports"
                        element={
                          <RequireRole allowedRoles={['ADMIN', 'OWNER', 'INVESTOR', 'OPERATOR']}>
                            <ReportsAuditPage />
                          </RequireRole>
                        }
                      />
                      <Route
                        path="/admin"
                        element={
                          <RequireRole allowedRoles={['ADMIN']}>
                            <AdminStudioPage />
                          </RequireRole>
                        }
                      />
                      <Route path="*" element={<Navigate to="/command-center" replace />} />
                    </Routes>
                  </Suspense>
                </Layout>
              }
            />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}
