import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { api, formatPrice } from '../utils/api';
import { authLoginSchema, authRegisterSchema, validateWithZod } from '../utils/validation';
import TransparentLogo from '../components/TransparentLogo';
import {
  User,
  ShieldCheck,
  Phone,
  Lock,
  Sparkles,
  Package,
  ShoppingCart,
  ArrowRight,
  LogOut,
  Eye,
  EyeOff,
  CheckCircle2,
  Clock,
  Compass,
  MessageCircle,
  LayoutDashboard,
  Tag,
  Flame,
  AlertCircle
} from 'lucide-react';
import './AccountPage.css';

export default function AccountPage() {
  const { user, login, register, logout, isAdmin } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  // Mode: 'login' | 'register'
  const [authMode, setAuthMode] = useState('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState(['', '', '', '']);
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isNotRegisteredNotice, setIsNotRegisteredNotice] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const pinRefs = [useRef(null), useRef(null), useRef(null), useRef(null)];

  // Fetch client orders when user is logged in
  useEffect(() => {
    if (user?.phone) {
      setLoadingOrders(true);
      api.getClientOrders(user.phone)
        .then(res => {
          if (res?.data) setOrders(res.data);
        })
        .catch(() => {})
        .finally(() => setLoadingOrders(false));
    }
  }, [user]);

  // Handle PIN input digit by digit
  function handlePinChange(index, value) {
    const val = value.replace(/\D/g, '').slice(-1);
    const newPin = [...pin];
    newPin[index] = val;
    setPin(newPin);

    if (val && index < 3) {
      pinRefs[index + 1].current?.focus();
    }
  }

  function handleKeyDown(index, e) {
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      pinRefs[index - 1].current?.focus();
    }
  }

  function handlePaste(e) {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (pasted) {
      const newPin = ['', '', '', ''];
      for (let i = 0; i < pasted.length; i++) {
        newPin[i] = pasted[i];
      }
      setPin(newPin);
      const nextIndex = Math.min(pasted.length, 3);
      pinRefs[nextIndex].current?.focus();
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setIsNotRegisteredNotice(false);

    const fullPin = pin.join('');
    const cleanPhone = phone.trim();
    const digitsOnly = cleanPhone.replace(/[\s\-\+\(\)]/g, '');

    if (authMode === 'register') {
      const validation = validateWithZod(authRegisterSchema, {
        name: name.trim(),
        phone: cleanPhone,
        pin: fullPin,
      });
      if (!validation.success) {
        setError(validation.firstError);
        return;
      }
    } else {
      const validation = validateWithZod(authLoginSchema, {
        phone: cleanPhone,
        pin: fullPin,
      });
      if (!validation.success) {
        setError(validation.firstError);
        return;
      }
    }

    setLoading(true);
    try {
      if (authMode === 'register') {
        // Register new account
        await register({
          name: name.trim(),
          phone: cleanPhone,
          pin: fullPin,
        });
      } else {
        // Login mode
        const isAdminUser = digitsOnly.endsWith('771719013') || digitsOnly.endsWith('770000000');
        await login({
          phone: cleanPhone,
          pin: fullPin,
          role: isAdminUser ? 'admin' : 'client',
        });
      }
      // Reset PIN inputs
      setPin(['', '', '', '']);
    } catch (err) {
      const errMsg = err.message || 'Une erreur est survenue.';
      setError(errMsg);
      if (errMsg.toLowerCase().includes('pas encore') || errMsg.toLowerCase().includes('créer un compte')) {
        setIsNotRegisteredNotice(true);
      }
    } finally {
      setLoading(false);
    }
  }

  function switchToRegister() {
    setAuthMode('register');
    setError('');
    setIsNotRegisteredNotice(false);
  }

  function switchToLogin() {
    setAuthMode('login');
    setError('');
    setIsNotRegisteredNotice(false);
  }

  return (
    <main className="account-page">
      <div className="account-page__bg-glow" aria-hidden="true" />

      <div className="account-page__container">
        {!user ? (
          /* ══════════════════════════════════════
             AUTHENTICATION FORM (Login / Register)
             ══════════════════════════════════════ */
          <div className="auth-card">
            {/* Header */}
            <div className="auth-card__header">
              <div className="auth-card__logo-wrap">
                <TransparentLogo
                  src="/logo.png"
                  alt="Bushra Machallah"
                  width={56}
                  height={56}
                />
              </div>
              <span className="auth-card__badge">
                <Sparkles size={12} /> {authMode === 'register' ? 'Nouveau Client' : 'Espace Sécurisé'}
              </span>
              <h1 className="auth-card__title">
                {authMode === 'register' ? 'Créer votre Compte' : 'Connexion à votre Compte'}
              </h1>
              <p className="auth-card__subtitle">
                {authMode === 'register'
                  ? 'Inscrivez-vous pour enregistrer vos commandes et bénéficier d\'un suivi privilégié.'
                  : 'Entrez votre numéro de téléphone et votre code secret pour vous connecter.'}
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="auth-form" noValidate>
              {/* Full Name Field (Register Mode Only) */}
              {authMode === 'register' && (
                <div className="auth-group">
                  <label className="auth-label" htmlFor="account-name">
                    <span>Nom & Prénom</span>
                  </label>
                  <input
                    id="account-name"
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Ex: Awa Ndiaye"
                    autoFocus
                    className="auth-input-simple"
                  />
                </div>
              )}

              {/* Phone Field */}
              <div className="auth-group">
                <label className="auth-label" htmlFor="account-phone">
                  <span>Numéro de Téléphone</span>
                </label>
                <div className="auth-input-phone-wrap">
                  <div className="auth-phone-prefix">
                    <span>🇸🇳</span>
                    <span>+221</span>
                  </div>
                  <input
                    id="account-phone"
                    type="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="77 171 90 13"
                    autoFocus={authMode === 'login'}
                    className="auth-input"
                  />
                </div>
              </div>

              {/* 4-Digit Code Field */}
              <div className="auth-group">
                <div className="auth-label">
                  <span>{authMode === 'register' ? 'Créer un Code Secret (4 chiffres)' : 'Code Secret (4 chiffres)'}</span>
                  <button
                    type="button"
                    className="auth-pin-toggle"
                    onClick={() => setShowPin(!showPin)}
                    tabIndex={-1}
                  >
                    {showPin ? <EyeOff size={14} /> : <Eye size={14} />}
                    <span>{showPin ? 'Masquer' : 'Afficher'}</span>
                  </button>
                </div>

                <div className="auth-pin-container">
                  <div className="auth-pin-boxes" onPaste={handlePaste}>
                    {[0, 1, 2, 3].map(i => (
                      <input
                        key={i}
                        ref={pinRefs[i]}
                        type={showPin ? 'text' : 'password'}
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={1}
                        value={pin[i]}
                        onChange={e => handlePinChange(i, e.target.value)}
                        onKeyDown={e => handleKeyDown(i, e)}
                        className={`auth-pin-box ${pin[i] ? 'auth-pin-box--filled' : ''}`}
                        aria-label={`Chiffre ${i + 1} du code secret`}
                        autoComplete="one-time-code"
                      />
                    ))}
                  </div>
                  <div className="auth-pin-actions">
                    <span>
                      {authMode === 'register'
                        ? 'Ce code à 4 chiffres vous servira pour vos prochaines connexions.'
                        : <>Code d'accès administrateur : <strong>1234</strong></>}
                    </span>
                  </div>
                </div>
              </div>

              {/* Error or Notice */}
              {error && (
                <div className="auth-error">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              {/* Prompt to register if phone not found */}
              {isNotRegisteredNotice && (
                <button
                  type="button"
                  onClick={switchToRegister}
                  className="auth-switch-prompt-btn"
                >
                  <Sparkles size={15} />
                  <span>Créer un compte avec ce numéro</span>
                </button>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                className="auth-submit-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="auth-submit-spinner" />
                    <span>{authMode === 'register' ? 'Création en cours…' : 'Connexion en cours…'}</span>
                  </>
                ) : (
                  <>
                    <User size={18} />
                    <span>{authMode === 'register' ? 'Créer mon Compte' : 'Se connecter'}</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>

              {/* Toggle Mode Link */}
              <div className="auth-toggle-mode">
                {authMode === 'login' ? (
                  <p>
                    Vous n'avez pas encore de compte ?{' '}
                    <button
                      type="button"
                      onClick={switchToRegister}
                      className="auth-toggle-link"
                    >
                      Créer un compte
                    </button>
                  </p>
                ) : (
                  <p>
                    Vous avez déjà un compte ?{' '}
                    <button
                      type="button"
                      onClick={switchToLogin}
                      className="auth-toggle-link"
                    >
                      Se connecter
                    </button>
                  </p>
                )}
              </div>
            </form>
          </div>
        ) : (
          /* ══════════════════════════════════════
             LOGGED IN DASHBOARD (Client or Admin)
             ══════════════════════════════════════ */
          <div className="account-dashboard">
            {/* User Profile Card */}
            <div className="account-profile-card">
              <div className="account-profile-left">
                <div className="account-avatar">
                  {isAdmin ? <ShieldCheck size={32} /> : <User size={32} />}
                </div>
                <div>
                  <h1 className="account-profile-name">
                    Bonjour, {user?.name || (isAdmin ? 'Administrateur' : 'Client Privilège')}
                  </h1>
                  <div className="account-profile-phone">
                    <Phone size={14} className="text-amber" />
                    <span>{user?.phone || '+221 77 123 45 67'}</span>
                  </div>
                  <span
                    className={`account-role-badge ${
                      isAdmin ? 'account-role-badge--admin' : 'account-role-badge--client'
                    }`}
                  >
                    {isAdmin ? '🛡️ Administrateur de la Boutique' : '✨ Membre Privilège Bushra'}
                  </span>
                </div>
              </div>

              <button onClick={logout} className="account-logout-btn">
                <LogOut size={16} />
                <span>Déconnexion</span>
              </button>
            </div>

            {/* Admin Dedicated Section */}
            {isAdmin && (
              <div className="account-admin-banner">
                <div>
                  <h2 style={{ color: '#FAF5EE', fontSize: '1.2rem', fontWeight: 700, margin: '0 0 0.35rem 0' }}>
                    Panneau d'Administration Général
                  </h2>
                  <p style={{ color: '#94A3B8', fontSize: '0.85rem', margin: 0 }}>
                    Gérez les commandes reçues, mettez à jour le catalogue et configurez les stocks.
                  </p>
                </div>
                <Link to="/admin" className="account-admin-btn">
                  <LayoutDashboard size={18} />
                  <span>Ouvrir le Tableau de Bord Admin</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            )}

            {/* Client Orders History */}
            {!isAdmin && (
              <div className="account-orders-section">
                <h2 className="account-section-title">
                  <Package size={20} className="text-amber" />
                  <span>Mes Commandes Récentes</span>
                </h2>

                {loadingOrders ? (
                  <div className="account-empty-orders">
                    <span>Recherche de vos commandes en cours…</span>
                  </div>
                ) : orders.length > 0 ? (
                  <div className="account-orders-list">
                    {orders.map(order => (
                      <div key={order.id} className="account-order-item">
                        <div className="account-order-main">
                          <span className="account-order-num">
                            Commande #{order.order_number || order.id}
                          </span>
                          <span className="account-order-date">
                            {new Date(order.created_at || Date.now()).toLocaleDateString('fr-FR', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })}
                          </span>
                          <span className="account-order-items-preview">
                            {order.items?.map(it => it.name).join(', ') || 'Articles de haute parfumerie'}
                          </span>
                        </div>

                        <div className="account-order-right">
                          <span className="account-order-price">
                            {formatPrice(order.total_amount || order.total || 0)}
                          </span>
                          <Link
                            to={`/commande/suivi?num=${encodeURIComponent(order.order_number || order.id)}&phone=${encodeURIComponent(user?.phone || '')}`}
                            className="account-order-track-btn"
                          >
                            <span>Suivre l'envoi</span>
                            <ArrowRight size={13} />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="account-empty-orders">
                    <Package size={32} style={{ opacity: 0.5 }} />
                    <p style={{ margin: 0 }}>
                      Aucune commande enregistrée pour le numéro {user?.phone}.
                    </p>
                    <Link to="/produits" className="btn btn--primary" style={{ padding: '0.6rem 1.25rem', fontSize: '0.85rem' }}>
                      Découvrir la Boutique
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* Quick Navigation Cards */}
            <div className="account-links-grid">
              <Link to="/panier" className="account-nav-card">
                <div className="account-nav-icon">
                  <ShoppingCart size={22} />
                </div>
                <div>
                  <div className="account-nav-title">Mon Panier</div>
                  <div className="account-nav-sub">
                    {count > 0 ? `${count} article${count > 1 ? 's' : ''} sélectionné(s)` : 'Panier actuel'}
                  </div>
                </div>
              </Link>

              <Link to="/commande/suivi" className="account-nav-card">
                <div className="account-nav-icon">
                  <Package size={22} />
                </div>
                <div>
                  <div className="account-nav-title">Suivi de Commande</div>
                  <div className="account-nav-sub">Visualiser votre livreur à Dakar</div>
                </div>
              </Link>

              <Link to="/produits" className="account-nav-card">
                <div className="account-nav-icon">
                  <Flame size={22} />
                </div>
                <div>
                  <div className="account-nav-title">Catalogue des Senteurs</div>
                  <div className="account-nav-sub">Thiouraye, encensoirs & khamaré</div>
                </div>
              </Link>

              <a
                href="https://wa.me/221771234567?text=Bonjour%20Maison%20Bushra%20Machallah,%20je%20suis%20connect%C3%A9%20sur%20mon%20compte%20et%20je%20souhaite%20un%20conseil."
                target="_blank"
                rel="noopener noreferrer"
                className="account-nav-card"
              >
                <div className="account-nav-icon" style={{ color: '#25D366', background: 'rgba(37, 211, 102, 0.12)', borderColor: 'rgba(37, 211, 102, 0.25)' }}>
                  <MessageCircle size={22} />
                </div>
                <div>
                  <div className="account-nav-title">Assistance WhatsApp VIP</div>
                  <div className="account-nav-sub">Conseils personnalisés en direct</div>
                </div>
              </a>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
