import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="py-12 px-4" style={{ backgroundColor: '#121212', color: 'white' }}>
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="text-white px-3 py-1 rounded font-bold text-xl" style={{ backgroundColor: '#C4161C' }}>
                Gi
              </div>
              <span className="font-bold text-xl">
                GET-IT <span style={{ color: '#C4161C' }}>PRINT</span>
              </span>
            </div>
            <p className="text-sm" style={{ color: '#9CA3AF' }}>
              Your One-Stop Printing Solution
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/"
                  className="transition-colors"
                  style={{ color: '#9CA3AF' }}
                  onMouseEnter={(e) => e.target.style.color = '#C4161C'}
                  onMouseLeave={(e) => e.target.style.color = '#9CA3AF'}
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/services"
                  className="transition-colors"
                  style={{ color: '#9CA3AF' }}
                  onMouseEnter={(e) => e.target.style.color = '#C4161C'}
                  onMouseLeave={(e) => e.target.style.color = '#9CA3AF'}
                >
                  Services
                </Link>
              </li>
              <li>
                <a
                  href="#contact"
                  className="transition-colors"
                  style={{ color: '#9CA3AF' }}
                  onMouseEnter={(e) => e.target.style.color = '#C4161C'}
                  onMouseLeave={(e) => e.target.style.color = '#9CA3AF'}
                >
                  Contact
                </a>
              </li>
              <li>
                <Link
                  to="/login"
                  className="transition-colors"
                  style={{ color: '#9CA3AF' }}
                  onMouseEnter={(e) => e.target.style.color = '#C4161C'}
                  onMouseLeave={(e) => e.target.style.color = '#9CA3AF'}
                >
                  Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Contact Us</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center">
                <span className="mr-2" style={{ color: '#9CA3AF' }}>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </span>
                <a
                  href="tel:+2349071066141"
                  className="transition-colors"
                  style={{ color: '#9CA3AF' }}
                  onMouseEnter={(e) => e.target.style.color = '#C4161C'}
                  onMouseLeave={(e) => e.target.style.color = '#9CA3AF'}
                >
                  +234 907 106 6141
                </a>
              </li>
              <li className="flex items-center">
                <span className="mr-2" style={{ color: '#9CA3AF' }}>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>
                </span>
                <a
                  href="https://wa.me/2348188164188"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors"
                  style={{ color: '#9CA3AF' }}
                  onMouseEnter={(e) => e.target.style.color = '#C4161C'}
                  onMouseLeave={(e) => e.target.style.color = '#9CA3AF'}
                >
                  +234 818 816 4188
                </a>
              </li>
              <li className="flex items-center">
                <span className="mr-2" style={{ color: '#9CA3AF' }}>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </span>
                <a
                  href="mailto:print@get-ittech.com"
                  className="transition-colors"
                  style={{ color: '#9CA3AF' }}
                  onMouseEnter={(e) => e.target.style.color = '#C4161C'}
                  onMouseLeave={(e) => e.target.style.color = '#9CA3AF'}
                >
                  Print@get-ittech.com
                </a>
              </li>
              <li className="flex items-start">
                <span className="mr-2" style={{ color: '#9CA3AF' }}>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </span>
                <span style={{ color: '#9CA3AF' }}>
                  15, Akeju Street, Shomolu, Lagos
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t pt-8 text-center" style={{ borderColor: '#2D2D2D' }}>
          <p className="text-sm" style={{ color: '#9CA3AF' }}>
            Copyright © {new Date().getFullYear()} GET-IT PRINT. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
