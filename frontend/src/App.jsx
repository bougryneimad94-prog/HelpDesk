import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import TicketDetail from './pages/TicketDetail';
import Categories from './pages/Admin/Categories';
import Priorities from './pages/Admin/Priorities';
import Users from './pages/Admin/Users';
import Sidebar from './components/Sidebar';

const ProtectedRoute = ({ children, roleRequired }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Chargement...</div>;
  if (!user) return <Navigate to="/login" />;
  if (roleRequired && user.role !== roleRequired && user.role !== 'admin') {
    return <Navigate to="/dashboard" />;
  }
  return children;
};

const Layout = ({ children }) => (
  <div className="app-container">
    <Sidebar />
    <main className="content-wrapper">
      {children}
    </main>
  </div>
);

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
      
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <Layout><Dashboard /></Layout>
        </ProtectedRoute>
      } />

      <Route path="/tickets/:id" element={
        <ProtectedRoute>
          <Layout><TicketDetail /></Layout>
        </ProtectedRoute>
      } />

      <Route path="/admin/categories" element={
        <ProtectedRoute roleRequired="agent">
          <Layout><Categories /></Layout>
        </ProtectedRoute>
      } />

      <Route path="/admin/priorities" element={
        <ProtectedRoute roleRequired="agent">
          <Layout><Priorities /></Layout>
        </ProtectedRoute>
      } />

      <Route path="/admin/users" element={
        <ProtectedRoute roleRequired="admin">
          <Layout><Users /></Layout>
        </ProtectedRoute>
      } />

      <Route path="/" element={<Navigate to="/dashboard" />} />
      <Route path="*" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
