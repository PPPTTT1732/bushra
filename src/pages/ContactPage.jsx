import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import {
  Phone,
  MessageCircle,
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  Sparkles,
  Navigation,
  Compass,
  Building2,
  Calendar,
  User,
  ShieldCheck,
  ChevronDown,
  ExternalLink,
  Award,
  Flame,
  Copy,
  Check,
  Share2,
  ArrowRight,
  Truck,
  CreditCard,
  Wallet,
  Banknote,
  Package,
  BookOpen,
  HelpCircle,
  Globe,
  Headphones,
  CheckCircle,
  AlertCircle,
  ShoppingBag,
  Instagram,
  Facebook,
  Youtube,
  Twitter,
  Linkedin,
  Ghost,
  Video
} from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { TransparentLogo } from '../components/TransparentLogo';
import { contactSchema, validateWithZod } from '../utils/validation';
import './ContactPage.css';

const SHOWROOMS = [
  {
    id: 'almadies',
    name: 'Showroom Flagship Les Almadies',
    tag: 'Flagship & Salon Privé',
    address: 'Route des Almadies, en face King Fahd Palace, Dakar',
    quartier: 'Les Almadies, Dakar',
    phone: '+221 77 123 45 67',
    hours: 'Lun - Sam : 09h30 - 20h30 · Dim : 14h00 - 19h30',
    status: 'Ouvert 7j/7',
    coords: { lat: 14.7456, lng: -17.5140 },
    mapQuery: 'Route des Almadies Dakar Senegal',
    features: [
      'Salon de dégustation olfactive privée',
      'Exposition exclusive des Encensoirs 24 carats & Mabkharas',
      'Conseil sur-mesure pour Cadeaux de mariage & Cérémonies',
      'Parking VIP sécurisé & Service voiturier',
    ],
    badge: 'Expérience Royale',
  },
  {
    id: 'sacre-coeur',
    name: 'Atelier & Boutique Sacré-Cœur 3',
    tag: 'Atelier de Macération',
    address: 'Sacré-Cœur 3 Pyrotechnie, Villa N°42, Dakar',
    quartier: 'Sacré-Cœur, Dakar',
    phone: '+221 78 456 78 90',
    hours: 'Lun - Sam : 09h00 - 20h00 · Dimanche sur RDV',
    status: 'Ouvert 6j/7',
    coords: { lat: 14.7118, lng: -17.4647 },
    mapQuery: 'Sacre Coeur 3 Dakar Senegal',
    features: [
      'Atelier de préparation traditionnelle du Gowé et Thiouraye',
      'Vente au détail et coffrets personnalisés d’exception',
      'Bar à senteurs d’intérieur & Sprays de soie royaux',
      'Retrait express des commandes Web en 15 minutes',
    ],
    badge: 'Cœur Artisanal',
  },
  {
    id: 'plateau',
    name: 'Comptoir Privé Dakar Plateau & Point E',
    tag: 'Point Retrait & Affaires',
    address: 'Avenue Cheikh Anta Diop / Point E, Dakar',
    quartier: 'Dakar Plateau & Point E',
    phone: '+221 77 123 45 67',
    hours: 'Lun - Ven : 09h00 - 19h00 (Sur appel / RDV)',
    status: 'Ouvert sur RDV',
    coords: { lat: 14.6738, lng: -17.4332 },
    mapQuery: 'Avenue Cheikh Anta Diop Dakar Senegal',
    features: [
      'Espace conciergerie pour professionnels & grandes commandes',
      'Retrait express express sécurisé au centre-ville',
      'Échantillonnage exclusif des nouvelles récoltes olfactives',
    ],
    badge: 'Retrait Express',
  },
];

const DELIVERY_ZONES = [
  {
    title: 'Dakar & Environs',
    badge: 'Express 24h',
    timing: 'Livraison le jour même ou sous 24h',
    cost: 'Gratuit dès 25 000 FCFA (2 000 FCFA sinon)',
    coverage: 'Almadies, Ngor, Yoff, Sacré-Cœur, Mermoz, Fann, Plateau, Maristes, Guédiawaye, Pikine, Rufisque...',
    icon: Truck,
  },
  {
    title: 'Régions du Sénégal',
    badge: 'Envois Quotidiens',
    timing: '24h à 48h ouvrées avec numéro de suivi',
    cost: 'À partir de 3 000 FCFA',
    coverage: 'Thiès, Mbour, Saly, Saint-Louis, Touba, Diourbel, Kaolack, Ziguinchor, Tambacounda, Kolda...',
    icon: Package,
  },
  {
    title: 'Diaspora & International',
    badge: 'Monde Entier',
    timing: '3 à 6 jours ouvrés via DHL Express & Cargo Sécurisé',
    cost: 'Calculé selon le poids à la commande',
    coverage: 'France, Belgique, USA, Canada, Côte d’Ivoire, Gabon, Mali, Maroc et partout dans le monde.',
    icon: Globe,
  },
];

const PAYMENT_METHODS = [
  {
    title: 'Paiement à la Livraison (Espèces)',
    desc: 'Réglez en toute sérénité en espèces auprès du livreur après vérification complète de votre colis à Dakar.',
    icon: Banknote,
    badge: 'Recommandé Dakar',
  },
  {
    title: 'Wave & Orange Money',
    desc: 'Paiement mobile instantané, 100% sécurisé et sans frais additionnels via QR Code ou numéro officiel.',
    icon: Wallet,
    badge: '0 FCFA de frais',
  },
  {
    title: 'Cartes Bancaires (Visa / Mastercard)',
    desc: 'Idéal pour vos commandes depuis la diaspora, vos cadeaux envoyés à vos proches ou réservations VIP.',
    icon: CreditCard,
    badge: 'Paiement Sécurisé',
  },
];

const RITUAL_TIPS = [
  {
    title: 'Comment bien brûler votre Thiouraye Royal Gowé ?',
    desc: 'Laissez la braise former une fine couche de cendre grise avant de déposer délicatement quelques grains de Thiouraye. Cela permet de libérer les huiles nobles sans brûler le bois.',
    icon: Flame,
  },
  {
    title: 'Entretien des Encensoirs d’Orfèvrerie Dorés',
    desc: 'Utilisez la coupelle amovible pour y déposer le charbon ardent. Nettoyez avec un chiffon doux sec après refroidissement pour conserver l’éclat de la dorure.',
    icon: Sparkles,
  },
  {
    title: 'Infusion & Préparation des Racines de Khamaré',
    desc: 'Rincez 2 à 3 tiges de vétiver à l’eau claire, plongez-les dans une carafe d’eau tiède ou chaude. Laissez infuser pour profiter de sa senteur fraîche et ses vertus apaisantes.',
    icon: BookOpen,
  },
];

const FAQ_ITEMS = [
  {
    q: 'Comment se passe la livraison à Dakar et dans les régions du Sénégal ?',
    a: 'À Dakar, nous livrons le jour même ou sous 24h ouvrées directement à votre domicile ou bureau. La livraison est offerte dès 25 000 FCFA. Pour les régions (Thiès, Saint-Louis, Mbour, Ziguinchor, Touba, etc.), les colis sont expédiés via notre réseau express sécurisé avec suivi sous 24 à 48h.',
  },
  {
    q: 'Quels sont les modes de paiement acceptés ?',
    a: 'Vous pouvez régler en toute sécurité à la livraison en espèces, ou via Wave et Orange Money lors de la réception de votre colis. Des paiements anticipés par Wave / Orange Money sont également disponibles pour les envois régionaux ou cadeaux envoyés à des proches.',
  },
  {
    q: 'Puis-je venir tester les senteurs et admirer les encensoirs en personne ?',
    a: 'Absolument ! Nos showrooms des Almadies et de Sacré-Cœur 3 vous accueillent 7j/7 pour des séances de dégustation olfactive gratuites. Vous pouvez également réserver une session privée VIP via notre formulaire.',
  },
  {
    q: 'Proposez-vous des coffrets cadeaux personnalisés pour mariages et cérémonies ?',
    a: 'Oui, nous composons des coffrets sur mesure (Thiouraye d’exception, encensoirs gravés, brumes et khamaré pur) ornés de rubans de soie et personnalisables pour les dotations, mariages, baptêmes et cadeaux d’entreprise de prestige.',
  },
  {
    q: 'Comment suivre l’acheminement de ma commande en cours ?',
    a: 'Rendez-vous simplement dans la rubrique "Suivi" de la barre de navigation ou saisissez votre numéro de commande pour visualiser l’état de préparation et de livraison en temps réel.',
  },
  {
    q: 'Vos créations de Thiouraye et encens sont-elles 100% artisanales et naturelles ?',
    a: 'Oui. Chaque accord olfactif est macéré artisanalement selon des recettes traditionnelles sénégalaises transmises de génération en génération, à base de Gowé noble, de bois de santal et d’huiles essentielles rares sans additif nocif.',
  },
];

export default function ContactPage() {
  const { shopInfo } = useShop();
  const [selectedShowroom, setSelectedShowroom] = useState(SHOWROOMS[0]);
  const [activeTab, setActiveTab] = useState('message'); // 'message' | 'rdv'
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    subject: 'Conseil Produit & Senteurs',
    preferredContact: 'WhatsApp',
    showroom: 'almadies',
    rdvDate: '',
    rdvTime: '15:00',
    message: '',
  });

  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formSent, setFormSent] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const waRaw = shopInfo?.whatsapp || '+221771234567';
  const waNumber = waRaw.replace(/[^0-9]/g, '');
  const phoneDisplay = shopInfo?.phone || '+221 77 123 45 67';
  const emailDisplay = shopInfo?.email || 'contact@bushramachallah.sn';

  function handleInputChange(e) {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors(prev => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  function handleCopyPhone() {
    navigator.clipboard.writeText(phoneDisplay.replace(/\s+/g, ''));
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2500);
  }

  function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});

    const validation = validateWithZod(contactSchema, formData);
    if (!validation.success) {
      setFieldErrors(validation.errors);
      setFormError(validation.firstError);
      return;
    }

    setFormSubmitting(true);

    setTimeout(() => {
      setFormSubmitting(false);
      setFormSent(true);
    }, 800);
  }

  function handleSendToWhatsApp() {
    let text = `*✦ NOUVEAU MESSAGE VIA LE SITE WEB BUSHRA MACHALLAH ✦*\n\n`;
    text += `👤 *Nom :* ${formData.fullName || 'Client'}\n`;
    text += `📞 *Téléphone :* ${formData.phone || 'Non renseigné'}\n`;
    text += `✉️ *Email :* ${formData.email || 'Non renseigné'}\n`;
    text += `🏷️ *Objet :* ${formData.subject}\n`;
    text += `📍 *Showroom d'intérêt :* ${formData.showroom}\n`;

    if (activeTab === 'rdv') {
      text += `📅 *Date souhaitée :* ${formData.rdvDate || 'Dès que possible'} à ${formData.rdvTime}\n`;
    }

    text += `💬 *Message :*\n${formData.message || 'Demande de renseignement pour une commande.'}\n\n`;
    text += `_Envoyé depuis la page Contact Officielle de la Maison Bushra Machallah_`;

    window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`, '_blank');
  }

  function scrollToSection(id) {
    const elem = document.getElementById(id);
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <div className="luxury-contact-page" id="luxury-contact-root">
      {/* ═══════════════════════════════════════════
          1. HERO HEADER & AMBIENT ATMOSPHERE
          ═══════════════════════════════════════════ */}
      <section className="contact-hero">
        <div className="contact-hero__ambient" aria-hidden="true" />
        <div className="contact-hero__glow-orb" aria-hidden="true" />

        <div className="container contact-hero__container">
          <motion.div
            className="contact-hero__badge"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="contact-live-pulse" />
            <Sparkles size={13} className="gold-icon" />
            <span>Centre d'Information & Conciergerie 7j/7</span>
            <span className="contact-hero__badge-sep">✦</span>
            <span>Dakar, Sénégal</span>
          </motion.div>

          <motion.h1
            className="contact-hero__title"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            Centre d'Information & <em>Contact Privilège</em>
          </motion.h1>

          <motion.div
            className="contact-hero__divider"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <span className="divider-line" />
            <div className="divider-gem">✦</div>
            <span className="divider-line" />
          </motion.div>

          <motion.p
            className="contact-hero__lead"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
          >
            Retrouvez ici toutes les informations pratiques de la Maison Bushra Machallah : nos showrooms à Dakar avec itinéraire GPS, les détails de livraison, les modes de paiement, nos conseils d'utilisation ainsi que notre ligne directe.
          </motion.p>

          {/* Quick Contact Bar */}
          <motion.div
            className="contact-quick-pills"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
          >
            <a
              href={`https://wa.me/${waNumber}?text=${encodeURIComponent("Bonjour Maison Bushra Machallah, je souhaite échanger avec un conseiller olfactif.")}`}
              target="_blank"
              rel="noreferrer"
              className="quick-pill quick-pill--wa"
            >
              <div className="quick-pill__icon-wrap">
                <MessageCircle size={18} />
              </div>
              <div className="quick-pill__text">
                <span className="quick-pill__label">WhatsApp Concierge 7j/7</span>
                <strong>Discuter en 1-Clic</strong>
              </div>
            </a>

            <a href={`tel:${phoneDisplay.replace(/\s+/g, '')}`} className="quick-pill quick-pill--phone">
              <div className="quick-pill__icon-wrap">
                <Phone size={18} />
              </div>
              <div className="quick-pill__text">
                <span className="quick-pill__label">Ligne Directe</span>
                <strong>{phoneDisplay}</strong>
              </div>
            </a>

            <a href={`mailto:${emailDisplay}`} className="quick-pill quick-pill--email">
              <div className="quick-pill__icon-wrap">
                <Mail size={18} />
              </div>
              <div className="quick-pill__text">
                <span className="quick-pill__label">Courrier Officiel</span>
                <strong>{emailDisplay}</strong>
              </div>
            </a>
          </motion.div>

          {/* Fast Navigation Hub Badges */}
          <div className="info-hub-nav">
            <button type="button" onClick={() => scrollToSection('section-showrooms')} className="info-nav-chip">
              <Building2 size={14} /> <span>Showrooms Dakar</span>
            </button>
            <button type="button" onClick={() => scrollToSection('section-delivery')} className="info-nav-chip">
              <Truck size={14} /> <span>Livraison & Délais</span>
            </button>
            <button type="button" onClick={() => scrollToSection('section-payments')} className="info-nav-chip">
              <Wallet size={14} /> <span>Moyens de Paiement</span>
            </button>
            <button type="button" onClick={() => scrollToSection('section-rituals')} className="info-nav-chip">
              <Flame size={14} /> <span>Conseils & Rituels</span>
            </button>
            <button type="button" onClick={() => scrollToSection('section-track')} className="info-nav-chip">
              <Package size={14} /> <span>Suivi Commande</span>
            </button>
            <button type="button" onClick={() => scrollToSection('contact-form-section')} className="info-nav-chip">
              <Calendar size={14} /> <span>RDV & Message</span>
            </button>
            <button type="button" onClick={() => scrollToSection('section-circle')} className="info-nav-chip">
              <Sparkles size={14} /> <span>Le Cercle</span>
            </button>
            <button type="button" onClick={() => scrollToSection('section-socials')} className="info-nav-chip">
              <Share2 size={14} /> <span>Réseaux Sociaux</span>
            </button>
            <button type="button" onClick={() => scrollToSection('section-faq')} className="info-nav-chip">
              <HelpCircle size={14} /> <span>FAQ</span>
            </button>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          2. INTERACTIVE SHOWROOMS & MAP SECTION
          ═══════════════════════════════════════════ */}
      <section className="contact-showrooms-section" id="section-showrooms">
        <div className="container">
          <div className="section-head-luxury">
            <div className="section-head-luxury__eyebrow">
              <Compass size={15} /> Adresses de Prestige & Salons Privés
            </div>
            <h2 className="section-head-luxury__title">
              Nos Showrooms & Boutiques à Dakar
            </h2>
            <p className="section-head-luxury__subtitle">
              Venez tester nos accords olfactifs sur place, admirer les encensoirs d'art ou retirer vos commandes sans attendre.
            </p>
          </div>

          {/* Showroom Switcher Tabs */}
          <div className="showroom-selector-tabs">
            {SHOWROOMS.map(sr => {
              const isSelected = selectedShowroom.id === sr.id;
              return (
                <button
                  key={sr.id}
                  type="button"
                  className={`showroom-tab-card ${isSelected ? 'showroom-tab-card--active' : ''}`}
                  onClick={() => setSelectedShowroom(sr)}
                >
                  <div className="showroom-tab-card__header">
                    <span className="showroom-tab-tag">{sr.tag}</span>
                    <span className="showroom-tab-status">
                      <span className="status-dot" /> {sr.status}
                    </span>
                  </div>

                  <h3 className="showroom-tab-name">{sr.name}</h3>
                  <p className="showroom-tab-address">
                    <MapPin size={14} className="pin-icon" /> {sr.quartier}
                  </p>

                  <div className="showroom-tab-footer">
                    <span className="showroom-tab-phone">{sr.phone}</span>
                    <span className="showroom-tab-action">
                      {isSelected ? 'Emplacement sélectionné' : 'Voir sur la carte →'}
                    </span>
                  </div>

                  {isSelected && (
                    <motion.div
                      layoutId="activeShowroomGlow"
                      className="showroom-tab-indicator"
                      transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Map + Showroom Detail Split View */}
          <div className="showroom-map-split">
            {/* Map Visual Component */}
            <div className="showroom-map-container">
              <div className="showroom-map-frame">
                {/* Embedded Responsive Google Map */}
                <iframe
                  key={selectedShowroom.id}
                  title={`Carte de localisation - ${selectedShowroom.name}`}
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(selectedShowroom.mapQuery)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                  className="showroom-map-iframe"
                  loading="lazy"
                  allowFullScreen
                />

                {/* Floating GPS Action Overlay */}
                <div className="showroom-map-overlay-badge">
                  <div className="map-badge-info">
                    <Building2 size={16} className="gold-icon" />
                    <div>
                      <strong>{selectedShowroom.name}</strong>
                      <span>{selectedShowroom.address}</span>
                    </div>
                  </div>

                  <div className="map-badge-actions">
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(selectedShowroom.mapQuery)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-gps-route"
                    >
                      <Navigation size={14} />
                      <span>Itinéraire GPS Google Maps</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Showroom Deep Details Panel */}
            <div className="showroom-details-panel">
              <div className="showroom-details-card">
                <div className="showroom-details-header">
                  <span className="showroom-badge-gold">{selectedShowroom.badge}</span>
                  <h3 className="showroom-details-title">{selectedShowroom.name}</h3>
                  <p className="showroom-details-address">
                    <MapPin size={16} className="gold-icon" /> {selectedShowroom.address}
                  </p>
                </div>

                <div className="showroom-hours-box">
                  <div className="hours-row">
                    <Clock size={16} className="gold-icon" />
                    <div>
                      <strong>Horaires d'ouverture :</strong>
                      <p>{selectedShowroom.hours}</p>
                    </div>
                  </div>
                  <div className="hours-row">
                    <Phone size={16} className="gold-icon" />
                    <div>
                      <strong>Téléphone showroom :</strong>
                      <a href={`tel:${selectedShowroom.phone.replace(/\s+/g, '')}`}>{selectedShowroom.phone}</a>
                    </div>
                  </div>
                </div>

                <div className="showroom-features-list">
                  <h4>Prestations & Services Exclusifs :</h4>
                  <ul>
                    {selectedShowroom.features.map((feat, idx) => (
                      <li key={idx}>
                        <Sparkles size={14} className="gold-icon" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="showroom-action-buttons">
                  <a
                    href={`https://wa.me/${waNumber}?text=${encodeURIComponent(`Bonjour Maison Bushra Machallah, je souhaite me rendre à votre *${selectedShowroom.name}* (${selectedShowroom.quartier}) et bénéficier d'une visite privée.`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--primary showroom-btn-wa"
                  >
                    <MessageCircle size={16} />
                    <span>Réserver une visite privée sur WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      setFormData(prev => ({ ...prev, showroom: selectedShowroom.id, subject: `Visite ${selectedShowroom.name}` }));
                      scrollToSection('contact-form-section');
                    }}
                    className="btn btn--outline"
                  >
                    <Calendar size={16} />
                    <span>Prendre RDV via le formulaire</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          3. LIVRAISON & EXPÉDITIONS
          ═══════════════════════════════════════════ */}
      <section className="contact-info-block" id="section-delivery">
        <div className="container">
          <div className="section-head-luxury">
            <div className="section-head-luxury__eyebrow">
              <Truck size={15} /> Logistique & Rapidité
            </div>
            <h2 className="section-head-luxury__title">Livraison & Délais d'Expédition</h2>
            <p className="section-head-luxury__subtitle">
              Un service de livraison soigné, rapide et sécurisé à Dakar, dans toutes les régions du Sénégal et pour la Diaspora.
            </p>
          </div>

          <div className="info-cards-grid">
            {DELIVERY_ZONES.map((zone, idx) => {
              const IconComp = zone.icon;
              return (
                <div key={idx} className="info-card">
                  <div className="info-card__header">
                    <div className="info-card__icon-wrap">
                      <IconComp size={22} />
                    </div>
                    <span className="info-card__badge">{zone.badge}</span>
                  </div>
                  <h3 className="info-card__title">{zone.title}</h3>
                  <div className="info-card__detail">
                    <strong>Délai :</strong> <span>{zone.timing}</span>
                  </div>
                  <div className="info-card__detail">
                    <strong>Tarif :</strong> <span className="gold-text">{zone.cost}</span>
                  </div>
                  <p className="info-card__desc">
                    {zone.coverage}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          4. SERVICE CLIENT DÉDIÉ & SUIVI COMMANDE (CENTRALISÉ)
          ═══════════════════════════════════════════ */}
      <section className="contact-track-banner-section" id="section-track">
        <div className="container">
          <div className="contact-track-banner-card">
            <div className="contact-track-content">
              <span className="contact-track-badge">✦ Service Client Dédié</span>
              <h2 className="contact-track-title">Suivez votre Commande en Temps Réel</h2>
              <p className="contact-track-desc">
                Entrez simplement votre code de commande pour visualiser la préparation et l'itinéraire de votre livreur à Dakar et dans toutes les régions.
              </p>
            </div>
            <div className="contact-track-actions">
              <Link to="/commande/suivi" className="btn btn--primary btn-track-hero" id="contact-track-btn">
                <span>Suivre ma commande →</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          5. MOYENS DE PAIEMENT & SÉCURITÉ
          ═══════════════════════════════════════════ */}
      <section className="contact-info-block contact-info-block--darker" id="section-payments">
        <div className="container">
          <div className="section-head-luxury">
            <div className="section-head-luxury__eyebrow">
              <ShieldCheck size={15} /> Simplicité & Sérénité
            </div>
            <h2 className="section-head-luxury__title">Moyens de Paiement Sécurisés</h2>
            <p className="section-head-luxury__subtitle">
              Choisissez le mode de règlement qui vous convient le mieux en toute confiance.
            </p>
          </div>

          <div className="info-cards-grid info-cards-grid--3">
            {PAYMENT_METHODS.map((pm, idx) => {
              const IconComp = pm.icon;
              return (
                <div key={idx} className="info-card">
                  <div className="info-card__header">
                    <div className="info-card__icon-wrap">
                      <IconComp size={22} />
                    </div>
                    <span className="info-card__badge">{pm.badge}</span>
                  </div>
                  <h3 className="info-card__title">{pm.title}</h3>
                  <p className="info-card__desc">
                    {pm.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="security-guarantees-bar">
            <div className="guarantee-item">
              <CheckCircle size={18} className="gold-icon" />
              <span>100% Ingrédients Nobles & Authentiques</span>
            </div>
            <div className="guarantee-item">
              <CheckCircle size={18} className="gold-icon" />
              <span>Emballage Royal Anti-Casse</span>
            </div>
            <div className="guarantee-item">
              <CheckCircle size={18} className="gold-icon" />
              <span>Assistance Téléphonique 7j/7</span>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          6. CONSEILS D'UTILISATION & RITUELS
          ═══════════════════════════════════════════ */}
      <section className="contact-info-block" id="section-rituals">
        <div className="container">
          <div className="section-head-luxury">
            <div className="section-head-luxury__eyebrow">
              <Sparkles size={15} /> Savoir-Faire & Rituels
            </div>
            <h2 className="section-head-luxury__title">Guide & Conseils d'Utilisation</h2>
            <p className="section-head-luxury__subtitle">
              Les secrets de nos maîtres parfumeurs pour sublimer l'atmosphère de votre intérieur.
            </p>
          </div>

          <div className="info-cards-grid info-cards-grid--3">
            {RITUAL_TIPS.map((tip, idx) => {
              const IconComp = tip.icon;
              return (
                <div key={idx} className="info-card info-card--ritual">
                  <div className="info-card__header">
                    <div className="info-card__icon-wrap">
                      <IconComp size={22} />
                    </div>
                  </div>
                  <h3 className="info-card__title">{tip.title}</h3>
                  <p className="info-card__desc">
                    {tip.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          7. LUXURY INTERACTIVE CONTACT & RDV FORM
          ═══════════════════════════════════════════ */}
      <section className="contact-form-section" id="contact-form-section">
        <div className="container">
          <div className="contact-form-grid">
            {/* Left Info Column */}
            <div className="contact-left-card">
              <div className="contact-left-card__inner">
                <span className="contact-tag">Service Haute Conciergerie</span>
                <h2 className="contact-left-title">
                  Une attention particulière pour chaque client
                </h2>
                <p className="contact-left-desc">
                  Nos maîtres parfumeurs sont à votre écoute pour vous orienter sur les accords olfactifs de Gowé, le choix d'un encensoir d'art pour votre salon ou la création d'un coffret de mariage sur-mesure.
                </p>

                <div className="contact-values-grid">
                  <div className="val-item">
                    <ShieldCheck size={20} className="gold-icon" />
                    <div>
                      <strong>Réponse garantie sous 2h</strong>
                      <span>Disponible 7 jours sur 7 à Dakar</span>
                    </div>
                  </div>
                  <div className="val-item">
                    <Award size={20} className="gold-icon" />
                    <div>
                      <strong>Conseil olfactif personnalisé</strong>
                      <span>Créations adaptées à vos espaces</span>
                    </div>
                  </div>
                  <div className="val-item">
                    <Flame size={20} className="gold-icon" />
                    <div>
                      <strong>Commandes cérémoniales</strong>
                      <span>Emballages cadeaux or et velours</span>
                    </div>
                  </div>
                </div>

                {/* Direct Telephone Copy Card */}
                <div className="direct-call-banner">
                  <div className="call-info">
                    <span className="call-label">Assistance Téléphonique Immédiate</span>
                    <strong className="call-number">{phoneDisplay}</strong>
                  </div>
                  <button
                    type="button"
                    className="btn-copy-phone"
                    onClick={handleCopyPhone}
                    title="Copier le numéro"
                  >
                    {copiedPhone ? <Check size={16} color="#25D366" /> : <Copy size={16} />}
                    <span>{copiedPhone ? 'Copié !' : 'Copier'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Interactive Form Box */}
            <div className="contact-form-card">
              {/* Form Navigation Tabs */}
              <div className="form-tab-nav" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'message'}
                  className={`form-tab-btn ${activeTab === 'message' ? 'form-tab-btn--active' : ''}`}
                  onClick={() => { setActiveTab('message'); setFormSent(false); }}
                >
                  <Send size={15} />
                  <span>Envoyer un Message</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'rdv'}
                  className={`form-tab-btn ${activeTab === 'rdv' ? 'form-tab-btn--active' : ''}`}
                  onClick={() => { setActiveTab('rdv'); setFormSent(false); }}
                >
                  <Calendar size={15} />
                  <span>Rendez-vous VIP Showroom</span>
                </button>
              </div>

              {formSent ? (
                <motion.div
                  className="form-success-box"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4 }}
                >
                  <div className="form-success-icon">
                    <CheckCircle2 size={54} color="#E8B86D" />
                  </div>
                  <h3 className="form-success-title">Votre demande a bien été transmise !</h3>
                  <p className="form-success-text">
                    Merci <strong>{formData.fullName || 'cher(e) client(e)'}</strong>. Notre équipe olfactive prend connaissance de votre message et vous recontactera par <strong>{formData.preferredContact}</strong> dans les plus brefs délais.
                  </p>

                  <div className="form-success-actions">
                    <button
                      type="button"
                      onClick={handleSendToWhatsApp}
                      className="btn btn--primary wa-instant-dispatch-btn"
                    >
                      <MessageCircle size={18} />
                      <span>Transmettre aussi sur WhatsApp pour une réponse immédiate</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setFormSent(false)}
                      className="btn btn--outline"
                    >
                      Envoyer un autre message
                    </button>
                  </div>
                </motion.div>
              ) : (
                <form className="luxury-form" onSubmit={handleSubmit} noValidate>
                  {formError && (
                    <div className="contact-top-error">
                      <AlertCircle size={16} />
                      <span>{formError}</span>
                    </div>
                  )}

                  <div className="form-row-2">
                    <div className={`luxury-form-group ${fieldErrors.fullName ? 'luxury-form-group--error' : ''}`}>
                      <label htmlFor="input-fullName">Nom complet <span className="req">*</span></label>
                      <div className="input-wrapper">
                        <User size={17} className="input-icon" />
                        <input
                          id="input-fullName"
                          type="text"
                          name="fullName"
                          placeholder="Ex: Aminata Diop"
                          value={formData.fullName}
                          onChange={handleInputChange}
                        />
                      </div>
                      {fieldErrors.fullName && (
                        <span className="luxury-field-error">
                          <AlertCircle size={12} />
                          {fieldErrors.fullName}
                        </span>
                      )}
                    </div>

                    <div className={`luxury-form-group ${fieldErrors.phone ? 'luxury-form-group--error' : ''}`}>
                      <label htmlFor="input-phone">Téléphone / WhatsApp <span className="req">*</span></label>
                      <div className="input-wrapper">
                        <Phone size={17} className="input-icon" />
                        <input
                          id="input-phone"
                          type="tel"
                          name="phone"
                          placeholder="+221 77 000 00 00"
                          value={formData.phone}
                          onChange={handleInputChange}
                        />
                      </div>
                      {fieldErrors.phone && (
                        <span className="luxury-field-error">
                          <AlertCircle size={12} />
                          {fieldErrors.phone}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="form-row-2">
                    <div className={`luxury-form-group ${fieldErrors.email ? 'luxury-form-group--error' : ''}`}>
                      <label htmlFor="input-email">Adresse Email</label>
                      <div className="input-wrapper">
                        <Mail size={17} className="input-icon" />
                        <input
                          id="input-email"
                          type="email"
                          name="email"
                          placeholder="votre.email@domaine.com"
                          value={formData.email}
                          onChange={handleInputChange}
                        />
                      </div>
                      {fieldErrors.email && (
                        <span className="luxury-field-error">
                          <AlertCircle size={12} />
                          {fieldErrors.email}
                        </span>
                      )}
                    </div>

                    <div className="luxury-form-group">
                      <label htmlFor="select-subject">Objet de votre demande</label>
                      <select
                        id="select-subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleInputChange}
                        className="luxury-select"
                      >
                        <option value="Conseil Produit & Senteurs">Conseil Produit & Senteurs</option>
                        <option value="Commande Thiouraye Sur Mesure">Commande Thiouraye Sur Mesure</option>
                        <option value="Cadeau de Mariage & Cérémonie">Cadeau de Mariage & Cérémonie</option>
                        <option value="Question sur un Encensoir d'Orfèvrerie">Question sur un Encensoir d'Orfèvrerie</option>
                        <option value="Suivi de Commande">Suivi de Commande en cours</option>
                        <option value="Partenariat & Commande Professionnelle">Partenariat & Commande Professionnelle</option>
                      </select>
                    </div>
                  </div>

                  {activeTab === 'rdv' && (
                    <motion.div
                      className="rdv-extra-fields"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="form-row-3">
                        <div className="luxury-form-group">
                          <label htmlFor="select-showroom">Showroom souhaité</label>
                          <select
                            id="select-showroom"
                            name="showroom"
                            value={formData.showroom}
                            onChange={handleInputChange}
                            className="luxury-select"
                          >
                            <option value="almadies">Showroom Almadies (King Fahd)</option>
                            <option value="sacre-coeur">Atelier Sacré-Cœur 3</option>
                            <option value="plateau">Comptoir Point E / Plateau</option>
                          </select>
                        </div>

                        <div className="luxury-form-group">
                          <label htmlFor="input-rdvDate">Date souhaitée</label>
                          <input
                            id="input-rdvDate"
                            type="date"
                            name="rdvDate"
                            className="luxury-date-input"
                            value={formData.rdvDate}
                            onChange={handleInputChange}
                          />
                        </div>

                        <div className="luxury-form-group">
                          <label htmlFor="select-rdvTime">Créneau horaire</label>
                          <select
                            id="select-rdvTime"
                            name="rdvTime"
                            value={formData.rdvTime}
                            onChange={handleInputChange}
                            className="luxury-select"
                          >
                            <option value="10:30">10h30 - Matinée</option>
                            <option value="12:00">12h00 - Midi</option>
                            <option value="15:00">15h00 - Après-midi</option>
                            <option value="17:30">17h30 - Fin de journée</option>
                            <option value="19:00">19h00 - Soirée privée</option>
                          </select>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  <div className={`luxury-form-group ${fieldErrors.message ? 'luxury-form-group--error' : ''}`}>
                    <label htmlFor="textarea-message">Votre message ou précisions <span className="req">*</span></label>
                    <textarea
                      id="textarea-message"
                      name="message"
                      rows={4}
                      placeholder={activeTab === 'rdv' ? "Précisez vos attentes pour la visite (nombre de personnes, type d'encens recherché, occasion spéciale)..." : "Posez-nous votre question, décrivez la création que vous recherchez ou demandez un conseil..."}
                      value={formData.message}
                      onChange={handleInputChange}
                    />
                    {fieldErrors.message && (
                      <span className="luxury-field-error">
                        <AlertCircle size={12} />
                        {fieldErrors.message}
                      </span>
                    )}
                  </div>

                  <div className="form-channel-choice">
                    <span className="choice-label">Comment préférez-vous être recontacté(e) ?</span>
                    <div className="radio-options">
                      {['WhatsApp', 'Appel Téléphonique', 'Email'].map((ch) => (
                        <label key={ch} className="channel-radio-label">
                          <input
                            type="radio"
                            name="preferredContact"
                            value={ch}
                            checked={formData.preferredContact === ch}
                            onChange={handleInputChange}
                          />
                          <span>{ch}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="form-submit-row">
                    <button
                      type="submit"
                      disabled={formSubmitting}
                      className="btn btn--primary btn-luxury-submit"
                    >
                      {formSubmitting ? (
                        <span>Transmission en cours...</span>
                      ) : (
                        <>
                          <span>{activeTab === 'rdv' ? 'Confirmer la Demande de Rendez-vous' : 'Envoyer mon Message'}</span>
                          <ArrowRight size={17} />
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleSendToWhatsApp}
                      className="btn-wa-direct-submit"
                      title="Envoyer directement sur WhatsApp"
                    >
                      <MessageCircle size={17} />
                      <span>Ou envoyer directement sur WhatsApp</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          8. REJOIGNEZ LE CERCLE — SUBLIMEZ VOTRE QUOTIDIEN
          ═══════════════════════════════════════════ */}
      <section className="contact-circle-section" id="section-circle">
        <div className="container">
          <div className="contact-circle-card">
            <div className="contact-circle-card__glow" aria-hidden="true" />
            <div className="contact-circle-content">
              <span className="contact-circle-label">✦ Rejoignez le Cercle</span>
              <h2 className="contact-circle-title">
                Sublimez votre Quotidien<br /><em>avec Bushra Machallah</em>
              </h2>
              <p className="contact-circle-desc">
                Recevez nos conseils de rituels parfumés, découvrez les arrivages d'encensoirs uniques et bénéficiez d'un service d'assistance personnalisé.
              </p>
              <div className="contact-circle-buttons">
                <Link to="/produits" className="btn btn--primary btn-circle-explore">
                  <ShoppingBag size={18} />
                  <span>Explorer la boutique</span>
                </Link>
                <a
                  href={`https://wa.me/${waNumber}?text=${encodeURIComponent("Bonjour Maison Bushra Machallah, je souhaite commander des senteurs et échanger avec un conseiller.")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn--outline btn-circle-wa"
                  id="whatsapp-circle-btn"
                >
                  <MessageCircle size={18} />
                  <span>Commander sur WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          9. REJOIGNEZ L’UNIVERS BUSHRA MACHALLAH — TOUS LES RÉSEAUX SOCIAUX
          ═══════════════════════════════════════════ */}
      <section className="contact-social-lounge" id="section-socials">
        <div className="container">
          <div className="social-lounge-card">
            <div className="social-lounge-card__glow" aria-hidden="true" />
            <div className="social-lounge-body">
              <div className="lounge-tag">
                <Sparkles size={14} /> Rejoignez l’Univers Bushra Machallah
              </div>
              <h2 className="lounge-title">Suivez-nous sur tous nos réseaux sociaux</h2>
              <p className="lounge-desc">
                Découvrez nos rituels d'encens en vidéo, nouveautés exclusives et commandez directement en un clic.
              </p>

              <div className="lounge-social-grid">
                <a
                  href={`https://wa.me/${waNumber}?text=${encodeURIComponent("Bonjour, je souhaite rejoindre le canal VIP WhatsApp de Bushra Machallah.")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="lounge-social-pill lounge-social-pill--wa"
                >
                  <MessageCircle size={18} />
                  <span>WhatsApp</span>
                </a>

                <a
                  href={shopInfo?.socials?.instagram || "https://instagram.com/bushra_machallah"}
                  target="_blank"
                  rel="noreferrer"
                  className="lounge-social-pill lounge-social-pill--ig"
                >
                  <Instagram size={18} />
                  <span>Instagram</span>
                </a>

                <a
                  href={shopInfo?.socials?.tiktok || "https://tiktok.com/@bushramachallah"}
                  target="_blank"
                  rel="noreferrer"
                  className="lounge-social-pill lounge-social-pill--tt"
                >
                  <Video size={18} />
                  <span>TikTok</span>
                </a>

                <a
                  href={shopInfo?.socials?.facebook || "https://facebook.com/bushramachallah"}
                  target="_blank"
                  rel="noreferrer"
                  className="lounge-social-pill lounge-social-pill--fb"
                >
                  <Facebook size={18} />
                  <span>Facebook</span>
                </a>

                <a
                  href="https://youtube.com/@bushramachallah"
                  target="_blank"
                  rel="noreferrer"
                  className="lounge-social-pill lounge-social-pill--yt"
                >
                  <Youtube size={18} />
                  <span>YouTube</span>
                </a>

                <a
                  href="https://snapchat.com/add/bushramachallah"
                  target="_blank"
                  rel="noreferrer"
                  className="lounge-social-pill lounge-social-pill--snap"
                >
                  <Ghost size={18} />
                  <span>Snapchat</span>
                </a>

                <a
                  href="https://twitter.com/bushramachallah"
                  target="_blank"
                  rel="noreferrer"
                  className="lounge-social-pill lounge-social-pill--x"
                >
                  <Twitter size={18} />
                  <span>X (Twitter)</span>
                </a>

                <a
                  href="https://linkedin.com/company/bushramachallah"
                  target="_blank"
                  rel="noreferrer"
                  className="lounge-social-pill lounge-social-pill--in"
                >
                  <Linkedin size={18} />
                  <span>LinkedIn</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          10. INTERACTIVE FAQ ACCORDION
          ═══════════════════════════════════════════ */}
      <section className="contact-faq-section" id="section-faq">
        <div className="container">
          <div className="section-head-luxury">
            <div className="section-head-luxury__eyebrow">
              <Sparkles size={14} /> Réponses Immédiates
            </div>
            <h2 className="section-head-luxury__title">Questions Fréquentes</h2>
            <p className="section-head-luxury__subtitle">
              Tout ce que vous devez savoir sur la livraison, la préparation de nos senteurs et les commandes spéciales.
            </p>
          </div>

          <div className="faq-luxury-list">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className={`faq-luxury-item ${isOpen ? 'faq-luxury-item--open' : ''}`}
                >
                  <button
                    type="button"
                    className="faq-luxury-question"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                  >
                    <span className="faq-question-text">{item.q}</span>
                    <div className="faq-icon-circle">
                      <ChevronDown
                        size={18}
                        className={`faq-chevron ${isOpen ? 'faq-chevron--rotated' : ''}`}
                      />
                    </div>
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        className="faq-luxury-answer-wrap"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <div className="faq-luxury-answer">
                          <p>{item.a}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
