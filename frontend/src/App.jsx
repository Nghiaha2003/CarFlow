import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import RequireRole from './components/RequireRole';
import LoginPage from './pages/LoginPage';
import LandingPage from './pages/LandingPage';
import AccountSecurityPage from './pages/AccountSecurityPage';
import ProgressPage from './pages/ProgressPage';
import CommandCenterPage from './pages/CommandCenterPage';
import MarketplacePreviewPage from './pages/MarketplacePreviewPage';
import AssetDetailPage from './pages/AssetDetailPage';
import InvestmentsPage from './pages/InvestmentsPage';
import MyVehiclesPage from './pages/MyVehiclesPage';
import OperationsPage from './pages/OperationsPage';
import TransfersPage from './pages/TransfersPage';
import ReportsAuditPage from './pages/ReportsAuditPage';
import AdminStudioPage from './pages/AdminStudioPage';

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<LandingPage />} />
            <Route
              path="/*"
              element={
                <Layout>
                  <Routes>
                    <Route path="/progress" element={<RequireRole allowedRoles={['ADMIN']}><ProgressPage /></RequireRole>} />
                    <Route path="/account" element={<RequireRole allowedRoles={['ADMIN', 'OWNER', 'INVESTOR', 'OPERATOR']}><AccountSecurityPage /></RequireRole>} />
                    <Route path="/command-center" element={<CommandCenterPage />} />
                    <Route path="/marketplace" element={<MarketplacePreviewPage />} />
                    <Route path="/marketplace/:id" element={<AssetDetailPage />} />
                    <Route path="/investments" element={<RequireRole allowedRoles={['ADMIN', 'INVESTOR']}><InvestmentsPage /></RequireRole>} />
                    <Route path="/my-vehicles" element={<RequireRole allowedRoles={['ADMIN', 'OWNER']}><MyVehiclesPage /></RequireRole>} />
                    <Route path="/operations" element={<RequireRole allowedRoles={['ADMIN', 'OWNER', 'OPERATOR']}><OperationsPage /></RequireRole>} />
                    <Route path="/transfers" element={<TransfersPage />} />
                    <Route path="/reports" element={<RequireRole allowedRoles={['ADMIN', 'OWNER', 'INVESTOR', 'OPERATOR']}><ReportsAuditPage /></RequireRole>} />
                    <Route path="/admin" element={<RequireRole allowedRoles={['ADMIN']}><AdminStudioPage /></RequireRole>} />
                    <Route path="*" element={<Navigate to="/command-center" replace />} />
                  </Routes>
                </Layout>
              }
            />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}
