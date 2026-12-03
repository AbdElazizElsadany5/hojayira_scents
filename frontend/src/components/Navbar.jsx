import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, ShieldCheck, LogOut, Menu, X, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import UserAvatar from './UserAvatar';

const HSMonogram = ({ size = 56 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    className="text-gold-accent group-hover:text-white transition-colors duration-300"
  >
    <path
      d="M32 7L33.7 12L38.5 13.7L33.7 15.4L32 20.5L30.3 15.4L25.5 13.7L30.3 12L32 7Z"
      fill="currentColor"
    />
    <text
      x="13"
      y="50"
      fill="currentColor"
      fontFamily="'Playfair Display', Georgia, serif"
      fontWeight="700"
      fontSize="39"
    >
      H
    </text>
    <text
      x="29"
      y="53"
      fill="currentColor"
      fontFamily="'Playfair Display', Georgia, serif"
      fontWeight="700"
      fontSize="36"
      fontStyle="italic"
    >
      S
    </text>
  </svg>
);

const Navbar = () => {
  const { user, isAdmin, logout } = useAuth();
  const { totalItems, setIsDrawerOpen } = useCart();
  const { lang, toggleLanguage, t, siteConfig } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    if (location.pathname !== '/') {
      setActiveSection('');
      return;
    }

    const handleScroll = () => {
      const scrollY = window.scrollY + 140;
      const sections = ['contact', 'about', 'collections'];
      let current = 'home';

      for (const id of sections) {
        const el = document.getElementById(id);
        if (el && scrollY >= el.offsetTop) {
          current = id;
          break;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname]);

  const handleHomeClick = () => {
    setMobileOpen(false);
    setActiveSection('home');
    if (location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleHashNav = (hash) => {
    setMobileOpen(false);
    setActiveSection(hash);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      const el = document.getElementById(hash);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navLinkClass = (active) =>
    `relative text-[14.5px] font-medium transition-colors pb-1 cursor-pointer ${
      active
        ? 'text-white after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[2px] after:bg-gold-accent'
        : 'text-[#EAD3D7] hover:text-white after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-0 hover:after:w-full after:h-[2px] after:bg-gold-accent after:transition-all after:duration-300'
    }`;

  return (
    <header className="bg-burgundy-dark sticky top-0 z-50 shadow-[0_4px_20px_rgba(0,0,0,0.22)] border-b border-gold-accent/15">
      <div className="max-w-[1240px] mx-auto px-6 h-[82px] flex items-center justify-between">
        {/* Brand Logo: Large HS Monogram */}
        <Link
          to="/"
          onClick={handleHomeClick}
          className="flex items-center group"
          title={
            lang === 'ar'
              ? `${siteConfig?.siteInfo?.brandNameAr || 'هجيره'} ${siteConfig?.siteInfo?.brandSubAr || 'سنتس'}`
              : `${siteConfig?.siteInfo?.brandName || 'Hojayira'} ${siteConfig?.siteInfo?.brandSub || 'SCENTS'}`
          }
        >
          <HSMonogram size={56} />
        </Link>

        {/* Centered Nav Links */}
        <nav className="hidden lg:flex items-center gap-7">
          <Link
            to="/"
            onClick={handleHomeClick}
            className={navLinkClass(location.pathname === '/' && activeSection === 'home')}
          >
            {t('home')}
          </Link>
          <button
            type="button"
            onClick={() => handleHashNav('collections')}
            className={navLinkClass(location.pathname === '/' && activeSection === 'collections')}
          >
            {t('collections')}
          </button>
          <button
            type="button"
            onClick={() => handleHashNav('about')}
            className={navLinkClass(location.pathname === '/' && activeSection === 'about')}
          >
            {t('about')}
          </button>
          <button
            type="button"
            onClick={() => handleHashNav('contact')}
            className={navLinkClass(location.pathname === '/' && activeSection === 'contact')}
          >
            {t('contact')}
          </button>
          <Link to="/products" className={navLinkClass(location.pathname.startsWith('/products'))}>
            {t('shop')}
          </Link>
        </nav>

        {/* Right Actions: Language Toggle + User + Bag + Admin */}
        <div className="flex items-center gap-2.5">
          {/* Language Switcher Pill */}
          <button
            type="button"
            onClick={toggleLanguage}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 border border-gold-accent/25 text-gold-accent text-xs font-bold hover:bg-gold-accent hover:text-burgundy-dark transition"
            title={lang === 'en' ? 'التحويل إلى العربية' : 'Switch to English'}
          >
            <Globe size={13} />
            {lang === 'en' ? 'عربي' : 'EN'}
          </button>

          {isAdmin && (
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gold-accent text-burgundy-dark text-xs font-bold hover:bg-white transition"
              title={t('admin')}
            >
              <ShieldCheck size={14} />
              {t('admin')}
            </Link>
          )}

          {user ? (
            <div className="hidden sm:flex items-center gap-1.5">
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-gold-accent/25 text-white text-xs font-semibold hover:bg-white/20 transition"
                title={t('myAccount')}
              >
                <UserAvatar
                  src={user.avatar}
                  name={user.name}
                  className="w-5 h-5 rounded-full object-cover"
                  fallbackClassName="bg-gold-accent text-burgundy-dark text-[10px]"
                />
                <span className="max-w-[90px] truncate">{user.name.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="w-8 h-8 rounded-full text-gold-accent hover:bg-white/10 flex items-center justify-center transition"
                title={t('logout')}
              >
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-gold-accent/40 text-gold-accent text-xs font-semibold hover:bg-gold-accent hover:text-burgundy-dark transition"
            >
              <User size={14} />
              {t('signIn')}
            </Link>
          )}

          {/* Shopping Bag Button */}
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/10 border border-gold-accent/25 text-white hover:bg-gold-accent hover:text-burgundy-dark transition"
            title={t('yourCart')}
          >
            <ShoppingCart size={17} />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[19px] h-[19px] px-1 rounded-full bg-gold-accent text-burgundy-dark text-[10px] font-bold flex items-center justify-center shadow">
                {totalItems}
              </span>
            )}
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-1.5 text-white hover:text-gold-accent transition"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="lg:hidden bg-burgundy-dark border-t border-gold-accent/15 px-6 py-4 space-y-3">
          <Link to="/" onClick={handleHomeClick} className="block text-white font-medium py-1">
            {t('home')}
          </Link>
          <button type="button" onClick={() => handleHashNav('collections')} className="block text-[#EAD3D7] py-1">
            {t('collections')}
          </button>
          <button type="button" onClick={() => handleHashNav('about')} className="block text-[#EAD3D7] py-1">
            {t('about')}
          </button>
          <button type="button" onClick={() => handleHashNav('contact')} className="block text-[#EAD3D7] py-1">
            {t('contact')}
          </button>
          <Link to="/products" onClick={() => setMobileOpen(false)} className="block text-white font-medium py-1">
            {t('shop')}
          </Link>
          <Link to="/cart" onClick={() => setMobileOpen(false)} className="block text-[#EAD3D7] py-1">
            {t('yourCart')} ({totalItems})
          </Link>
          <div className="pt-2 border-t border-gold-accent/15 flex flex-wrap gap-2">
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-1.5 rounded-full bg-gold-accent text-burgundy-dark text-xs font-bold"
              >
                {t('admin')}
              </Link>
            )}
            {user ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-1.5 rounded-full bg-white/10 text-white text-xs font-semibold"
                >
                  {t('myAccount')} ({user.name.split(' ')[0]})
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="px-3 py-1.5 rounded-full border border-rose-accent/40 text-rose-accent text-xs"
                >
                  {t('logout')}
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="px-4 py-1.5 rounded-full bg-gold-accent text-burgundy-dark text-xs font-bold"
              >
                {t('signIn')}
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
