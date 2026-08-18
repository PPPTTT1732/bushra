import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api, formatPrice } from '../utils/api';
import { trackOrderNumberSchema, trackPhoneSchema, validateWithZod } from '../utils/validation';
import TransparentLogo from '../components/TransparentLogo';
import {
  Search,
  Phone,
  Package,
  CheckCircle2,
  Clock,
  Truck,
  Sparkles,
  Home,
  MessageCircle,
  Calendar,
  CreditCard,
  MapPin,
  AlertCircle,
  ArrowRight,
  ChevronRight,
  RotateCcw,
  ShoppingBag,
  Flame,
  ShieldCheck,
  User
} from 'lucide-react';
import './OrderTrackingPage.css';

export default function OrderTrackingPage() {
  const [params, setSearchParams] = useSearchParams();
  const initialOrderNum = params.get('order') || '';
  const { user } = useAuth();

  // Search mode: 'number' (by order number) or 'phone' (by phone / my orders)
  const [searchMode, setSearchMode] = useState('number');

  // Form states
  const [orderNumber, setOrderNumber] = useState(initialOrderNum);
  const [phone, setPhone] = useState(user?.phone ? user.phone.replace('+221', '').trim() : '');

  // Tracking state
  const [activeOrder, setActiveOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // "Mes Commandes" multi-orders list
  const [clientOrders, setClientOrders] = useState([]);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState('');
  const [hasSearchedPhone, setHasSearchedPhone] = useState(false);

  // Status progression definitions
  const trackingSteps = [
    {
      key: 'pending',
      title: 'Commande Reçue',
      description: 'Votre commande a été enregistrée dans notre atelier.',
      icon: <Clock size={20} />,
      detail: 'Validation en cours par notre service client.',
    },
    {
      key: 'confirmed',
      title: 'Commande Confirmée',
      description: 'Articles réservés et validés pour expédition.',
      icon: <CheckCircle2 size={20} />,
      detail: 'Paiement à la livraison sélectionné.',
    },
    {
      key: 'processing',
      title: 'Préparation & Parfumage',
      description: 'Mise en flacon, imprégnation et emballage précieux.',
      icon: <Sparkles size={20} />,
      detail: 'Nos maîtres parfumeurs préparent votre coffret.',
    },
    {
      key: 'shipped',
      title: 'En Cours de Livraison',
      description: 'Le livreur est en route vers votre adresse.',
      icon: <Truck size={20} />,
      detail: 'Livraison express à Dakar et régions.',
    },
    {
      key: 'delivered',
      title: 'Livrée avec Succès',
      description: 'Votre colis a été remis en main propre.',
      icon: <Home size={20} />,
      detail: 'Merci pour votre confiance en la Maison Bushra.',
    },
  ];

  // Map backend status to index
  function getStatusIndex(status) {
    const s = String(status || '').toLowerCase();
    if (s === 'pending') return 0;
    if (s === 'confirmed') return 1;
    if (s === 'processing' || s === 'in_preparation') return 2;
    if (s === 'shipped' || s === 'out_for_delivery' || s === 'en_cours') return 3;
    if (s === 'delivered' || s === 'livree') return 4;
    return 0;
  }

  // Auto-track if URL contains order param
  useEffect(() => {
    if (initialOrderNum) {
      trackByNumber(initialOrderNum);
    } else if (user?.phone) {
      // Auto fetch logged in user orders
      loadUserOrders(user.phone);
    }
  }, [initialOrderNum, user]);

  async function trackByNumber(num) {
    const targetNum = num || orderNumber;
    const validation = validateWithZod(trackOrderNumberSchema, { orderNumber: targetNum });
    if (!validation.success) {
      setError(validation.firstError);
      return;
    }

    setLoading(true);
    setError('');
    setActiveOrder(null);

    try {
      const res = await api.trackOrder(targetNum.trim(), '');
      if (res?.data) {
        setActiveOrder(res.data);
      } else {
        setError('Aucune commande trouvée avec cette référence.');
      }
    } catch (err) {
      setError(err.message || 'Commande introuvable. Vérifiez la référence saisie.');
    } finally {
      setLoading(false);
    }
  }

  async function loadUserOrders(phoneNumber) {
    const p = phoneNumber || phone;
    const validation = validateWithZod(trackPhoneSchema, { phone: p });
    if (!validation.success) {
      setListError(validation.firstError);
      return;
    }

    const cleanDigits = String(p || '').replace(/[\s\-\+\(\)]/g, '');
    setLoadingList(true);
    setListError('');
    setHasSearchedPhone(true);

    try {
      const res = await api.getClientOrders(cleanDigits);
      if (res?.data) {
        // Sort descending (le plus récent en haut)
        const sorted = [...res.data].sort(
          (a, b) => new Date(b.created_at || b.date).getTime() - new Date(a.created_at || a.date).getTime() || b.id - a.id
        );
        setClientOrders(sorted);
        if (sorted.length === 0) {
          setListError('Aucune commande enregistrée pour ce numéro de téléphone.');
        }
      }
    } catch (err) {
      setListError(err.message || 'Impossible de récupérer les commandes.');
    } finally {
      setLoadingList(false);
    }
  }

  function handleNumberSubmit(e) {
    e.preventDefault();
    trackByNumber(orderNumber);
  }

  function handlePhoneSubmit(e) {
    e.preventDefault();
    loadUserOrders(phone);
  }

  function selectOrderToTrack(orderItem) {
    setActiveOrder(orderItem);
    setOrderNumber(orderItem.order_number || String(orderItem.id));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const currentIdx = activeOrder ? getStatusIndex(activeOrder.status) : 0;
  const isFinished = activeOrder?.status === 'delivered';

  return (
    <main className="order-tracking-page">
      <div className="order-tracking-page__bg-glow" aria-hidden="true" />

      <div className="order-tracking-page__container">
        {/* Header Title */}
        <div className="order-tracking-header">
          <div className="order-tracking-header__badge">
            <Sparkles size={13} />
            <span>Suivi de Commande en Direct</span>
          </div>
          <h1 className="order-tracking-header__title">Où est ma commande ?</h1>
          <p className="order-tracking-header__subtitle">
            Consultez l'avancement de votre commande ou retrouvez l'historique complet de vos achats.
          </p>
        </div>

        {/* MODE TABS (Recherche par numéro / Mes commandes) */}
        {!activeOrder && (
          <div className="order-tracking-tabs">
            <button
              type="button"
              className={`order-tracking-tab ${searchMode === 'number' ? 'order-tracking-tab--active' : ''}`}
              onClick={() => setSearchMode('number')}
            >
              <Search size={16} />
              <span>Numéro de commande</span>
            </button>
            <button
              type="button"
              className={`order-tracking-tab ${searchMode === 'phone' ? 'order-tracking-tab--active' : ''}`}
              onClick={() => {
                setSearchMode('phone');
                if (user?.phone && clientOrders.length === 0) {
                  loadUserOrders(user.phone);
                }
              }}
            >
              <Package size={16} />
              <span>Mes Commandes (Téléphone)</span>
            </button>
          </div>
        )}

        {/* ═══════════════════════════════════════════
            SEARCH FORMS
            ═══════════════════════════════════════════ */}
        {!activeOrder && searchMode === 'number' && (
          <div className="order-search-card">
            <form onSubmit={handleNumberSubmit} className="order-search-form" noValidate>
              <div className="order-search-field">
                <label htmlFor="track-order-num" className="order-search-label">
                  <span>Numéro de commande</span>
                  <span className="order-search-hint">Ex: BM-2024-001 ou #10482</span>
                </label>
                <div className="order-search-input-wrap">
                  <Package size={18} className="order-search-icon" />
                  <input
                    id="track-order-num"
                    type="text"
                    value={orderNumber}
                    onChange={e => setOrderNumber(e.target.value)}
                    placeholder="BM-..."
                    autoFocus
                    className="order-search-input"
                  />
                </div>
              </div>

              {error && (
                <div className="order-track-error">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="order-search-submit-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="order-track-spinner" />
                    <span>Recherche en cours…</span>
                  </>
                ) : (
                  <>
                    <Search size={18} />
                    <span>Suivre ma commande</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <div className="order-search-footer">
              <span>Vous ne retrouvez pas votre numéro ? </span>
              <button
                type="button"
                onClick={() => setSearchMode('phone')}
                className="order-search-switch-link"
              >
                Retrouver toutes mes commandes avec mon numéro de téléphone ➔
              </button>
            </div>
          </div>
        )}

        {!activeOrder && searchMode === 'phone' && (
          <div className="order-search-card">
            <form onSubmit={handlePhoneSubmit} className="order-search-form" noValidate>
              <div className="order-search-field">
                <label htmlFor="track-phone-num" className="order-search-label">
                  <span>Votre Numéro de Téléphone</span>
                  <span className="order-search-hint">Pour afficher toutes vos commandes</span>
                </label>
                <div className="order-search-phone-wrap">
                  <div className="order-phone-prefix">
                    <span>🇸🇳</span>
                    <span>+221</span>
                  </div>
                  <input
                    id="track-phone-num"
                    type="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="77 123 45 67"
                    autoFocus
                    className="order-search-input"
                  />
                </div>
              </div>

              {listError && (
                <div className="order-track-error">
                  <AlertCircle size={16} />
                  <span>{listError}</span>
                </div>
              )}

              <button
                type="submit"
                className="order-search-submit-btn"
                disabled={loadingList}
              >
                {loadingList ? (
                  <>
                    <span className="order-track-spinner" />
                    <span>Chargement de vos commandes…</span>
                  </>
                ) : (
                  <>
                    <Package size={18} />
                    <span>Afficher mes commandes</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            {/* List of customer orders with newest on top */}
            {clientOrders.length > 0 && (
              <div className="client-orders-section">
                <div className="client-orders-header">
                  <h3 className="client-orders-title">
                    Vos commandes trouvées ({clientOrders.length})
                  </h3>
                  <span className="client-orders-order-hint">Classées de la plus récente à la plus ancienne</span>
                </div>

                <div className="client-orders-grid">
                  {clientOrders.map((ord, idx) => {
                    const statusDef = trackingSteps[getStatusIndex(ord.status)];
                    const dateStr = ord.created_at
                      ? new Date(ord.created_at).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })
                      : 'Date récente';

                    return (
                      <div
                        key={ord.id || idx}
                        onClick={() => selectOrderToTrack(ord)}
                        className="client-order-card"
                        role="button"
                        tabIndex={0}
                      >
                        <div className="client-order-card__top">
                          <div className="client-order-card__num-wrap">
                            <span className="client-order-card__badge-recency">
                              {idx === 0 ? 'Dernière commande' : `#${idx + 1}`}
                            </span>
                            <strong className="client-order-card__num">
                              #{ord.order_number || ord.id}
                            </strong>
                          </div>
                          <span className={`order-pill order-pill--${ord.status}`}>
                            {statusDef.title}
                          </span>
                        </div>

                        <div className="client-order-card__mid">
                          <div className="client-order-card__date">
                            <Calendar size={13} />
                            <span>{dateStr}</span>
                          </div>
                          <div className="client-order-card__items">
                            <ShoppingBag size={13} />
                            <span>
                              {ord.items?.length || 1} article{(ord.items?.length || 1) > 1 ? 's' : ''}
                            </span>
                          </div>
                        </div>

                        <div className="client-order-card__bottom">
                          <span className="client-order-card__amount">
                            {formatPrice(ord.total_amount || 0)} FCFA
                          </span>
                          <span className="client-order-card__cta">
                            <span>Suivre l'acheminement</span>
                            <ChevronRight size={15} />
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ═══════════════════════════════════════════
            ACTIVE ORDER LIVE TRACKING VIEW
            ═══════════════════════════════════════════ */}
        {activeOrder && (
          <div className="order-live-view">
            {/* Top Navigation Action */}
            <div className="order-live-topbar">
              <button
                type="button"
                onClick={() => setActiveOrder(null)}
                className="order-back-btn"
              >
                <RotateCcw size={15} />
                <span>Rechercher une autre commande</span>
              </button>

              <div className="order-ref-pill">
                <span>Réf :</span>
                <strong>#{activeOrder.order_number || activeOrder.id}</strong>
              </div>
            </div>

            {/* Main Order Tracking Status Banner */}
            <div className="order-live-banner">
              <div className="order-live-banner__header">
                <div className="order-live-banner__left">
                  <span className="order-live-banner__label">Statut Actuel</span>
                  <h2 className="order-live-banner__status-name">
                    {trackingSteps[currentIdx]?.title}
                  </h2>
                  <p className="order-live-banner__desc">
                    {trackingSteps[currentIdx]?.description}
                  </p>
                </div>
                <div className="order-live-banner__right">
                  <div className="order-live-badge-glow">
                    <span className="order-live-badge-pulse" />
                    <span>En temps réel</span>
                  </div>
                  <span className="order-live-banner__date">
                    {activeOrder.created_at
                      ? new Date(activeOrder.created_at).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'Commande récente'}
                  </span>
                </div>
              </div>

              {/* Animated Progress Timeline Bar */}
              <div className="tracking-timeline-wrap">
                <div className="tracking-timeline-bar-bg">
                  <div
                    className="tracking-timeline-bar-fill"
                    style={{
                      width: `${(currentIdx / (trackingSteps.length - 1)) * 100}%`,
                    }}
                  />
                </div>

                <div className="tracking-timeline-steps">
                  {trackingSteps.map((step, idx) => {
                    const isPassed = idx < currentIdx;
                    const isCurrent = idx === currentIdx;

                    return (
                      <div
                        key={step.key}
                        className={`tracking-step-node ${
                          isPassed ? 'tracking-step-node--done' : ''
                        } ${isCurrent ? 'tracking-step-node--current' : ''}`}
                      >
                        <div className="tracking-step-node__disc">
                          {isPassed ? (
                            <CheckCircle2 size={16} strokeWidth={2.5} />
                          ) : (
                            step.icon
                          )}
                          {isCurrent && <div className="tracking-step-node__halo" />}
                        </div>
                        <span className="tracking-step-node__title">{step.title}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Delivery & Customer Info Bento */}
            <div className="order-info-grid">
              {/* Delivery Address & Contact Card */}
              <div className="order-info-card">
                <div className="order-info-card__title-wrap">
                  <MapPin size={18} className="text-amber" />
                  <h3>Adresse & Destination</h3>
                </div>
                <div className="order-info-card__content">
                  <p className="order-info-client-name">
                    {activeOrder.customer_name || 'Client Privilège'}
                  </p>
                  <p className="order-info-address">
                    {activeOrder.shipping_address || activeOrder.customer_city || 'Dakar, Sénégal'}
                  </p>
                  <div className="order-info-phone-row">
                    <Phone size={14} />
                    <span>{activeOrder.customer_phone || '+221 77 123 45 67'}</span>
                  </div>
                  <div className="order-info-city-tag">
                    <span>Zone de livraison : <strong>{activeOrder.customer_city || 'Dakar'}</strong></span>
                  </div>
                </div>
              </div>

              {/* Payment & Courier Info */}
              <div className="order-info-card">
                <div className="order-info-card__title-wrap">
                  <CreditCard size={18} className="text-amber" />
                  <h3>Paiement & Acheminement</h3>
                </div>
                <div className="order-info-card__content">
                  <div className="order-info-row">
                    <span className="order-info-muted">Mode de paiement :</span>
                    <strong className="order-info-highlight">
                      {activeOrder.payment_method === 'wave'
                        ? 'Wave Sénégal'
                        : activeOrder.payment_method === 'orange_money'
                        ? 'Orange Money'
                        : 'Paiement à la livraison (Espèces/Mobile)'}
                    </strong>
                  </div>
                  <div className="order-info-row">
                    <span className="order-info-muted">Délai estimé :</span>
                    <strong>
                      {activeOrder.customer_city?.toLowerCase().includes('dakar') || !activeOrder.customer_city
                        ? 'Livraison Express (2h à 24h)'
                        : 'Expédition Régions (24h à 48h)'}
                    </strong>
                  </div>
                  <div className="order-info-row">
                    <span className="order-info-muted">Total Commande :</span>
                    <strong className="order-info-total-price">
                      {formatPrice(activeOrder.total_amount || 0)} FCFA
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Articles Details in Order */}
            {activeOrder.items && activeOrder.items.length > 0 && (
              <div className="order-items-card">
                <div className="order-items-card__header">
                  <ShoppingBag size={18} className="text-amber" />
                  <h3>Contenu de votre colis ({activeOrder.items.length})</h3>
                </div>

                <div className="order-items-list">
                  {activeOrder.items.map((item, i) => (
                    <div key={i} className="order-item-row">
                      <div className="order-item-row__left">
                        <div className="order-item-icon-box">
                          <Flame size={18} className="text-amber" />
                        </div>
                        <div>
                          <h4 className="order-item-name">
                            {item.product_name || item.name || 'Senteur Bushra'}
                          </h4>
                          <span className="order-item-qty">
                            Quantité : <strong>{item.quantity || 1}</strong>
                          </span>
                        </div>
                      </div>
                      <div className="order-item-row__right">
                        <span className="order-item-price">
                          {formatPrice((item.unit_price || item.price || 0) * (item.quantity || 1))} FCFA
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Direct WhatsApp Contact for this Order */}
            <div className="order-support-card">
              <div className="order-support-left">
                <div className="order-support-icon">
                  <MessageCircle size={24} />
                </div>
                <div>
                  <h4 className="order-support-title">Une question sur cette livraison ?</h4>
                  <p className="order-support-desc">
                    Notre équipe est disponible 7j/7 pour vous renseigner sur votre commande #{activeOrder.order_number || activeOrder.id}.
                  </p>
                </div>
              </div>
              <a
                href={`https://wa.me/221771234567?text=${encodeURIComponent(
                  `Bonjour Bushra Machallah, je souhaite avoir des informations sur ma commande #${activeOrder.order_number || activeOrder.id}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="order-support-whatsapp-btn"
              >
                <MessageCircle size={18} />
                <span>Contacter sur WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
