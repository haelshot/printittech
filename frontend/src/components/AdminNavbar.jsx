import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const AdminNavbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/admin" className="flex items-center" style={{ gap: '0.5rem' }}>
            <div
              style={{
                backgroundColor: '#C4161C',
                color: 'white',
                padding: '4px 12px',
                borderRadius: '6px',
                fontWeight: 'bold',
                fontSize: '18px'
              }}
            >
              Gi
            </div>
            <span style={{ fontWeight: 'bold', fontSize: '18px', color: '#121212' }}>
              GET-IT <span style={{ color: '#C4161C' }}>PRINT</span>
              <span style={{ fontSize: '14px', color: '#666', marginLeft: '8px' }}>Admin</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <Link
              to="/admin"
              className="font-medium transition-colors"
              style={{ color: '#121212' }}
              onMouseEnter={(e) => e.target.style.color = '#C4161C'}
              onMouseLeave={(e) => e.target.style.color = '#121212'}
            >
              Dashboard
            </Link>
            <Link
              to="/admin/orders"
              className="font-medium transition-colors"
              style={{ color: '#121212' }}
              onMouseEnter={(e) => e.target.style.color = '#C4161C'}
              onMouseLeave={(e) => e.target.style.color = '#121212'}
            >
              Orders
            </Link>
            <Link
              to="/admin/offline-orders"
              className="font-medium transition-colors"
              style={{ color: '#121212' }}
              onMouseEnter={(e) => e.target.style.color = '#C4161C'}
              onMouseLeave={(e) => e.target.style.color = '#121212'}
            >
              Offline Orders
            </Link>
            <Link
              to="/admin/products"
              className="font-medium transition-colors"
              style={{ color: '#121212' }}
              onMouseEnter={(e) => e.target.style.color = '#C4161C'}
              onMouseLeave={(e) => e.target.style.color = '#121212'}
            >
              Products
            </Link>
            <Link
              to="/admin/notifications"
              className="font-medium transition-colors"
              style={{ color: '#121212' }}
              onMouseEnter={(e) => e.target.style.color = '#C4161C'}
              onMouseLeave={(e) => e.target.style.color = '#121212'}
            >
              Notifications
            </Link>
          </div>

          {/* User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            <span style={{ fontSize: '14px', color: '#666' }}>
              {user?.email}
            </span>
            <button
              onClick={handleLogout}
              className="font-medium transition-colors"
              style={{
                color: '#121212',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: 'inherit'
              }}
              onMouseEnter={(e) => e.target.style.color = '#C4161C'}
              onMouseLeave={(e) => e.target.style.color = '#121212'}
            >
              Logout
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden focus:outline-none"
            style={{ color: '#121212' }}
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 space-y-3">
            <Link
              to="/admin"
              className="block transition-colors"
              style={{ color: '#121212' }}
              onClick={() => setIsMenuOpen(false)}
            >
              Dashboard
            </Link>
            <Link
              to="/admin/orders"
              className="block transition-colors"
              style={{ color: '#121212' }}
              onClick={() => setIsMenuOpen(false)}
            >
              Orders
            </Link>
            <Link
              to="/admin/offline-orders"
              className="block transition-colors"
              style={{ color: '#121212' }}
              onClick={() => setIsMenuOpen(false)}
            >
              Offline Orders
            </Link>
            <Link
              to="/admin/products"
              className="block transition-colors"
              style={{ color: '#121212' }}
              onClick={() => setIsMenuOpen(false)}
            >
              Products
            </Link>
            <Link
              to="/admin/notifications"
              className="block transition-colors"
              style={{ color: '#121212' }}
              onClick={() => setIsMenuOpen(false)}
            >
              Notifications
            </Link>
            <div style={{
              paddingTop: '12px',
              borderTop: '1px solid #E6E6E6',
              fontSize: '14px',
              color: '#666'
            }}>
              {user?.email}
            </div>
            <button
              onClick={() => {
                setIsMenuOpen(false);
                handleLogout();
              }}
              className="block font-medium transition-colors text-left w-full"
              style={{
                color: '#121212',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: 'inherit',
                padding: 0
              }}
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default AdminNavbar;
