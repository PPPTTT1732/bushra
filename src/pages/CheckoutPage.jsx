import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { api, formatPrice, getImageUrl } from '../utils/api';
import { checkoutSchema, validateWithZod } from '../utils/validation';
import { Banknote, Smartphone, Circle, Flame, AlertCircle, Sparkles, CheckCircle2 } from 'lucide-react';
import './CheckoutPage.css';

export default function CheckoutPage() {
  const { items, total, dispatch } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    address: '',
    city: 'Dakar',
    region: '',
    notes: '',
    paymentMethod: 'cash_on_delivery',
  });

  function update(field, value) {
    setForm(f => ({ ...f, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (items.length === 0) return;

    setError('');
    setFieldErrors({});

    // Zod Schema Validation
    const validationData = {
      ...form,
      items: items.map(i => ({
        productId: Number(i.productId),
        variantId: i.variantId ? Number(i.variantId) : null,
        quantity: Number(i.quantity),
      })),
    };

    const validation = validateWithZod(checkoutSchema, validationData);

    if (!validation.success) {
      setFieldErrors(validation.errors);
      setError(validation.firstError);
      window.scrollTo({ top: 180, behavior: 'smooth' });
      return;
    }

    setLoading(true);

    try {
      const orderData = {
        customerName: `${form.firstName} ${form.lastName}`.trim(),
        customerPhone: form.phone.trim(),
        customerEmail: form.email.trim() || undefined,
        customerAddress: form.address.trim(),
        customerCity: form.city,
        customerRegion: form.region.trim() || undefined,
        paymentMethod: form.paymentMethod,
        customerNote: form.notes.trim() || undefined,
        items: items.map(i => ({
          productId: i.productId,
          variantId: i.variantId,
          quantity: i.quantity,
        })),
      };

      const res = await api.createOrder(orderData);
      dispatch({ type: 'CLEAR' });
      const orderRef = res.order?.orderNumber || res.data?.orderNumber || res.data?.id || res.order?.id;
      navigate(`/commande/confirmation?order=${encodeURIComponent(orderRef)}`);
    } catch (err) {
      setError(err.message || 'Une erreur est survenue lors de la commande. Veuillez vérifier vos informations.');
    } finally {
      setLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="checkout-empty">
        <p>Votre panier est vide.</p>
        <Link to="/produits" className="btn btn--primary" style={{ marginTop: '1rem' }}>
          Explorer la boutique
        </Link>
      </div>
    );
  }

  const shipping = total >= 25000 ? 0 : 1500;
  const orderTotal = total + shipping;

  return (
    <div className="checkout-page">
      <div className="container">
        <div className="checkout-breadcrumb">
          <Link to="/panier">← Retour au panier</Link>
        </div>
        <h1 className="display-md checkout-title">Finaliser la commande</h1>

        <form onSubmit={handleSubmit} className="checkout-layout" noValidate>
          {/* Form */}
          <div className="checkout-form">
            {/* Contact */}
            <div className="checkout-section">
              <h2 className="checkout-section__title heading">Informations personnelles</h2>
              
              <div className="form-grid-2">
                <div className={`form-field ${fieldErrors.firstName ? 'form-field--error' : ''}`}>
                  <label htmlFor="checkout-first-name">Prénom *</label>
                  <input
                    id="checkout-first-name"
                    type="text"
                    value={form.firstName}
                    onChange={e => update('firstName', e.target.value)}
                    placeholder="Ex: Fatou"
                  />
                  {fieldErrors.firstName && (
                    <span className="field-error-msg">
                      <AlertCircle size={12} />
                      {fieldErrors.firstName}
                    </span>
                  )}
                </div>

                <div className={`form-field ${fieldErrors.lastName ? 'form-field--error' : ''}`}>
                  <label htmlFor="checkout-last-name">Nom *</label>
                  <input
                    id="checkout-last-name"
                    type="text"
                    value={form.lastName}
                    onChange={e => update('lastName', e.target.value)}
                    placeholder="Ex: Diop"
                  />
                  {fieldErrors.lastName && (
                    <span className="field-error-msg">
                      <AlertCircle size={12} />
                      {fieldErrors.lastName}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-grid-2">
                <div className={`form-field ${fieldErrors.phone ? 'form-field--error' : ''}`}>
                  <label htmlFor="checkout-phone">Téléphone / WhatsApp *</label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    inputMode="tel"
                    value={form.phone}
                    onChange={e => update('phone', e.target.value)}
                    placeholder="+221 77 123 45 67"
                  />
                  {fieldErrors.phone && (
                    <span className="field-error-msg">
                      <AlertCircle size={12} />
                      {fieldErrors.phone}
                    </span>
                  )}
                </div>

                <div className={`form-field ${fieldErrors.email ? 'form-field--error' : ''}`}>
                  <label htmlFor="checkout-email">Email (optionnel)</label>
                  <input
                    id="checkout-email"
                    type="email"
                    value={form.email}
                    onChange={e => update('email', e.target.value)}
                    placeholder="votre@email.com"
                  />
                  {fieldErrors.email && (
                    <span className="field-error-msg">
                      <AlertCircle size={12} />
                      {fieldErrors.email}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Shipping */}
            <div className="checkout-section">
              <h2 className="checkout-section__title heading">Adresse de livraison</h2>
              
              <div className={`form-field ${fieldErrors.address ? 'form-field--error' : ''}`}>
                <label htmlFor="checkout-address">Adresse complète (Quartier, Rue, Repère) *</label>
                <input
                  id="checkout-address"
                  type="text"
                  value={form.address}
                  onChange={e => update('address', e.target.value)}
                  placeholder="Ex: Sacré-Cœur 3, près de la boulangerie..."
                />
                {fieldErrors.address && (
                  <span className="field-error-msg">
                    <AlertCircle size={12} />
                    {fieldErrors.address}
                  </span>
                )}
              </div>

              <div className="form-grid-2">
                <div className={`form-field ${fieldErrors.city ? 'form-field--error' : ''}`}>
                  <label htmlFor="checkout-city">Ville / Zone *</label>
                  <select
                    id="checkout-city"
                    value={form.city}
                    onChange={e => update('city', e.target.value)}
                  >
                    {['Dakar', 'Guédiawaye', 'Pikine', 'Rufisque', 'Thiès', 'Mbour / Saly', 'Saint-Louis', 'Touba', 'Kaolack', 'Ziguinchor', 'Autre Région'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  {fieldErrors.city && (
                    <span className="field-error-msg">
                      <AlertCircle size={12} />
                      {fieldErrors.city}
                    </span>
                  )}
                </div>

                <div className={`form-field ${fieldErrors.region ? 'form-field--error' : ''}`}>
                  <label htmlFor="checkout-region">Région / Précision</label>
                  <input
                    id="checkout-region"
                    type="text"
                    value={form.region}
                    onChange={e => update('region', e.target.value)}
                    placeholder="Ex: Dakar Plateau, Almadies, Somone..."
                  />
                </div>
              </div>
            </div>

            {/* Payment */}
            <div className="checkout-section">
              <h2 className="checkout-section__title heading">Mode de paiement</h2>
              <div className="payment-options">
                {[
                  { value: 'cash_on_delivery', label: 'Paiement à la livraison', icon: <Banknote size={20} strokeWidth={1.5} />, desc: 'Espèces remises en main propre au livreur' },
                  { value: 'wave', label: 'Wave Sénégal', icon: <Smartphone size={20} strokeWidth={1.5} />, desc: 'Paiement instantané sans frais via Wave' },
                  { value: 'orange_money', label: 'Orange Money', icon: <Circle size={20} strokeWidth={1.5} />, desc: 'Transfert sécurisé Orange Money Sénégal' },
                ].map(opt => (
                  <label key={opt.value} className={`payment-option ${form.paymentMethod === opt.value ? 'payment-option--active' : ''}`}>
                    <input
                      type="radio"
                      name="payment"
                      value={opt.value}
                      checked={form.paymentMethod === opt.value}
                      onChange={() => update('paymentMethod', opt.value)}
                    />
                    <span className="payment-option__icon">{opt.icon}</span>
                    <div>
                      <div className="payment-option__label">{opt.label}</div>
                      <div className="payment-option__desc">{opt.desc}</div>
                    </div>
                  </label>
                ))}
              </div>
              {fieldErrors.paymentMethod && (
                <span className="field-error-msg">
                  <AlertCircle size={12} />
                  {fieldErrors.paymentMethod}
                </span>
              )}
            </div>

            {/* Notes */}
            <div className="checkout-section">
              <div className={`form-field ${fieldErrors.notes ? 'form-field--error' : ''}`}>
                <label htmlFor="checkout-notes">Notes / Instructions particulières pour le livreur</label>
                <textarea
                  id="checkout-notes"
                  value={form.notes}
                  onChange={e => update('notes', e.target.value)}
                  rows={3}
                  placeholder="Ex: Appeler à l'arrivée, livraison souhaitée en fin d'après-midi..."
                />
                {fieldErrors.notes && (
                  <span className="field-error-msg">
                    <AlertCircle size={12} />
                    {fieldErrors.notes}
                  </span>
                )}
              </div>
            </div>

            {error && (
              <div className="checkout-error">
                <AlertCircle size={16} strokeWidth={2} />
                <span>{error}</span>
              </div>
            )}

            <button type="submit" className="btn btn--primary btn--full checkout-submit" disabled={loading}>
              {loading ? 'Validation en cours…' : `Confirmer la commande — ${formatPrice(orderTotal)}`}
            </button>
          </div>

          {/* Order summary */}
          <div className="checkout-summary">
            <h2 className="heading checkout-summary__title">Votre commande</h2>
            <div className="checkout-items">
              {items.map((item, i) => (
                <div key={i} className="checkout-item">
                  <div className="checkout-item__img">
                    {item.image ? <img src={getImageUrl(item.image)} alt={item.name} /> : <Flame size={20} strokeWidth={1.5} />}
                    <span className="checkout-item__qty">{item.quantity}</span>
                  </div>
                  <div className="checkout-item__info">
                    <div className="checkout-item__name">{item.name}</div>
                    {item.variantName && <div className="checkout-item__variant">{item.variantName}</div>}
                  </div>
                  <div className="checkout-item__price">{formatPrice(item.price * item.quantity)}</div>
                </div>
              ))}
            </div>
            <div className="checkout-totals">
              <div className="checkout-total-line">
                <span>Sous-total</span><span>{formatPrice(total)}</span>
              </div>
              <div className="checkout-total-line">
                <span>Livraison</span>
                <span style={{ color: shipping === 0 ? '#4ade80' : 'inherit' }}>
                  {shipping === 0 ? 'Gratuite (Offerte)' : formatPrice(shipping)}
                </span>
              </div>
              <div className="checkout-total-line checkout-total-line--final">
                <span>Total à régler</span><span>{formatPrice(orderTotal)}</span>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
