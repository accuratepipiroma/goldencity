import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMenu, FiX } from 'react-icons/fi';

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const navigation = [
    { name: 'Home', href: '/' },
    { name: 'Properties', href: '/properties' },
    { name: 'About', href: '/about' },
    { name: 'FAQ', href: '/faq' },
    { name: 'Blog', href: '/blog' },
    { name: 'Notes', href: '/notes' },
  ];

  return (
    <nav className="bg-white shadow-sm">
      <div className="container">
        <div className="flex justify-between h-16">
          <div className="flex">
            <Link to="/" className="flex items-center">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="goldGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style={{stopColor: '#fcd34d', stopOpacity: 1}} />
                    <stop offset="100%" style={{stopColor: '#f59e0b', stopOpacity: 1}} />
                  </linearGradient>
                  <linearGradient id="goldGradient2" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style={{stopColor: '#f59e0b', stopOpacity: 1}} />
                    <stop offset="100%" style={{stopColor: '#d97706', stopOpacity: 1}} />
                  </linearGradient>
                  <linearGradient id="goldGradient3" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style={{stopColor: '#d97706', stopOpacity: 1}} />
                    <stop offset="100%" style={{stopColor: '#b45309', stopOpacity: 1}} />
                  </linearGradient>
                </defs>
                
                {/* Lingote/Edificio 1 - El más alto (centro) */}
                <rect x="12" y="6" width="8" height="24" rx="1" fill="url(#goldGradient1)"/>
                <rect x="12" y="6" width="8" height="2" rx="1" fill="#fde68a" opacity="0.8"/>
                
                {/* Lingote/Edificio 2 - Izquierda (mediano) */}
                <rect x="3" y="12" width="7" height="18" rx="1" fill="url(#goldGradient2)"/>
                <rect x="3" y="12" width="7" height="2" rx="1" fill="#fcd34d" opacity="0.8"/>
                
                {/* Lingote/Edificio 3 - Derecha (más bajo) */}
                <rect x="22" y="16" width="7" height="14" rx="1" fill="url(#goldGradient3)"/>
                <rect x="22" y="16" width="7" height="2" rx="1" fill="#f59e0b" opacity="0.8"/>
                
                {/* Detalles de brillo en los lingotes */}
                <rect x="13" y="8" width="1" height="20" fill="#fde68a" opacity="0.4"/>
                <rect x="4" y="14" width="1" height="14" fill="#fde68a" opacity="0.4"/>
                <rect x="23" y="18" width="1" height="10" fill="#fcd34d" opacity="0.4"/>
              </svg>
              <span className="text-2xl font-bold bg-gradient-to-r from-primary-500 to-primary-700 bg-clip-text text-transparent ml-2">GoldenCity</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex md:items-center md:space-x-8">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className="text-secondary-600 hover:text-primary-600 px-3 py-2 text-sm font-medium"
              >
                {item.name}
              </Link>
            ))}
            <button
              className="btn"
            >
              Connect
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              type="button"
              className="text-secondary-600 hover:text-primary-600"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden">
            <div className="pt-2 pb-3 space-y-1">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className="block px-3 py-2 text-base font-medium text-secondary-600 hover:text-primary-600 hover:bg-primary-50"
                  onClick={() => setIsOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
              <button
                className="block px-3 py-2 text-base font-medium text-white bg-primary-600 hover:bg-primary-700"
                onClick={() => setIsOpen(false)}
              >
                Connect
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;