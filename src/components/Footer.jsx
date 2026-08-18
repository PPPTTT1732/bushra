import React from 'react';
import { Link } from 'react-router-dom';
import { 
  MessageCircle, Phone, MapPin, Mail, Clock, CreditCard, Smartphone,
  Instagram, Facebook, Youtube, Twitter, Linkedin, Sparkles, ShieldCheck,
  CheckCircle2, ArrowRight
} from 'lucide-react';
import './Footer.css';
import TransparentLogo from './TransparentLogo';
import { useShop } from '../context/ShopContext';

export default function Footer() {
  const { shopInfo } = useShop();

  const waRaw = shopInfo?.socials?.whatsapp || shopInfo?.whatsapp || '+221771234567';
  const waNumber = waRaw.replace(/[^0-9]/g, '');

  const socials = shopInfo?.socials || {};

  const socialLinks = [
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      handle: shopInfo?.whatsapp || '+221 77 123 45 67',
      url: waNumber ? `https://wa.me/${waNumber}` : null,
      icon: <MessageCircle size={18} />,
      cls: 'footer-social-pill--wa',
      color: '#25D366'
    },
    {
      id: 'instagram',
      name: 'Instagram',
      handle: '@bushra_machallah',
      url: socials.instagram || 'https://instagram.com/bushra_machallah',
      icon: <Instagram size={18} />,
      cls: 'footer-social-pill--ig',
      color: '#E1306C'
    },
    {
      id: 'tiktok',
      name: 'TikTok',
      handle: '@bushramachallah',
      url: socials.tiktok || 'https://tiktok.com/@bushramachallah',
      icon: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298-.002.595.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.86 4.46V12.9a8.16 8.16 0 0 0 5.73 2.27v-3.45a4.74 4.74 0 0 1-3.77-1.48 4.74 4.74 0 0 1-1.23-3.55z"/>
        </svg>
      ),
      cls: 'footer-social-pill--tk',
      color: '#00F2FE'
    },
    {
      id: 'facebook',
      name: 'Facebook',
      handle: 'Bushra Machallah',
      url: socials.facebook || 'https://facebook.com/bushramachallah',
      icon: <Facebook size={18} />,
      cls: 'footer-social-pill--fb',
      color: '#1877F2'
    },
    {
      id: 'youtube',
      name: 'YouTube',
      handle: 'Bushra Machallah TV',
      url: socials.youtube || (socials.youtube !== undefined ? socials.youtube : 'https://youtube.com/@bushramachallah'),
      icon: <Youtube size={18} />,
      cls: 'footer-social-pill--yt',
      color: '#FF0000'
    },
    {
      id: 'snapchat',
      name: 'Snapchat',
      handle: 'bushramachallah',
      url: socials.snapchat || (socials.snapchat !== undefined ? socials.snapchat : 'https://snapchat.com/add/bushramachallah'),
      icon: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12.002 2c-3.57 0-6.195 2.535-6.2 5.922 0 .91.24 1.79.7 2.53.11.18.15.39.11.6-.07.39-.48.9-1.28 1.5-.47.35-.91.73-1.07 1.25-.19.64.08 1.25.64 1.56.55.3 1.2.29 1.83.21.36-.05.74-.09 1.13.06.39.15.65.48.87.89.41.77.96 1.45 1.71 1.95.42.28.92.48 1.56.54.64-.06 1.14-.26 1.56-.54.75-.5 1.3-1.18 1.71-1.95.22-.41.48-.74.87-.89.39-.15.77-.11 1.13-.06.63.08 1.28.09 1.83-.21.56-.31.83-.92.64-1.56-.16-.52-.6-.9-1.07-1.25-.8-.6-1.21-1.11-1.28-1.5-.04-.21 0-.42.11-.6.46-.74.7-1.62.7-2.53-.005-3.387-2.63-5.922-6.2-5.922z"/>
        </svg>
      ),
      cls: 'footer-social-pill--sc',
      color: '#FFFC00'
    },
    {
      id: 'twitter',
      name: 'X (Twitter)',
      handle: '@bushramachallah',
      url: socials.twitter || socials.x || null,
      icon: <Twitter size={17} />,
      cls: 'footer-social-pill--tw',
      color: '#1DA1F2'
    },
    {
      id: 'linkedin',
      name: 'LinkedIn',
      handle: 'Bushra Machallah',
      url: socials.linkedin || null,
      icon: <Linkedin size={17} />,
      cls: 'footer-social-pill--li',
      color: '#0A66C2'
    }
  ].filter(s => !!s.url);

  return (
    <footer className="footer" id="site-footer">
      {/* ── Top VIP Social & Community Bar ─────────────────────── */}
      <div className="footer__social-banner">
        <div className="container footer__social-banner-inner">
          <div className="footer__social-banner-text">
            <span className="footer__social-banner-badge">
              <Sparkles size={13} className="text-amber" />
              <span>Rejoignez l’Univers Bushra Machallah</span>
            </span>
            <h3 className="footer__social-banner-title">
              Suivez-nous sur tous nos réseaux sociaux
            </h3>
            <p className="footer__social-banner-desc">
              Découvrez nos rituels d'encens en vidéo, nouveautés exclusives et commandez directement en un clic.
            </p>
          </div>

          <div className="footer__social-pills-wrap">
            {socialLinks.map(s => (
              <a
                key={s.id}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`footer-social-pill ${s.cls}`}
                title={`Suivre sur ${s.name}`}
              >
                <span className="footer-social-pill__icon">{s.icon}</span>
                <span className="footer-social-pill__label">{s.name}</span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* ── Main Footer Navigation Grid ────────────────────────── */}
      <div className="footer__top">
        <div className="container footer__grid">
          {/* Brand Column */}
          <div className="footer__brand">
            <Link to="/" className="footer__logo-wrap" aria-label={shopInfo?.name || 'Bushra Machallah'}>
              <div className="footer__logo-frame">
                <TransparentLogo
                  src={shopInfo?.logo_url || '/logo.png'}
                  alt={shopInfo?.name || 'Bushra Machallah'}
                  className="footer__logo-img"
                  width={90}
                  height={90}
                />
              </div>
              <div>
                <span className="footer__brand-title">{shopInfo?.name || 'Bushra Machallah'}</span>
                <span className="footer__brand-subtitle">{shopInfo?.tagline || 'Haute Parfumerie du Sénégal'}</span>
              </div>
            </Link>

            <p className="footer__desc">
              {shopInfo?.footer?.about || shopInfo?.description || 'Des senteurs authentiques et des encensoirs artisanaux, façonnés avec passion au cœur du Sénégal. Chaque produit est une invitation au voyage intérieur.'}
            </p>

            <div className="footer__brand-guarantee">
              <ShieldCheck size={16} className="text-amber" />
              <span>Artisanat 100% Authentique du Terroir</span>
            </div>
          </div>

          {/* Column 2: Collections */}
          <div className="footer__col">
            <h4 className="footer__col-title">Boutique & Créations</h4>
            <ul className="footer__links">
              <li><Link to="/produits">Tous les produits</Link></li>
              <li><Link to="/collections">Collections Olfactives</Link></li>
              <li><Link to="/produits?category=1">Thiouraye Gowé & Encens</Link></li>
              <li><Link to="/produits?category=2">Encensoirs d'Art & Mabkharas</Link></li>
              <li><Link to="/produits?category=3">Senteurs & Sprays d'Intérieur</Link></li>
              <li><Link to="/produits?category=4">Vétiver Pur & Khamaré</Link></li>
            </ul>
          </div>

          {/* Column 3: Services */}
          <div className="footer__col">
            <h4 className="footer__col-title">Services & Aide</h4>
            <ul className="footer__links">
              <li><Link to="/commande/suivi">Suivre ma commande</Link></li>
              <li><Link to="/contact">Contact & Commande Directe</Link></li>
              <li><Link to="/a-propos">Histoire de la Maison</Link></li>
              <li><Link to="/admin">Administration Boutique</Link></li>
            </ul>
          </div>

          {/* Column 4: Showroom & Contact */}
          <div className="footer__col">
            <h4 className="footer__col-title">Service Client & Showroom</h4>
            <ul className="footer__contact">
              <li>
                <Phone size={16} className="footer__contact-icon" />
                <div>
                  <a href={`tel:${(shopInfo?.phone || '+221771234567').replace(/[^0-9+]/g, '')}`} className="footer__contact-link">
                    {shopInfo?.phone || '+221 77 123 45 67'}
                  </a>
                  {shopInfo?.phone2 && (
                    <div style={{ fontSize: '0.8rem', color: '#A89484' }}>
                      <a href={`tel:${shopInfo.phone2.replace(/[^0-9+]/g, '')}`} className="footer__contact-link">
                        {shopInfo.phone2}
                      </a>
                    </div>
                  )}
                </div>
              </li>
              <li>
                <MessageCircle size={16} className="footer__contact-icon text-wa" />
                <div>
                  <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noopener noreferrer" className="footer__contact-link">
                    WhatsApp : {shopInfo?.whatsapp || '+221 77 123 45 67'}
                  </a>
                </div>
              </li>
              {shopInfo?.email && (
                <li>
                  <Mail size={16} className="footer__contact-icon" />
                  <div>
                    <a href={`mailto:${shopInfo.email}`} className="footer__contact-link">
                      {shopInfo.email}
                    </a>
                  </div>
                </li>
              )}
              <li>
                <MapPin size={16} className="footer__contact-icon" />
                <span>{shopInfo?.address || 'Almadies & Sacré-Cœur, Dakar, Sénégal'}</span>
              </li>
              {shopInfo?.opening_hours && (
                <li>
                  <Clock size={16} className="footer__contact-icon" />
                  <span>{shopInfo.opening_hours}</span>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* ── Sub-Footer Bottom Bar ──────────────────────────────── */}
      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <p>© {new Date().getFullYear()} {shopInfo?.footer?.copyright || `${shopInfo?.name || 'Bushra Machallah'}. Tous droits réservés.`}</p>

          <div className="footer__payment">
            <span className="footer__payment-label">{shopInfo?.footer?.payment_notice || 'Paiement sécurisé à la livraison'}</span>
            <div className="footer__payment-badges">
              <span className="footer__pay-badge">Wave</span>
              <span className="footer__pay-badge">Orange Money</span>
              <span className="footer__pay-badge">Espèces</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
