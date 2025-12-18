import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppProvider, useAppContext } from "./context/AppContext";
import PublicLayout from "./layouts/PublicLayout";
import MainLayout from "./layouts/MainLayout";
import AdminLayout from "./layouts/AdminLayout";
import ProtectedRoute from "./routes/ProtectedRoute";
import Loader from "./ui/Loader";

import Home from "./components/pages/Home";
import Login from "./components/Login";
import Signup from "./components/Signup";

import Recharge from "./components/pages/Recharge";
import Plans from "./components/Plans";
import Offers from "./components/Offers";
import History from "./components/pages/History";
import Profile from "./components/pages/Profile";
import Dashboard from "./components/pages/Dashboard/Dashboard";

// Admin Pages - IMPORT ALL ADMIN COMPONENTS
import AdminDashboard from "./components/pages/Dashboard/AdminDashboard";
import UsersManagement from "./components/pages/Dashboard/UsersManagement";
import TransactionsPage from "./components/pages/Dashboard/TransactionsPage";
import OffersManagement from "./components/pages/Dashboard/OffersManagement";
import PlansManagement from "./components/pages/Dashboard/PlansManagement";
import SettingsPage from "./components/pages/Dashboard/SettingPage";

function AppRoutes() {
  const { loading } = useAppContext();

  return (
    <>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
        </Route>

        {/* Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* ADMIN ROUTES - Separate Layout */}
        <Route path="/admin" element={
          <ProtectedRoute adminOnly>
            <AdminLayout />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="plans" element={<PlansManagement />} />
          <Route path="users" element={<UsersManagement />} />
          <Route path="transactions" element={<TransactionsPage />} />
          <Route path="offers" element={<OffersManagement />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="dashboard" replace />} />
        </Route>

        {/* USER ROUTES - Regular Layout */}
        <Route element={<MainLayout />}>
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route 
            path="/plans" 
            element={
              <ProtectedRoute>
                <Plans />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/offers" 
            element={
              <ProtectedRoute>
                <Offers />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/recharge" 
            element={
              <ProtectedRoute>
                <Recharge />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/history" 
            element={
              <ProtectedRoute>
                <History />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } 
          />
        </Route>

        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/plans" />} />

        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/plans" />} />
      </Routes>

      {loading && <Loader fullScreen text="Processing..." />}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </BrowserRouter>
  );
}