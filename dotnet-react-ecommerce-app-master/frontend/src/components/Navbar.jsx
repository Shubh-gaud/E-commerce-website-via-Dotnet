import { useState } from 'react';
import { Link } from 'react-router-dom';
import '@fontsource/orbitron/700.css';

const navLinks = [
  { label: 'Home', href: '/', type: 'route' },
  { label: 'Products', href: '/products', type: 'route' },
  { label: 'About', href: '/about', type: 'route' },
  { label: 'The Vision', href: '/vision', type: 'route' },
  { label: 'Admin', href: '/admin', type: 'route' },
];

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNavClick = (href, type) => {
    setMenuOpen(false);
    if (type === 'anchor') {
      if (href === '#top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const el = document.querySelector(href);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }
    // For route, Link will handle navigation
  };

  return (
    <nav className="w-full flex items-center justify-between px-4 sm:px-6 lg:px-8 py-4 bg-white/95 backdrop-blur-lg border-b border-gray-100 fixed top-0 left-0 z-50 shadow-sm">
      {/* Logo */}
      <div className="flex items-center">
        <Link to="/" className="font-extrabold text-xl lg:text-2xl tracking-widest text-gray-900 select-none hover:text-blue-600 transition-colors duration-200" style={{ fontFamily: 'Orbitron, sans-serif' }}>
          CREAX
        </Link>
        <div className="hidden sm:block ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full">
          Pro
        </div>
      </div>

      {/* Desktop Navigation */}
      <div className="hidden lg:flex items-center gap-8">
        {navLinks.map((link) =>
          link.type === 'route' ? (
            <Link 
              key={link.label} 
              to={link.href} 
              className="text-gray-600 font-medium hover:text-gray-900 transition-colors duration-200 relative group"
            >
              {link.label}
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 transition-all duration-200 group-hover:w-full"></span>
            </Link>
          ) : (
            <button
              key={link.label}
              onClick={() => handleNavClick(link.href, link.type)}
              className="text-gray-600 font-medium hover:text-gray-900 transition-colors duration-200 relative group focus:outline-none"
            >
              {link.label}
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 transition-all duration-200 group-hover:w-full"></span>
            </button>
          )
        )}
      </div>

      {/* CTA Button & Mobile Menu Button */}
      <div className="flex items-center gap-4">
        {/* Shop Now CTA - Desktop */}
        <Link
          to="/checkout?product=1"
          className="hidden sm:inline-flex items-center px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-full transition-all duration-200 shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
        >
          Shop Now
        </Link>

        {/* Mobile Menu Button */}
        <button
          className="lg:hidden flex flex-col justify-center items-center w-10 h-10 rounded-lg hover:bg-gray-100 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Open menu"
        >
          <span className={`block w-5 h-0.5 bg-gray-700 mb-1 transition-all duration-300 ${menuOpen ? 'rotate-45 translate-y-1.5 bg-gray-900' : ''}`}></span>
          <span className={`block w-5 h-0.5 bg-gray-700 mb-1 transition-all duration-300 ${menuOpen ? 'opacity-0' : ''}`}></span>
          <span className={`block w-5 h-0.5 bg-gray-700 transition-all duration-300 ${menuOpen ? '-rotate-45 -translate-y-1.5 bg-gray-900' : ''}`}></span>
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${menuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden={!menuOpen}
      />

      {/* Mobile Menu */}
      <div
        className={`fixed top-0 right-0 h-full w-80 max-w-[85vw] bg-white shadow-2xl z-50 transform transition-transform duration-300 lg:hidden ${menuOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex flex-col h-full">
          {/* Mobile Menu Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-100">
            <Link to="/" className="font-extrabold text-lg tracking-widest text-gray-900 hover:text-blue-600 transition-colors duration-200" style={{ fontFamily: 'Orbitron, sans-serif' }} onClick={() => setMenuOpen(false)}>
              CREAX
            </Link>
            <button
              onClick={() => setMenuOpen(false)}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors duration-200"
            >
              <span className="sr-only">Close menu</span>
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Mobile Menu Content */}
          <div className="flex-1 px-6 py-8">
            <div className="space-y-6">
              {navLinks.map((link) =>
                link.type === 'route' ? (
                  <Link
                    key={link.label}
                    to={link.href}
                    className="block text-gray-800 text-lg font-semibold hover:text-blue-600 transition-colors duration-200 py-2"
                    onClick={() => setMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                ) : (
                  <button
                    key={link.label}
                    onClick={() => handleNavClick(link.href, link.type)}
                    className="block w-full text-left text-gray-800 text-lg font-semibold hover:text-blue-600 transition-colors duration-200 py-2 focus:outline-none"
                  >
                    {link.label}
                  </button>
                )
              )}
            </div>

            {/* Mobile CTA */}
            <div className="mt-8 pt-8 border-t border-gray-100">
              <Link
                to="/products"
                onClick={() => setMenuOpen(false)}
                className="w-full flex items-center justify-center px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 mb-3"
              >
                Shop All Products
              </Link>
              <Link
                to="/checkout?product=1"
                onClick={() => setMenuOpen(false)}
                className="w-full flex items-center justify-center px-6 py-4 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                Buy CREAX - $1.99
              </Link>
              
              {/* Trust Badges */}
              <div className="flex items-center justify-center gap-4 mt-6 text-xs text-gray-500">
                <div className="flex items-center">
                  <span className="text-green-500 mr-1">✓</span>
                  Free Shipping
                </div>
                <div className="flex items-center">
                  <span className="text-green-500 mr-1">✓</span>
                  30-Day Guarantee
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar; 