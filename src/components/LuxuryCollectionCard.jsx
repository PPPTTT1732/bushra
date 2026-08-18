import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Sparkles, MessageCircle, Layers } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import './LuxuryCollectionCard.css';

export default function LuxuryCollectionCard({
  id,
  name,
  subtitle,
  desc,
  img,
  tag = 'Collection Exclusive',
  badge = 'Haute Parfumerie',
  notes = '',
  countText = 'Créations disponibles',
  link = '/produits',
  index = 0,
  accentColor = '#E8B86D',
}) {
  const { shopInfo } = useShop();
  const cardRef = useRef(null);

  const waRaw = shopInfo?.whatsapp || '+221771234567';
  const waNumber = waRaw.replace(/[^0-9]/g, '');

  function handleMouseMove(e) {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rX = ((y - centerY) / centerY) * -6;
    const rY = ((x - centerX) / centerX) * 6;

    const glareX = (x / rect.width) * 100;
    const glareY = (y / rect.height) * 100;

    card.style.transform = `perspective(1000px) rotateX(${rX.toFixed(2)}deg) rotateY(${rY.toFixed(2)}deg) translateY(-6px) scale3d(1.015, 1.015, 1.015)`;
    const glare = card.querySelector('.luxury-col-card__glare');
    if (glare) {
      glare.style.background = `radial-gradient(circle at ${glareX.toFixed(1)}% ${glareY.toFixed(1)}%, rgba(232, 184, 109, 0.22) 0%, transparent 65%)`;
    }
  }

  function handleMouseEnter() {
    const card = cardRef.current;
    if (card) {
      card.classList.add('luxury-col-card--hovered');
    }
  }

  function handleMouseLeave() {
    const card = cardRef.current;
    if (card) {
      card.classList.remove('luxury-col-card--hovered');
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px) scale3d(1, 1, 1)';
      const glare = card.querySelector('.luxury-col-card__glare');
      if (glare) {
        glare.style.background = 'transparent';
      }
    }
  }

  function handleQuickWA(e) {
    e.preventDefault();
    e.stopPropagation();
    const msg = `Bonjour Maison Bushra Machallah,\n\nJe suis très intéressé(e) par votre univers *"${name}"* (${notes || desc}).\nPourriez-vous me conseiller sur les pièces phares actuellement disponibles en boutique ? Merci !`;
    window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`, '_blank');
  }

  return (
    <article className="luxury-col-card-wrapper">
      <div
        ref={cardRef}
        className="luxury-col-card"
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* Dynamic Specular Gold Glare Overlay */}
        <div className="luxury-col-card__glare" aria-hidden="true" />

        {/* Ambient Top Glow */}
        <div className="luxury-col-card__glow" aria-hidden="true" />
        <div className="luxury-col-card__border-frame" aria-hidden="true" />

        {/* ── Visual Studio Showcase ─────────────────────────── */}
        <div className="luxury-col-card__visual">
          <div className="luxury-col-card__image-canvas">
            <img
              src={img}
              alt={name}
              className="luxury-col-card__img"
              loading="lazy"
              decoding="async"
              width={400}
              height={320}
            />
            <div className="luxury-col-card__ambient-radial" aria-hidden="true" />
            <div className="luxury-col-card__podium-shadow" aria-hidden="true" />
          </div>

          {/* Floating Badges */}
          <div className="luxury-col-card__badges">
            <span className="luxury-col-card__tag">
              <Sparkles size={11} className="luxury-sparkle-icon" />
              <span>{tag}</span>
            </span>
          </div>

          <div className="luxury-col-card__top-right-badge">
            <span className="luxury-col-card__badge-pill">
              {badge}
            </span>
          </div>

          {/* Quick WhatsApp Inquiry overlay button */}
          <button
            type="button"
            className="luxury-col-card__wa-pill"
            onClick={handleQuickWA}
            title={`Conseil WhatsApp pour ${name}`}
            aria-label="Conseil direct sur WhatsApp"
          >
            <MessageCircle size={14} className="luxury-wa-icon" />
            <span>Conseil 1-Clic</span>
          </button>
        </div>

        {/* ── Content Details ─────────────────────────────────── */}
        <div className="luxury-col-card__content">
          <div className="luxury-col-card__header">
            {subtitle && (
              <span className="luxury-col-card__subtitle">{subtitle}</span>
            )}
            <h3 className="luxury-col-card__title">
              <Link to={link}>{name}</Link>
            </h3>
          </div>

          {/* Olfactory / Material Signature Notes */}
          {notes && (
            <div className="luxury-col-card__notes">
              <Sparkles size={12} className="luxury-col-card__notes-icon" />
              <span className="luxury-col-card__notes-text">{notes}</span>
            </div>
          )}

          <p className="luxury-col-card__desc">{desc}</p>

          {/* Footer Action Bar */}
          <div className="luxury-col-card__footer">
            <div className="luxury-col-card__count">
              <Layers size={13} className="luxury-col-card__count-icon" />
              <span>{countText}</span>
            </div>

            <Link to={link} className="luxury-col-card__cta">
              <span>Explorer</span>
              <div className="luxury-col-card__cta-circle">
                <ArrowRight size={14} strokeWidth={2.4} />
              </div>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
