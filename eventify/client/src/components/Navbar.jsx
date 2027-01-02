import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Icon from './Icon.jsx';

export default function Navbar() {
  const { user, loading, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="logo">
          <span className="logo-mark">E</span>
          <span>Eventify</span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end>
            Explore
          </NavLink>
          {user && (user.role === 'user' || user.role === 'admin') && (
            <NavLink to="/bookings">My bookings</NavLink>
          )}
          {user && user.role === 'organizer' && (
            <NavLink to="/organizer">Organizer</NavLink>
          )}
          {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
        </nav>

        <div className="nav-actions">
          {loading ? null : user ? (
            <>
              <span className="nav-user">
                <Icon name="user" size={16} />
                {user.name.split(' ')[0]}
              </span>
              <button type="button" className="btn btn-ghost btn-sm" onClick={logout}>
                <Icon name="logout" size={16} />
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link className="btn btn-ghost btn-sm" to="/login">
                Sign in
              </Link>
              <Link className="btn btn-primary btn-sm" to="/login?mode=register">
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}