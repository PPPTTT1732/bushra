import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useShop } from '../context/ShopContext';
import {
  Search,
  ShoppingCart,
  X,
  Home,
  LayoutGrid,
  User,
  Sparkles,
  Package,
  ShieldCheck,
  ChevronRight,
  Phone,
  Flame,
  Layers,
  Compass,
  MessageCircle,
  Clock,
  ArrowRight
} from 'lucide-react';
import './Navbar.css';
import TransparentLogo from './TransparentLogo';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { count } = useCart();
  const { shopInfo } = useShop();
  const location = useLocation();
  const navigate = useNavigate();
  const searchRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  const isHome = location.pathname === '/';
  const isTransparent = isHome && !scrolled && !menuOpen;

  function handleSearch(e) {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/produits?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setMenuOpen(false);
      setSearchQuery('');
    }
  }

  const navLinks = [
    { to: '/', label: 'Accueil', icon: Home, badge: null, desc: 'Haute Parfumerie Sénégalaise' },
    { to: '/produits', label: 'Catalogue', icon: LayoutGrid, badge: 'Nouveau', desc: 'Nos créations & trésors' },
    { to: '/collections', label: 'Collections', icon: Layers, badge: null, desc: 'Rituels & Ensembles' },
    { to: '/a-propos', label: 'La Maison', icon: Compass, badge: null, desc: 'Héritage & Savoir-faire' },
    { to: '/contact', label: 'Contact', icon: Phone, badge: null, desc: 'Boutique & Conseil VIP' },
  ];

  const quickCategories = [
    { to: '/produits?category=1', name: 'Thiouraye & Encens', icon: Flame },
    { to: '/produits?category=2', name: 'Encensoirs Or', icon: Sparkles },
    { to: '/produits?category=4', name: 'Khamaré & Vétiver', icon: Package },
  ];

  const bottomNavLinks = [
    { to: '/', label: 'Accueil', icon: 'home' },
    { to: '/collections', label: 'Collections', icon: 'layers' },
    { to: '/produits', label: 'Boutique', icon: 'grid', isElevated: true },
    { to: '/commande/suivi', label: 'Suivi', icon: 'package' },
    { to: '/compte', label: 'Compte', icon: 'user' },
  ];

  const waRaw = shopInfo?.whatsapp || '+221771234567';
  const waNumber = waRaw.replace(/[^0-9]/g, '') || '221771234567';

  return (
    <>
      <header className={`navbar ${isTransparent ? 'navbar--transparent' : 'navbar--solid'} ${menuOpen ? 'navbar--open' : ''}`}>
        {/* Top announcement bar */}
        {shopInfo?.banner_active !== false && (
          <div className="navbar__topbar">
            <div className="navbar__topbar-content">
              <span className="navbar__topbar-item">
                <Sparkles size={13} className="navbar__topbar-icon" /> {shopInfo?.banner_text || 'Livraison offerte à Dakar dès 25 000 FCFA ✦ Senteurs artisanales 100% authentiques'}
              </span>
            </div>
          </div>
        )}

        <div className="navbar__inner">
          {/* Logo Brand */}
          <Link
            to="/"
            className="navbar__logo"
            id="nav-brand-logo"
            aria-label="Bushra Machallah — Accueil"
            onClick={() => {
              setMenuOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <div className="navbar__logo-wrap">
              <TransparentLogo
                src={shopInfo?.logo_url || '/logo.png'}
                alt={shopInfo?.name || 'Bushra Machallah'}
                className="navbar__logo-img"
                width={54}
                height={54}
              />
            </div>
            <div className="navbar__brand-text">
              <span className="navbar__brand-name">{shopInfo?.name ? shopInfo.name.split(' ')[0]?.toUpperCase() : 'BUSHRA'}</span>
              <span className="navbar__brand-sub">{shopInfo?.name ? (shopInfo.name.split(' ').slice(1).join(' ') || 'MACHALLAH') + ' · DAKAR' : 'MACHALLAH · DAKAR'}</span>
            </div>
          </Link>

          {/* Desktop Navigation links */}
          <nav className="navbar__links" aria-label="Navigation principale">
            {navLinks.map(link => {
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`navbar__link ${isActive ? 'navbar__link--active' : ''}`}
                >
                  <span className="navbar__link-text">{link.label}</span>
                  <span className="navbar__link-indicator" aria-hidden="true" />
                </Link>
              );
            })}
          </nav>

          {/* Actions on the right */}
          <div className="navbar__actions">
            <button
              className="navbar__action-btn navbar__search-btn"
              onClick={() => setSearchOpen(s => !s)}
              aria-label="Rechercher"
              title="Rechercher un produit"
            >
              <Search size={19} strokeWidth={1.8} />
            </button>

            {/* Direct WhatsApp Button replacing Account Icon */}
            <a
              href={`https://wa.me/${waNumber}?text=${encodeURIComponent('Bonjour Maison Bushra Machallah, je souhaite un conseil olfactif et passer commande en direct.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="navbar__action-btn navbar__whatsapp-btn"
              aria-label="WhatsApp Direct VIP"
              title="WhatsApp Direct VIP (Assistance & Commande instantanée)"
              id="navbar-whatsapp-button"
            >
              <MessageCircle size={19} strokeWidth={2} />
              <span className="navbar__wa-live-dot" aria-hidden="true" />
            </a>

            <Link
              to="/commande/suivi"
              className="navbar__cta"
              title="Suivre une commande existante"
              id="navbar-track-button"
            >
              Suivre ma commande
            </Link>

            <Link
              to="/admin/login"
              className="navbar__action-btn navbar__admin-link"
              title="Espace Administrateur"
              aria-label="Admin"
            >
              <ShieldCheck size={18} strokeWidth={1.8} />
            </Link>
          </div>
        </div>

        {/* Dropdown Search bar */}
        <div className={`navbar__search ${searchOpen ? 'navbar__search--open' : ''}`}>
          <form onSubmit={handleSearch} className="navbar__search-form">
            <Search size={18} className="navbar__search-input-icon" />
            <input
              ref={searchRef}
              type="text"
              placeholder="Rechercher un thiouraye, encensoir doré, spray musc ou khamaré…"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="navbar__search-input"
            />
            <button type="submit" className="navbar__search-submit">
              Rechercher
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="navbar__search-close"
              aria-label="Fermer la recherche"
            >
              <X size={20} strokeWidth={2} />
            </button>
          </form>
        </div>
      </header>

      {/* ── Haute Parfumerie Fullscreen Page-Turn Mobile Menu ── */}
      <div className={`lux-menu ${menuOpen ? 'lux-menu--open' : ''}`} id="mobile-lux-menu">
        {/* Velvety Ambient Backdrop */}
        <div
          className="lux-menu__backdrop"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />

        {/* The Page Sheet that turns open like a book folio */}
        <div className="lux-menu__sheet" role="dialog" aria-modal="true" aria-label="Menu Bushra Machallah">
          {/* Subtle silk & gold light reflection across the page */}
          <div className="lux-menu__sheen" aria-hidden="true" />
          <div className="lux-menu__corner-glow" aria-hidden="true" />

          {/* Top Bar / Header */}
          <div className="lux-menu__header">
            <div className="lux-menu__brand">
              <div className="lux-menu__crest">
                <TransparentLogo
                  src="/logo.png"
                  alt="Bushra Logo"
                  className="lux-menu__crest-img"
                  tolerance={50}
                  width={38}
                  height={38}
                />
              </div>
              <div className="lux-menu__brand-text">
                <span className="lux-menu__brand-name">BUSHRA MACHALLAH</span>
                <span className="lux-menu__brand-sub">Haute Parfumerie · Dakar</span>
              </div>
            </div>

            <button
              onClick={() => setMenuOpen(false)}
              className="lux-menu__close"
              aria-label="Fermer le menu"
              id="lux-menu-close-btn"
            >
              <X size={22} strokeWidth={1.75} />
            </button>
          </div>

          {/* Search bar inside menu */}
          <div className="lux-menu__search-box">
            <form onSubmit={handleSearch} className="lux-menu__search-form">
              <Search size={16} className="lux-menu__search-icon" />
              <input
                type="text"
                placeholder="Rechercher un parfum, thiouraye, encensoir…"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="lux-menu__search-input"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="lux-menu__search-clear"
                  aria-label="Effacer"
                >
                  <X size={14} />
                </button>
              )}
            </form>
          </div>

          {/* Main Navigation - Pure Editorial Elegance */}
          <div className="lux-menu__body">
            <nav className="lux-menu__nav" aria-label="Navigation mobile">
              <ul className="lux-menu__list">
                {navLinks.map((link, idx) => {
                  const isActive = location.pathname === link.to;
                  const num = `0${idx + 1}`;
                  const Icon = link.icon;
                  return (
                    <li
                      key={link.to}
                      className="lux-menu__item"
                      style={{ '--item-index': idx }}
                    >
                      <Link
                        to={link.to}
                        onClick={() => {
                          setMenuOpen(false);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`lux-menu__link ${isActive ? 'lux-menu__link--active' : ''}`}
                      >
                        <div className="lux-menu__link-left">
                          <span className="lux-menu__num-badge">{num}</span>
                          <div className="lux-menu__icon-circle">
                            <Icon size={17} strokeWidth={1.8} />
                          </div>
                          <div className="lux-menu__text-wrap">
                            <div className="lux-menu__label-row">
                              <span className="lux-menu__label">{link.label}</span>
                              {link.badge && <span className="lux-menu__badge">{link.badge}</span>}
                            </div>
                            <span className="lux-menu__sublabel">{link.desc}</span>
                          </div>
                        </div>

                        <div className="lux-menu__link-right">
                          <div className="lux-menu__chevron-wrap">
                            <ChevronRight size={16} className="lux-menu__chevron" />
                          </div>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Quick Collections Tags */}
            <div className="lux-menu__collections">
              <div className="lux-menu__collections-header">
                <Sparkles size={13} className="gold-icon" />
                <span className="lux-menu__collections-title">Univers Olfactifs Clés</span>
              </div>
              <div className="lux-menu__tags">
                <Link
                  to="/produits?category=1"
                  onClick={() => setMenuOpen(false)}
                  className="lux-menu__tag"
                >
                  <Flame size={13} className="lux-menu__tag-icon" />
                  <span>Thiouraye Gowé</span>
                </Link>
                <Link
                  to="/produits?category=2"
                  onClick={() => setMenuOpen(false)}
                  className="lux-menu__tag"
                >
                  <Sparkles size={13} className="lux-menu__tag-icon" />
                  <span>Encensoirs 24k</span>
                </Link>
                <Link
                  to="/produits?category=3"
                  onClick={() => setMenuOpen(false)}
                  className="lux-menu__tag"
                >
                  <Layers size={13} className="lux-menu__tag-icon" />
                  <span>Brumes & Senteurs</span>
                </Link>
                <Link
                  to="/produits?category=4"
                  onClick={() => setMenuOpen(false)}
                  className="lux-menu__tag"
                >
                  <Package size={13} className="lux-menu__tag-icon" />
                  <span>Khamaré & Vétiver</span>
                </Link>
              </div>
            </div>

            {/* Client Access Links */}
            <div className="lux-menu__quick-grid">
              <Link
                to="/panier"
                onClick={() => setMenuOpen(false)}
                className="lux-menu__quick-card"
              >
                <div className="lux-menu__quick-icon-wrap">
                  <ShoppingCart size={18} />
                  {count > 0 && <span className="lux-menu__quick-badge">{count}</span>}
                </div>
                <div className="lux-menu__quick-texts">
                  <span className="lux-menu__quick-label">Mon Panier</span>
                  <span className="lux-menu__quick-desc">{count > 0 ? `${count} article${count > 1 ? 's' : ''}` : 'Vide actuellement'}</span>
                </div>
              </Link>

              <Link
                to="/commande/suivi"
                onClick={() => setMenuOpen(false)}
                className="lux-menu__quick-card"
              >
                <div className="lux-menu__quick-icon-wrap">
                  <Package size={18} />
                </div>
                <div className="lux-menu__quick-texts">
                  <span className="lux-menu__quick-label">Suivi Express</span>
                  <span className="lux-menu__quick-desc">Statut en direct</span>
                </div>
              </Link>
            </div>

            {/* Showroom & Assistance Quick Strip */}
            <div className="lux-menu__showroom-strip">
              <div className="showroom-strip-info">
                <Clock size={14} className="gold-icon" />
                <span>Showroom Almadies & Sacré-Cœur · Ouvert 7j/7</span>
              </div>
              <a
                href="tel:+221771234567"
                className="showroom-strip-phone"
              >
                <Phone size={13} />
                <span>+221 77 123 45 67</span>
              </a>
            </div>
          </div>

          {/* Bottom VIP Actions Footer */}
          <div className="lux-menu__footer">
            <a
              href="https://wa.me/221771234567?text=Bonjour%20Maison%20Bushra%20Machallah,%20je%20souhaite%20un%20conseil%20personnalis%C3%A9"
              target="_blank"
              rel="noopener noreferrer"
              className="lux-menu__whatsapp-btn"
            >
              <div className="lux-menu__wa-left">
                <div className="lux-menu__wa-icon-glow">
                  <MessageCircle size={18} />
                </div>
                <div className="lux-menu__wa-text">
                  <span className="lux-menu__wa-title">Commander sur WhatsApp VIP</span>
                  <span className="lux-menu__wa-sub">Conseil direct & commande instantanée</span>
                </div>
              </div>
              <div className="lux-menu__wa-arrow">
                <ArrowRight size={16} />
              </div>
            </a>

            <div className="lux-menu__footer-sub">
              <Link
                to="/admin/login"
                onClick={() => setMenuOpen(false)}
                className="lux-menu__admin-link"
              >
                <ShieldCheck size={13} /> Administration
              </Link>
              <span className="lux-menu__contact-time">
                ✦ Dakar, Sénégal
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Navigation for Mobile ONLY (strictly hidden on desktop) */}
      <nav className="bottom-nav" aria-label="Menu mobile">
        {bottomNavLinks.map(link => {
          const isActive = location.pathname === link.to;
          if (link.isElevated) {
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`bottom-nav__link bottom-nav__link--elevated ${isActive ? 'bottom-nav__link--active' : ''}`}
                id="bottom-nav-boutique"
                aria-label="Accéder à la Boutique"
              >
                <div className="bottom-nav__elevated-disc">
                  <div className="bottom-nav__elevated-halo" aria-hidden="true" />
                  <span className="bottom-nav__elevated-icon">
                    <LayoutGrid size={22} strokeWidth={2.2} />
                  </span>
                </div>
                <span className="bottom-nav__label bottom-nav__label--elevated">{link.label}</span>
              </Link>
            );
          }

          return (
            <Link
              key={link.to}
              to={link.to}
              className={`bottom-nav__link ${isActive ? 'bottom-nav__link--active' : ''}`}
            >
              <span className="bottom-nav__icon">
                {link.icon === 'home' && <Home size={19} strokeWidth={1.75} />}
                {link.icon === 'layers' && <Layers size={19} strokeWidth={1.75} />}
                {link.icon === 'package' && <Package size={19} strokeWidth={1.75} />}
                {link.icon === 'user' && <User size={19} strokeWidth={1.75} />}
                {link.icon === 'contact' && <Phone size={19} strokeWidth={1.75} />}
              </span>
              <span className="bottom-nav__label">{link.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}


