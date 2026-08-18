import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Flame,
  Gem,
  Award,
  ShieldCheck,
  Truck,
  MessageCircle,
  Filter,
  ArrowRight,
  Clock,
  Compass,
} from 'lucide-react';
import LuxuryCollectionCard from '../components/LuxuryCollectionCard';
import { TransparentLogo } from '../components/TransparentLogo';
import { useShop } from '../context/ShopContext';
import './CollectionsPage.css';

const COLLECTIONS_DATA = [
  {
    id: 'encensoirs-art',
    categoryFilter: 'encensoirs',
    name: "Encensoirs d'Art & Mabkharas",
    subtitle: 'Orfèvrerie & Métaux Nobles',
    desc: 'Mabkharas impériaux forgés et ciselés à la main en laiton doré, cuivre massif et finitions polies au miroir.',
    img: '/encensoir1.png',
    tag: 'Pièces Maîtresses',
    badge: 'Artisanat d\'Art',
    notes: 'Laiton doré 24k · Gravure orfèvre · Grille thermique',
    countText: '8 modèles disponibles',
    link: '/produits?category=2',
    featured: true,
  },
  {
    id: 'thiouraye-royal',
    categoryFilter: 'thiouraye',
    name: 'Thiouraye & Bakhour Royal',
    subtitle: 'Héritage & Secrets de Séduction',
    desc: 'Gowé noble longuement macéré, bois de santal d\'Orient, bakhours riches et résines parfumées aphrodisiaques.',
    img: '/gowe-thiouray.png',
    tag: 'Recette Secrète',
    badge: '100% Naturel',
    notes: 'Gowé macéré · Musc noir impérial · Résine d\'ambre',
    countText: '12 mélanges précieux',
    link: '/produits?category=1',
    featured: true,
  },
  {
    id: 'sprays-parfums',
    categoryFilter: 'sprays',
    name: 'Brumes & Senteurs d\'Intérieur',
    subtitle: 'Sillage Suave & Longue Tenue',
    desc: 'Vaporisateurs d\'ambiance et sprays textiles concentrés pour envelopper rideaux, coussins et pièces de vie.',
    img: '/sprays.png',
    tag: 'Haute Persistance',
    badge: 'Sillage Royal',
    notes: 'Fleur d\'oranger · Oud blanc pur · Musc velours',
    countText: '6 fragrances uniques',
    link: '/produits?category=3',
    featured: true,
  },
  {
    id: 'vetiver-khamare',
    categoryFilter: 'vetiver',
    name: 'Khamaré & Racines de Vétiver',
    subtitle: 'Pur Terroir Sénégalais',
    desc: 'Fagots et paniers de Khamaré pur sélectionnés au cœur de nos terroirs, réputés pour leurs vertus purificatrices.',
    img: '/paniers-vetiver.png',
    tag: 'Terroir Authentique',
    badge: 'Bien-Être Ancestral',
    notes: 'Racines de vétiver bio · Gowé brut · Senteur terreuse',
    countText: 'Paniers & fagots d\'origine',
    link: '/produits?category=4',
    featured: false,
  },
  {
    id: 'encensoirs-emeraude',
    categoryFilter: 'encensoirs',
    name: 'Encensoir Impérial Émeraude & Or',
    subtitle: 'Édition Joaillerie Royale',
    desc: 'Pièce royale ornée de cabochons émeraude éclatants, coupelle perforée et socle lesté en marbre et laiton.',
    img: '/encensoir2.png',
    tag: 'Édition Prestige',
    badge: 'Haute Joaillerie',
    notes: 'Cabochons émeraude · Dorure polie · Finition palace',
    countText: 'Stock très limité',
    link: '/produits?category=2',
    featured: true,
  },
  {
    id: 'encensoir-vintage-nacre',
    categoryFilter: 'encensoirs',
    name: 'Mabkhara Vintage Nacre & Bronze',
    subtitle: 'Élégance Contemporaine & Tradition',
    desc: 'Incrustations délicates de nacre naturelle sur métal patiné antique pour les intérieurs modernes et raffinés.',
    img: '/encensoir3.png',
    tag: 'Nacre Précieuse',
    badge: 'Patine Antique',
    notes: 'Nacre blanche véritable · Alliage bronze massif',
    countText: 'Édition signature',
    link: '/produits?category=2',
    featured: false,
  },
  {
    id: 'encensoir-coupe-ivoire',
    categoryFilter: 'encensoirs',
    name: 'Mabkhara Coupe Ivoire & Cuivre',
    subtitle: 'Sobriété & Lignes Épurées',
    desc: 'Un équilibre magistral entre la douceur de l\'émail ivoire satiné et l\'éclat chaleureux du cuivre ciselé.',
    img: '/encensoir4.png',
    tag: 'Harmonie & Sérénité',
    badge: 'Émail Satiné',
    notes: 'Émail haute température · Cuivre rosé brossé',
    countText: 'Création artisanale',
    link: '/produits?category=2',
    featured: false,
  },
  {
    id: 'tour-orient-prestige',
    categoryFilter: 'prestige',
    name: 'Tour d\'Orient Prestige 24 Carats',
    subtitle: 'Monument de la Parfumerie Orientale',
    desc: 'Le chef-d\'œuvre d\'apparat conçu pour sublimer les salons d\'honneur, grandes fêtes familiales et cérémonies.',
    img: '/encensoir5.png',
    tag: 'Monument d\'Art',
    badge: 'Chef-d\'Œuvre',
    notes: 'Double coupelle thermique · Hauteur 35cm · Dorure 24k',
    countText: 'Pièce numérotée',
    link: '/produits?category=2',
    featured: true,
  },
];

const FILTER_TABS = [
  { key: 'all', label: 'Toutes les Collections', count: 8 },
  { key: 'encensoirs', label: 'Encensoirs & Mabkharas', count: 5 },
  { key: 'thiouraye', label: 'Thiouraye & Bakhour', count: 1 },
  { key: 'sprays', label: 'Brumes & Senteurs', count: 1 },
  { key: 'vetiver', label: 'Khamaré & Terroir', count: 1 },
  { key: 'prestige', label: 'Éditions Rares', count: 1 },
];

export default function CollectionsPage() {
  const { shopInfo } = useShop();
  const [activeFilter, setActiveFilter] = useState('all');

  const filteredCollections = useMemo(() => {
    if (activeFilter === 'all') return COLLECTIONS_DATA;
    return COLLECTIONS_DATA.filter(c => c.categoryFilter === activeFilter);
  }, [activeFilter]);

  const waRaw = shopInfo?.whatsapp || '+221771234567';
  const waNumber = waRaw.replace(/[^0-9]/g, '');

  return (
    <div className="collections-page">
      {/* ══════════════════════════════════════
          HERO BANNER & ATMOSPHERE
          ══════════════════════════════════════ */}
      <section className="collections-hero">
        <div className="collections-hero__ambient" aria-hidden="true" />
        <div className="collections-hero__particles" aria-hidden="true">
          <div className="collection-particle p-1" />
          <div className="collection-particle p-2" />
          <div className="collection-particle p-3" />
        </div>

        <div className="container collections-hero__container">
          <motion.div
            className="collections-hero__header"
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="collections-hero__badge">
              <Sparkles size={13} className="gold-sparkle" />
              <span>Univers Olfactifs d'Exception</span>
              <span className="collections-hero__dot" />
              <span>Maison Bushra</span>
            </div>

            <h1 className="collections-hero__title">
              Nos Collections <em>Royales</em>
            </h1>

            <div className="collections-hero__divider">
              <span className="collections-hero__line" />
              <div className="collections-hero__diamond">✦</div>
              <span className="collections-hero__line" />
            </div>

            <p className="collections-hero__lead">
              Plongez dans des univers sensoriels soigneusement élaborés où se rencontrent l'héritage ancestral du Thiouraye sénégalais et la noblesse des Mabkharas d'orfèvrerie.
            </p>
          </motion.div>

          {/* Prestige Trust Banner */}
          <motion.div
            className="collections-trust-bar"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
          >
            <div className="collections-trust-item">
              <Award size={18} className="trust-icon" />
              <div>
                <strong>100% Ingrédients Nobles</strong>
                <span>Résines rares & gowé de terroir</span>
              </div>
            </div>
            <div className="collections-trust-item">
              <Gem size={18} className="trust-icon" />
              <div>
                <strong>Artisanat d'Orfèvre</strong>
                <span>Ciselure main & laiton massif</span>
              </div>
            </div>
            <div className="collections-trust-item">
              <Truck size={18} className="trust-icon" />
              <div>
                <strong>Livraison Express 24h</strong>
                <span>Dakar & toutes les régions</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          INTERACTIVE FILTER TABS
          ══════════════════════════════════════ */}
      <section className="collections-filters-section">
        <div className="container">
          <div className="collections-filters-wrap">
            <div className="collections-filters__label">
              <Filter size={15} />
              <span>Filtrer par univers :</span>
            </div>

            <div className="collections-filters__tabs" role="tablist">
              {FILTER_TABS.map(tab => {
                const isActive = activeFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`collections-filter-btn ${isActive ? 'collections-filter-btn--active' : ''}`}
                    onClick={() => setActiveFilter(tab.key)}
                  >
                    <span>{tab.label}</span>
                    <span className="collections-filter-count">{tab.count}</span>
                    {isActive && (
                      <motion.div
                        layoutId="activeFilterPill"
                        className="collections-filter-indicator"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          COLLECTIONS GRID (3D TILT INTERACTIVE)
          ══════════════════════════════════════ */}
      <section className="collections-grid-section section">
        <div className="container">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeFilter}
              className="luxury-collections-grid"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35 }}
            >
              {filteredCollections.map((col, idx) => (
                <LuxuryCollectionCard
                  key={col.id}
                  id={col.id}
                  name={col.name}
                  subtitle={col.subtitle}
                  desc={col.desc}
                  img={col.img}
                  tag={col.tag}
                  badge={col.badge}
                  notes={col.notes}
                  countText={col.countText}
                  link={col.link}
                  index={idx}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ══════════════════════════════════════
          CUSTOM ADVISORY & VIP CONCIERGE
          ══════════════════════════════════════ */}
      <section className="collections-concierge-section">
        <div className="container">
          <div className="collections-concierge-card">
            <div className="collections-concierge-card__glow" aria-hidden="true" />
            <div className="collections-concierge-card__body">
              <div className="collections-concierge-badge">
                <Sparkles size={14} /> Service Conciergerie Privée
              </div>
              <h2 className="collections-concierge-title">
                Besoin d'un Conseil Personnalisé pour votre Intérieur ?
              </h2>
              <p className="collections-concierge-desc">
                Nos maîtres parfumeurs vous guident avec passion pour composer l'accord olfactif idéal (cérémonie, cadeau de mariage, purification du foyer ou signature quotidienne).
              </p>
              <div className="collections-concierge-actions">
                <a
                  href={`https://wa.me/${waNumber}?text=${encodeURIComponent("Bonjour Maison Bushra Machallah, je souhaite être conseillé(e) par un maître parfumeur pour une commande sur mesure.")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn--primary concierge-btn-wa"
                >
                  <MessageCircle size={18} />
                  <span>Consulter un Expert sur WhatsApp</span>
                </a>
                <Link to="/produits" className="btn btn--outline">
                  <span>Explorer tout le catalogue</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
