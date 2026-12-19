import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { AppLayout, PublicLayout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';

import { HomePage } from './pages/public/HomePage';
import { SubmitNeedPage } from './pages/public/SubmitNeedPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';

import { PublicSubmissionsPage } from './pages/ops/PublicSubmissionsPage';
import { AidNeedsPage } from './pages/ops/AidNeedsPage';
import { DispatchesPage } from './pages/ops/DispatchesPage';
import { DispatchesHubPage } from './pages/ops/DispatchesHubPage';
import { SupplyHubPage } from './pages/ops/SupplyHubPage';
import { ReportsPage } from './pages/ops/ReportsPage';
import { VolunteersPage } from './pages/ops/VolunteersPage';
import { AuditEventsPage } from './pages/ops/AuditEventsPage';
import { CoordinatorProfilePage } from './pages/ops/CoordinatorProfilePage';

import { PartnersAdminPage } from './pages/admin/PartnersAdminPage';
import { CoordinatorAppsPage } from './pages/admin/CoordinatorAppsPage';
import { VolunteersAdminPage } from './pages/admin/VolunteersAdminPage';
import { UsersPage } from './pages/admin/UsersPage';

import { PartnerOrgPage } from './pages/partner/PartnerOrgPage';
import { PartnerOffersPage } from './pages/partner/PartnerOffersPage';

import { VolunteerProfilePage } from './pages/volunteer/VolunteerProfilePage';
import { RequestsPage } from './pages/RequestsPage';

function DispatchesRoute() {
  const { hasRole } = useAuth();
  return hasRole('COORDINATOR') ? <DispatchesHubPage defaultTab="dispatches" /> : <DispatchesPage />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Public routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/submit-need" element={<SubmitNeedPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* Authenticated routes */}
            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<DashboardPage />} />

              {/* Coordinator only (operations) */}
              <Route
                path="/submissions"
                element={
                  <ProtectedRoute roles={['COORDINATOR']}>
                    <PublicSubmissionsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/requests"
                element={
                  <ProtectedRoute roles={['COORDINATOR']}>
                    <RequestsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/needs"
                element={
                  <ProtectedRoute roles={['COORDINATOR']}>
                    <AidNeedsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/offers"
                element={
                  <ProtectedRoute roles={['COORDINATOR']}>
                    <SupplyHubPage defaultTab="offers" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/allocations"
                element={
                  <ProtectedRoute roles={['COORDINATOR']}>
                    <SupplyHubPage defaultTab="allocations" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dispatches"
                element={
                  <ProtectedRoute roles={['COORDINATOR', 'VOLUNTEER']}>
                    <DispatchesRoute />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/delivery-proofs"
                element={
                  <ProtectedRoute roles={['COORDINATOR']}>
                    <DispatchesHubPage defaultTab="proofs" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/volunteers"
                element={
                  <ProtectedRoute roles={['COORDINATOR']}>
                    <VolunteersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/coordinator-profile"
                element={
                  <ProtectedRoute roles={['COORDINATOR']}>
                    <CoordinatorProfilePage />
                  </ProtectedRoute>
                }
              />

              {/* Coordinator & Admin governance insights */}
              <Route
                path="/reports"
                element={
                  <ProtectedRoute roles={['ADMIN', 'COORDINATOR']}>
                    <ReportsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/audit-events"
                element={
                  <ProtectedRoute roles={['ADMIN', 'COORDINATOR']}>
                    <AuditEventsPage />
                  </ProtectedRoute>
                }
              />

              {/* Admin only */}
              <Route
                path="/admin/partners"
                element={
                  <ProtectedRoute roles={['ADMIN']}>
                    <PartnersAdminPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/coordinator-apps"
                element={
                  <ProtectedRoute roles={['ADMIN']}>
                    <CoordinatorAppsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/volunteers"
                element={
                  <ProtectedRoute roles={['ADMIN']}>
                    <VolunteersAdminPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute roles={['ADMIN']}>
                    <UsersPage />
                  </ProtectedRoute>
                }
              />

              {/* Partner */}
              <Route
                path="/partner/requests"
                element={
                  <ProtectedRoute roles={['PARTNER']}>
                    <RequestsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/partner/organization"
                element={
                  <ProtectedRoute roles={['PARTNER']}>
                    <PartnerOrgPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/partner/offers"
                element={
                  <ProtectedRoute roles={['PARTNER']}>
                    <PartnerOffersPage />
                  </ProtectedRoute>
                }
              />

              {/* Volunteer */}
              <Route
                path="/volunteer/profile"
                element={
                  <ProtectedRoute roles={['VOLUNTEER']}>
                    <VolunteerProfilePage />
                  </ProtectedRoute>
                }
              />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
