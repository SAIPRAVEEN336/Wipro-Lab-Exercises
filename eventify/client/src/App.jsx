import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import EventDetail from './pages/EventDetail.jsx';
import Auth from './pages/Auth.jsx';
import Bookings from './pages/Bookings.jsx';
import OrganizerDashboard from './pages/OrganizerDashboard.jsx';
import OrganizerEventForm from './pages/OrganizerEventForm.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import { useAuth } from './context/AuthContext.jsx';

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="page-loader">
        <span className="spinner" />
        <p>Loading...</p>
      </div>
    );
  }

  if (!user) {
    const next = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/login?next=${next}`} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default function App() {
  return (
    <div className="app">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/events/:id" element={<EventDetail />} />
          <Route path="/login" element={<Auth />} />
          <Route
            path="/bookings"
            element={
              <ProtectedRoute roles={['user', 'admin']}>
                <Bookings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/organizer"
            element={
              <ProtectedRoute roles={['organizer']}>
                <OrganizerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/organizer/new"
            element={
              <ProtectedRoute roles={['organizer']}>
                <OrganizerEventForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/organizer/:id/edit"
            element={
              <ProtectedRoute roles={['organizer']}>
                <OrganizerEventForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <div>
            <div className="footer-logo">
              <span className="logo-mark">E</span>
              <span>Eventify</span>
            </div>
            <p>Event management and ticket booking, end to end.</p>
          </div>
          <div className="footer-links">
            <Link to="/">Explore events</Link>
            <Link to="/login?mode=register">Get started</Link>
            <span>Demo checkout · No real payments</span>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>Built as a full-stack event management project.</span>
          <span>Demo accounts are provided for testing.</span>
        </div>
      </footer>
    </div>
  );
}