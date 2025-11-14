import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Header from './components/Header';
import UploadPage from './pages/UploadPage/UploadPage';
import ManagePage from './pages/ManagePage/ManagePage';
import EditValuesPage from './pages/EditValuesPage/EditValuesPage';
import LoginPage from './pages/LoginPage';
import LoadingSpinner from './components/LoadingSpinner';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <LoadingSpinner />;
  }
  
  return user ? <>{children}</> : <Navigate to="/login" />;
};

// Componente para rota de login (redireciona se já estiver autenticado)
const LoginRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <LoadingSpinner />;
  }
  
  return user ? <Navigate to="/" /> : <>{children}</>;
};

const AppContent: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        <Route path="/login" element={
          <LoginRoute>
            <LoginPage />
          </LoginRoute>
        } />
        <Route path="/*" element={
          <ProtectedRoute>
            <Header />
            <main>
              <Routes>
                <Route path="/" element={<UploadPage />} />
                <Route path="/manage" element={<ManagePage />} />
                <Route path="/edit" element={<EditValuesPage />} />
              </Routes>
            </main>
          </ProtectedRoute>
        } />
      </Routes>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
};

export default App;