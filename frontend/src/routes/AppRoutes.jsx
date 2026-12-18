import { Route, Routes } from 'react-router-dom'
import PublicLayout from '../components/layout/PublicLayout'
import DashboardLayout from '../layouts/DashboardLayout'
import AdminDashboardPage from '../pages/admin/AdminDashboardPage'
import AuditLogsPage from '../pages/admin/AuditLogsPage'
import CoordinatorApplicationsPage from '../pages/admin/CoordinatorApplicationsPage'
import PartnerVerificationPage from '../pages/admin/PartnerVerificationPage'
import UserManagementPage from '../pages/admin/UserManagementPage'
import LoginPage from '../pages/auth/LoginPage'
import RegisterPage from '../pages/auth/RegisterPage'
import ActivityTimelinePage from '../pages/coordinator/ActivityTimelinePage'
import AidNeedsPage from '../pages/coordinator/AidNeedsPage'
import AllocationWorkspacePage from '../pages/coordinator/AllocationWorkspacePage'
import CoordinatorApprovalGate from '../pages/coordinator/CoordinatorApprovalGate'
import CoordinatorDashboardPage from '../pages/coordinator/CoordinatorDashboardPage'
import CoordinatorProfilePage from '../pages/coordinator/CoordinatorProfilePage'
import DeliveryVerificationPage from '../pages/coordinator/DeliveryVerificationPage'
import DispatchTrackingPage from '../pages/coordinator/DispatchTrackingPage'
import FulfilmentReportsPage from '../pages/coordinator/FulfilmentReportsPage'
import PublicSubmissionsPage from '../pages/coordinator/PublicSubmissionsPage'
import ResourceCataloguePage from '../pages/coordinator/ResourceCataloguePage'
import NotFoundPage from '../pages/NotFoundPage'
import PartnerAllocationsPage from '../pages/partner/PartnerAllocationsPage'
import PartnerDashboardPage from '../pages/partner/PartnerDashboardPage'
import PartnerOffersPage from '../pages/partner/PartnerOffersPage'
import PartnerOverviewPage from '../pages/partner/PartnerOverviewPage'
import PartnerProfilePage from '../pages/partner/PartnerProfilePage'
import PartnerVerificationStatusPage from '../pages/partner/PartnerVerificationStatusPage'
import PublicHomePage from '../pages/public/PublicHomePage'
import VolunteerAvailabilityPage from '../pages/volunteer/VolunteerAvailabilityPage'
import VolunteerDashboardPage from '../pages/volunteer/VolunteerDashboardPage'
import VolunteerDeliveriesPage from '../pages/volunteer/VolunteerDeliveriesPage'
import VolunteerProfilePage from '../pages/volunteer/VolunteerProfilePage'
import VolunteerTasksPage from '../pages/volunteer/VolunteerTasksPage'
import ProtectedRoute from './ProtectedRoute'

/**
 * Role-based React Router configuration matching all 4 roles and public portal.
 */
function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<PublicHomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['COORDINATOR']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/coordinator/profile" element={<CoordinatorProfilePage />} />
          <Route element={<CoordinatorApprovalGate />}>
            <Route path="/coordinator" element={<CoordinatorDashboardPage />} />
            <Route path="/coordinator/needs" element={<AidNeedsPage />} />
            <Route path="/coordinator/submissions" element={<PublicSubmissionsPage />} />
            <Route path="/coordinator/catalogue" element={<ResourceCataloguePage />} />
            <Route path="/coordinator/allocations" element={<AllocationWorkspacePage />} />
            <Route path="/coordinator/dispatches" element={<DispatchTrackingPage />} />
            <Route
              path="/coordinator/delivery-verification"
              element={<DeliveryVerificationPage />}
            />
            <Route path="/coordinator/reports" element={<FulfilmentReportsPage />} />
            <Route path="/coordinator/timeline" element={<ActivityTimelinePage />} />
          </Route>
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['PARTNER']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/partner" element={<PartnerOverviewPage />} />
          <Route path="/partner/organization" element={<PartnerDashboardPage />} />
          <Route path="/partner/verification" element={<PartnerVerificationStatusPage />} />
          <Route path="/partner/offers" element={<PartnerOffersPage />} />
          <Route path="/partner/allocations" element={<PartnerAllocationsPage />} />
          <Route path="/partner/profile" element={<PartnerProfilePage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['VOLUNTEER']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/volunteer" element={<VolunteerDashboardPage />} />
          <Route path="/volunteer/tasks" element={<VolunteerTasksPage />} />
          <Route path="/volunteer/deliveries" element={<VolunteerDeliveriesPage />} />
          <Route path="/volunteer/availability" element={<VolunteerAvailabilityPage />} />
          <Route path="/volunteer/profile" element={<VolunteerProfilePage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/users" element={<UserManagementPage />} />
          <Route path="/admin/partners" element={<PartnerVerificationPage />} />
          <Route path="/admin/coordinators" element={<CoordinatorApplicationsPage />} />
          <Route path="/admin/audit" element={<AuditLogsPage />} />
        </Route>
      </Route>

      <Route element={<PublicLayout />}>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default AppRoutes
