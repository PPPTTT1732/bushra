// ── ORDER CONFIRMATION ───────────────────────────────────────
import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { Check, Phone, Package, FileText, CheckCircle, Truck, Home, Leaf, FlaskConical, Globe, Gem, Mail, MapPin, MessageCircle } from 'lucide-react';
import { api } from '../utils/api';
import './SimplePages.css';

export function OrderConfirmationPage() {
  const [params] = useSearchParams();
  const orderNum = params.get('order');

  useEffect(() => {
    // Luxury golden confetti bursts
    const end = Date.now() + 1.6 * 1000;
    const colors = ['#E8B86D', '#C5933A', '#FFF0C8', '#D4AF37'];

    (function frame() {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: colors,
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: colors,
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    })();
  }, []);

  return (
    <div className="simple-page">
      <div className="container simple-page__content">
        <div className="confirm-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--color-amber)" strokeWidth="1.5">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <h1 className="display-lg confirm-title">Commande confirmée !</h1>
        {orderNum && (
          <div className="confirm-order-num">
            <span className="label">Numéro de commande</span>
            <strong className="confirm-order-num__val">#{orderNum}</strong>
          </div>
        )}
        <p className="body-lg confirm-desc">
          Merci pour votre commande ! Nous vous contacterons sous peu pour confirmer 
          la livraison. Gardez votre numéro de commande pour le suivi.
        </p>
        <div className="confirm-actions">
          <Link to="/commande/suivi" className="btn btn--primary">
            Suivre ma commande
          </Link>
          <Link to="/produits" className="btn btn--outline">
            Continuer mes achats
          </Link>
        </div>
        <div className="confirm-info">
          <div className="confirm-info__item">
            <Phone size={18} strokeWidth={1.5} />
            <span>Besoin d'aide ? Appelez-nous au <strong>+221 77 123 45 67</strong></span>
          </div>
          <div className="confirm-info__item">
            <Package size={18} strokeWidth={1.5} />
            <span>Livraison estimée : <strong>1–3 jours ouvrables</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── ABOUT PAGE ────────────────────────────────────────────────
export function AboutPage() {
  return (
    <div className="simple-page">
      <div className="about-hero">
        <div className="about-hero__bg" style={{ backgroundImage: 'url(/bacground-image.png)' }} />
        <div className="about-hero__overlay" />
        <div className="container about-hero__content">
          <span className="label" style={{ color: 'var(--color-amber)' }}>Notre histoire</span>
          <h1 className="display-xl" style={{ marginTop: '0.75rem' }}>
            L'art des senteurs<br /><em>sénégalaises</em>
          </h1>
        </div>
      </div>

      <div className="container about-body">
        <div className="about-section">
          <div className="about-text">
            <h2 className="display-md">Qui sommes-nous ?</h2>
            <div className="divider divider--left" />
            <p className="body-lg" style={{ color: 'var(--color-ash)' }}>
              Bushra Machallah est une boutique en ligne spécialisée dans les produits de senteur 
              traditionnels du Sénégal. Fondée avec passion, nous proposons une sélection 
              authentique d'encens, de bakhours, d'huiles parfumées et d'encensoirs artisanaux.
            </p>
            <p className="body" style={{ color: 'var(--color-smoke)', marginTop: '1rem' }}>
              Notre mission est de valoriser le patrimoine olfactif sénégalais et de le rendre 
              accessible à tous. Chaque produit est soigneusement sélectionné pour sa qualité, 
              son authenticité et son respect des traditions ancestrales.
            </p>
          </div>

          <div className="about-values">
            {[
              { icon: <Leaf size={32} strokeWidth={1.5} />, title: '100% Naturel', desc: 'Tous nos produits sont naturels, sans additifs chimiques.', img: '/paniers-vetiver.png' },
              { icon: <FlaskConical size={32} strokeWidth={1.5} />, title: 'Artisanal', desc: 'Fabriqués à la main par des artisans sénégalais.', img: '/encensoir6.png' },
              { icon: <Globe size={32} strokeWidth={1.5} />, title: 'Local', desc: 'Nous soutenons les producteurs locaux du Sénégal.', img: '/gowe-thiouray.png' },
              { icon: <Gem size={32} strokeWidth={1.5} />, title: 'Premium', desc: 'Une sélection rigoureuse des meilleurs produits.', img: '/encensoir2.png' },
            ].map((v, i) => (
              <div key={i} className="about-value-card">
                <div className="about-value-card__img-wrap">
                  <img src={v.img} alt={v.title} className="about-value-card__img" />
                </div>
                <h3 className="heading" style={{ marginBottom: '0.4rem', marginTop: '0.75rem' }}>{v.title}</h3>
                <p style={{ color: 'var(--color-smoke)', fontSize: '0.85rem' }}>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Product showcase */}
        <div className="about-products">
          <h2 className="display-md" style={{ textAlign: 'center', marginBottom: 'var(--space-xl)' }}>
            Quelques-uns de nos produits
          </h2>
          <div className="about-products__grid">
            {[
              { img: '/encensoir1.png', name: 'Mabkhara Prestige' },
              { img: '/encensoir3.png', name: 'Mabkhara Noir' },
              { img: '/sprays.png', name: 'Collection Sprays' },
              { img: '/encensoir5.png', name: 'Mabkhara Bois' },
            ].map((p, i) => (
              <div key={i} className="about-product-thumb">
                <img src={p.img} alt={p.name} />
                <span>{p.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="about-cta">
          <h2 className="display-md">Prêt à découvrir nos senteurs ?</h2>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '2rem' }}>
            <Link to="/produits" className="btn btn--primary">Explorer la boutique</Link>
            <Link to="/contact" className="btn btn--outline">Nous contacter</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export { default as ContactPage } from './ContactPage';
export { default as CollectionsPage } from './CollectionsPage';
