import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import StoreOwnerLogin from './pages/StoreOwnerLogin';
import LicenseActivation from './pages/LicenseActivation';
import OwnerDashboard from './pages/OwnerDashboard';
import ProductsPage from './pages/ProductsPage';
import StatisticsPage from './pages/StatisticsPage';

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Admin */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={
          <ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>
        } />

        {/* Store Owner */}
        <Route path="/login" element={<StoreOwnerLogin />} />
        <Route path="/activate" element={<LicenseActivation />} />
        <Route path="/dashboard" element={
          <ProtectedRoute role="owner"><OwnerDashboard /></ProtectedRoute>
        } />
        <Route path="/products" element={
          <ProtectedRoute role="owner"><ProductsPage /></ProtectedRoute>
        } />
        <Route path="/statistics" element={
          <ProtectedRoute role="owner"><StatisticsPage /></ProtectedRoute>
        } />

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthProvider>
  );
}
