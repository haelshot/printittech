import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center" style={{ gap: '0.5rem' }}>
            <div
              style={{
                backgroundColor: '#C4161C',
                color: 'white',
                padding: '0.25rem 0.75rem',
                borderRadius: '0.375rem',
                fontWeight: 'bold',
                fontSize: '1.25rem',
                display: 'inline-block'
              }}
            >
              Gi
            </div>
            <span style={{ fontWeight: 'bold', fontSize: '1.25rem', color: '#121212' }}>
              GET-IT <span style={{ color: '#C4161C' }}>PRINT</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              to="/"
              className="transition-colors"
              style={{ color: '#121212' }}
              onMouseEnter={(e) => e.target.style.color = '#C4161C'}
              onMouseLeave={(e) => e.target.style.color = '#121212'}
            >
              Home
            </Link>
            <Link
              to="/services"
              className="transition-colors"
              style={{ color: '#121212' }}
              onMouseEnter={(e) => e.target.style.color = '#C4161C'}
              onMouseLeave={(e) => e.target.style.color = '#121212'}
            >
              Services
            </Link>
            <Link
              to="/#contact"
              className="transition-colors"
              style={{ color: '#121212' }}
              onMouseEnter={(e) => e.target.style.color = '#C4161C'}
              onMouseLeave={(e) => e.target.style.color = '#121212'}
            >
              Contact
            </Link>
          </div>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className="font-medium transition-colors"
                  style={{ color: '#121212' }}
                  onMouseEnter={(e) => e.target.style.color = '#C4161C'}
                  onMouseLeave={(e) => e.target.style.color = '#121212'}
                >
                  Dashboard
                </Link>
                <Link
                  to="/reviews"
                  className="font-medium transition-colors"
                  style={{ color: '#121212' }}
                  onMouseEnter={(e) => e.target.style.color = '#C4161C'}
                  onMouseLeave={(e) => e.target.style.color = '#121212'}
                >
                  Reviews
                </Link>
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
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="font-medium transition-colors"
                  style={{ color: '#121212' }}
                  onMouseEnter={(e) => e.target.style.color = '#C4161C'}
                  onMouseLeave={(e) => e.target.style.color = '#121212'}
                >
                  Login
                </Link>
                <Link to="/register" className="btn-primary">
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden focus:outline-none"
            style={{ color: '#121212' }}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {isMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t" style={{ borderColor: '#E6E6E6' }}>
            <div className="flex flex-col space-y-4">
              <Link
                to="/"
                className="transition-colors"
                style={{ color: '#121212' }}
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </Link>
              <Link
                to="/services"
                className="transition-colors"
                style={{ color: '#121212' }}
                onClick={() => setIsMenuOpen(false)}
              >
                Services
              </Link>
              <Link
                to="/#contact"
                className="transition-colors"
                style={{ color: '#121212' }}
                onClick={() => setIsMenuOpen(false)}
              >
                Contact
              </Link>
              {isAuthenticated ? (
                <>
                  <Link
                    to="/dashboard"
                    className="font-medium transition-colors"
                    style={{ color: '#121212' }}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/reviews"
                    className="font-medium transition-colors"
                    style={{ color: '#121212' }}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Reviews
                  </Link>
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      handleLogout();
                    }}
                    className="font-medium transition-colors text-left"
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
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="font-medium transition-colors"
                    style={{ color: '#121212' }}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="btn-primary text-center"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
