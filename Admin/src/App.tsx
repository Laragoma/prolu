import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import AdminLogin from "./pages/admin_login";
import Dashboard from "./pages/admin_dashboard";
import UserManagement from "./pages/users";
import SupplierManagement from "./pages/suppliers";
import DriverManagement from "./pages/driver";
import PaymentsPage from "./pages/payments";
import TotalPayoutsPage from "./pages/total_payouts";
import RefundDetailsPage from "./pages/refund_details";
import NotificationsPage from "./pages/notifications";
import ActivityLogsPage from "./pages/activity_logs";
import AdminBookings from "./pages/admin-booking";
import ChargingStations from "./pages/ChargingStations";

import AdminLayout from "./layouts/admin_layout";
import ChargingSessions from "./screens/ChargingSessions";

// Remaining modules will be implemented later
const modules = [
  { path: "/support", title: "Complaints & Support" },
  { path: "/analytics", title: "Analytics & Reports" },
  { path: "/settings", title: "Admin Settings" },
  { path: "/profile", title: "Admin Profile" },
];

// Protected route
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isLoggedIn =
    localStorage.getItem("evconnect_admin_logged_in") === "true" ||
    sessionStorage.getItem("evconnect_admin_logged_in") === "true";

  return isLoggedIn ? <>{children}</> : <Navigate to="/" replace />;
}

// Placeholder for remaining modules
function ModulePlaceholder() {
  const location = useLocation();

  const module = modules.find(
    (item) => item.path === location.pathname
  );

  return (
    <AdminLayout>
      <div className="ev-module-placeholder">
        <h1>{module?.title ?? "Admin Module"}</h1>
        <p>
          This module will be implemented in the next development stage.
        </p>
      </div>
    </AdminLayout>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Admin Login */}
        <Route path="/" element={<AdminLogin />} />

        {/* Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* User Management */}
        <Route
          path="/users"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <UserManagement />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* Supplier Management */}
        <Route
          path="/suppliers"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <SupplierManagement />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* Driver Management */}
        <Route
          path="/driver"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <DriverManagement />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* Charging Stations Management */}
        <Route
          path="/stations"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <ChargingStations />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* Booking Management */}
        <Route
          path="/bookings"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <AdminBookings />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* Charging Sessions Management */}
        <Route
          path="/sessions"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <ChargingSessions />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* Account & Payments */}
        <Route
          path="/payments"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <PaymentsPage />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* Total Payouts Details */}
        <Route
          path="/payments/payouts"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <TotalPayoutsPage />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* Refunded Amount Details */}
        <Route
          path="/payments/refunds"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <RefundDetailsPage />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* Notifications */}
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <NotificationsPage />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* Activity Logs */}
        <Route
          path="/activity-logs"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <ActivityLogsPage />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* Remaining Admin Modules */}
        {modules.map((module) => (
          <Route
            key={module.path}
            path={module.path}
            element={
              <ProtectedRoute>
                <ModulePlaceholder />
              </ProtectedRoute>
            }
          />
        ))}

        {/* Invalid routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;