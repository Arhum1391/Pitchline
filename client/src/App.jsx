import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Stage from './components/Stage';
import LoginPage from './pages/LoginPage';
import BookingsListPage from './pages/BookingsListPage';
import NewBookingPage from './pages/NewBookingPage';

function ProtectedLayout({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="boot">
        <div className="boot-ring" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app-shell">
      <Stage />
      <Navbar />
      {children}
    </div>
  );
}

function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/bookings" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/bookings"
            element={
              <ProtectedLayout>
                <BookingsListPage />
              </ProtectedLayout>
            }
          />
          <Route
            path="/bookings/new"
            element={
              <ProtectedLayout>
                <NewBookingPage />
              </ProtectedLayout>
            }
          />
          <Route path="*" element={<Navigate to="/bookings" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
