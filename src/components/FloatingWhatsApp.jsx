import React, { useState } from 'react';
import { MessageCircle, X, Sparkles, Send } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import './FloatingWhatsApp.css';

export default function FloatingWhatsApp() {
  const { shopInfo } = useShop();
  const [showTooltip, setShowTooltip] = useState(true);

  const waRaw = shopInfo?.whatsapp || '+221771234567';
  const waNumber = waRaw.replace(/[^0-9]/g, '') || '221771234567';
  const waText = encodeURIComponent('Bonjour Maison Bushra Machallah, je souhaite un conseil olfactif et découvrir vos créations royales.');
  const waUrl = `https://wa.me/${waNumber}?text=${waText}`;

  return (
    <div className="floating-wa-container" id="floating-whatsapp-widget">
      {/* Floating Tooltip Bubble */}
      {showTooltip && (
        <div className="floating-wa-tooltip">
          <button
            type="button"
            className="floating-wa-tooltip__close"
            onClick={(e) => {
              e.stopPropagation();
              setShowTooltip(false);
            }}
            aria-label="Fermer le message"
          >
            <X size={12} />
          </button>
          <div className="floating-wa-tooltip__header">
            <Sparkles size={12} className="gold-icon" />
            <span>Maison Bushra VIP</span>
          </div>
          <p className="floating-wa-tooltip__text">
            Besoin d'un conseil sur le <strong>Thiouraye</strong> ou un <strong>Encensoir</strong> ?
          </p>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="floating-wa-tooltip__btn"
          >
            <span>Discuter en direct</span>
            <Send size={12} />
          </a>
        </div>
      )}

      {/* Floating Main Button */}
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="floating-wa-btn"
        aria-label="Contacter la Maison Bushra sur WhatsApp"
        title="WhatsApp VIP direct"
      >
        <span className="floating-wa-pulse" aria-hidden="true" />
        <span className="floating-wa-pulse floating-wa-pulse--second" aria-hidden="true" />
        <div className="floating-wa-icon-wrap">
          <MessageCircle size={26} strokeWidth={2.2} />
        </div>
        <span className="floating-wa-status-dot" aria-hidden="true" />
      </a>
    </div>
  );
}
