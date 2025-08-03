import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './hooks/useAuth';
import Navbar from './components/Navbar';
import LoginView from './components/views/LoginView';
import RegisterView from './components/views/RegisterView';
import DashboardView from './components/views/DashboardView';
import EarnCoinsView from './components/views/EarnCoinsView';
import AdminView from './components/views/AdminView';

const PrivateRoute: React.FC<{ children: React.ReactNode, adminOnly?: boolean }> = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex justify-center items-center h-screen"><p>Loading...</p></div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }
  
  if(adminOnly && user.role !== 'admin') {
    return <Navigate to="/dashboard" />;
  }

  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
    const { user, loading } = useAuth();
    if (loading) {
        return <div className="flex justify-center items-center h-screen"><p>Loading session...</p></div>;
    }
    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <main className="container mx-auto px-4 py-8">
                <Routes>
                    <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <LoginView />} />
                    <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <RegisterView />} />
                    <Route path="/dashboard" element={<PrivateRoute><DashboardView /></PrivateRoute>} />
                    <Route path="/earn" element={<PrivateRoute><EarnCoinsView /></PrivateRoute>} />
                    <Route path="/admin" element={<PrivateRoute adminOnly={true}><AdminView /></PrivateRoute>} />
                    <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
                </Routes>
            </main>
        </div>
    );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AuthProvider>
  );
};

export default App;