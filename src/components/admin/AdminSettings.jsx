import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../utils/api';
import { useShop } from '../../context/ShopContext';
import { 
  Sparkles, Image as ImageIcon, Upload, Save, CheckCircle2, RotateCcw, 
  Store, Phone, MapPin, Truck, MessageSquare, AlertCircle, RefreshCw,
  Globe, Clock, HelpCircle, Layers, FileText, ChevronRight, Share2,
  Instagram, Facebook, Youtube, Twitter, Linkedin, Shield, Power
} from 'lucide-react';
import TransparentLogo from '../TransparentLogo';

const LOGO_PRESETS = [
  { id: 'default', name: 'Logo Actuel (Or & Noir)', url: '/logo.png' },
  { id: 'hero', name: 'Fond & Emblème Solaire', url: '/bacground-image.png' },
  { id: 'artisan', name: 'Encensoir d\'Or Royal', url: '/encensoir1.png' },
  { id: 'gowe', name: 'Thiouraye & Gowé', url: '/gowe-thiouray.png' },
];

export default function AdminSettings() {
  const navigate = useNavigate();
  const { reloadShopInfo, maintenance } = useShop();
  const [activeTab, setActiveTab] = useState('general'); // 'general', 'socials', 'shipping', 'content', 'footer'
  
  const [settings, setSettings] = useState({
    name: 'Bushra Machallah',
    tagline: 'Senteurs & Encens d’exception du Sénégal',
    description: 'Boutique spécialisée dans la création de Thiouraye artisanal, encensoirs d’art et parfums traditionnels sénégalais.',
    logo_url: '/logo.png',
    banner_text: 'Livraison offerte à Dakar dès 25 000 FCFA ✦ Senteurs artisanales 100% authentiques',
    banner_active: true,
    phone: '+221 77 123 45 67',
    phone2: '+221 78 456 78 90',
    whatsapp: '+221771234567',
    email: 'contact@bushra.sn',
    address: 'Almadies & Sacré-Cœur, Dakar, Sénégal',
    opening_hours: 'Du Lundi au Samedi : 09h00 - 20h00',
    currency: 'FCFA',
    shipping_fee: 1500,
    shipping_fee_banlieue: 2500,
    shipping_fee_regions: 4000,
    free_shipping_threshold: 25000,
    socials: {
      whatsapp: '+221771234567',
      instagram: 'https://instagram.com/bushra_machallah',
      facebook: 'https://facebook.com/bushramachallah',
      tiktok: 'https://tiktok.com/@bushramachallah',
      youtube: 'https://youtube.com/@bushramachallah',
      snapchat: 'https://snapchat.com/add/bushramachallah',
      twitter: 'https://twitter.com/bushramachallah',
      linkedin: 'https://linkedin.com/company/bushramachallah',
      pinterest: 'https://pinterest.com/bushramachallah',
    },
    hero: {
      badge: 'Maison de Haute Parfumerie Sénégalaise',
      title: "L'Art du Thiouraye & de l'Encens Royal",
      subtitle: "Des senteurs envoûtantes façonnées à la main avec passion et authenticité au cœur du Sénégal. Chaque volute de fumée, une invitation au raffinement absolu.",
      cta_primary: 'Découvrir la collection',
      cta_secondary: 'Tous nos encensoirs',
    },
    about: {
      title: 'La Maison Bushra Machallah',
      story: "Fondée avec la volonté de préserver et sublimer les secrets olfactifs ancestraux du Sénégal, la Maison Bushra allie matières nobles, résines précieuses et encensoirs ciselés pour offrir une expérience sensorielle inoubliable.",
    },
    footer: {
      about: 'Des senteurs authentiques et des encensoirs artisanaux, façonnés avec passion au cœur du Sénégal. Chaque produit est une invitation au voyage intérieur.',
      copyright: 'Bushra Machallah. Tous droits réservés.',
      payment_notice: 'Paiement à la livraison par Wave, Orange Money ou Espèces.',
    },
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await api.admin.getSettings();
      if (res && res.data) {
        setSettings(prev => ({
          ...prev,
          ...res.data,
          socials: {
            ...prev.socials,
            ...(res.data.socials || {})
          },
          hero: {
            ...prev.hero,
            ...(res.data.hero || {})
          },
          about: {
            ...prev.about,
            ...(res.data.about || {})
          },
          footer: {
            ...prev.footer,
            ...(res.data.footer || {})
          }
        }));
      }
    } catch (err) {
      console.error('Erreur chargement paramètres:', err);
      setErrorMsg('Impossible de charger les paramètres.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingLogo(true);
      setErrorMsg('');
      const res = await api.admin.uploadLogo(file);
      if (res && res.data && res.data.logo_url) {
        setSettings(prev => ({ ...prev, logo_url: res.data.logo_url }));
        setSuccessMsg('Logo téléversé avec succès ! N’oubliez pas de sauvegarder.');
        reloadShopInfo();
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      console.error('Erreur upload logo:', err);
      setErrorMsg('Erreur lors du téléversement du logo: ' + (err.message || 'fichier invalide'));
    } finally {
      setUploadingLogo(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSelectPreset = (url) => {
    setSettings(prev => ({ ...prev, logo_url: url }));
  };

  const handleResetLogo = () => {
    setSettings(prev => ({ ...prev, logo_url: '/logo.png' }));
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    try {
      setSaving(true);
      setErrorMsg('');
      setSuccessMsg('');

      const payload = {
        ...settings,
        shipping_fee: Number(settings.shipping_fee) || 0,
        shipping_fee_banlieue: Number(settings.shipping_fee_banlieue) || 0,
        shipping_fee_regions: Number(settings.shipping_fee_regions) || 0,
        free_shipping_threshold: Number(settings.free_shipping_threshold) || 0,
      };

      await api.admin.updateSettings(payload);
      await reloadShopInfo();
      setSuccessMsg('Toutes les modifications ont été enregistrées et appliquées en direct sur le site et le footer !');
      setTimeout(() => setSuccessMsg(''), 5000);
    } catch (err) {
      console.error('Erreur enregistrement:', err);
      setErrorMsg('Erreur lors de l\'enregistrement des paramètres.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-page">
        <div className="admin-loading">
          <RefreshCw size={22} className="spin-anim text-amber" />
          <span>Chargement de la console de gestion globale...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-page__top-banner">
        <div>
          <div className="admin-page__tag">
            <Sparkles size={13} className="text-amber" />
            <span>Gestion Intégrale de la Boutique</span>
          </div>
          <h1 className="admin-page__title">Configuration & Réseaux Sociaux</h1>
          <p className="admin-section__subtitle" style={{ marginTop: '0.4rem', fontSize: '0.88rem' }}>
            Personnalisez absolument tout : logo, réseaux sociaux du footer, textes, coordonnées et tarifs
          </p>
        </div>

        <div className="admin-page__actions" style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <button
            type="button"
            className="admin-btn-secondary"
            onClick={() => navigate('/admin/super-admin')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.7rem 1.2rem',
              borderRadius: '8px',
              border: '1px solid rgba(232, 184, 109, 0.4)',
              background: 'rgba(232, 184, 109, 0.12)',
              color: '#E8B86D',
              fontSize: '0.86rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <Shield size={16} />
            <span>Super Admin & Maintenance</span>
          </button>

          <button 
            type="button" 
            className="admin-btn-luxury-gold" 
            onClick={handleSubmit}
            disabled={saving}
          >
            {saving ? <RefreshCw size={18} className="spin-anim" /> : <Save size={18} />}
            <span>{saving ? 'Enregistrement…' : 'Enregistrer toutes les modifications'}</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="admin-status-badge" style={{
          padding: '0.9rem 1.4rem',
          borderRadius: '10px',
          background: 'rgba(16, 185, 129, 0.15)',
          border: '1px solid rgba(16, 185, 129, 0.4)',
          color: '#10B981',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.7rem',
          fontSize: '0.92rem'
        }}>
          <CheckCircle2 size={20} />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="admin-status-badge" style={{
          padding: '0.9rem 1.4rem',
          borderRadius: '10px',
          background: 'rgba(239, 68, 68, 0.15)',
          border: '1px solid rgba(239, 68, 68, 0.4)',
          color: '#EF4444',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.7rem',
          fontSize: '0.92rem'
        }}>
          <AlertCircle size={20} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Tabs navigation */}
      <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {[
          { id: 'general', label: 'Logo & Identité', icon: <ImageIcon size={16} /> },
          { id: 'socials', label: 'Tous les Réseaux Sociaux (Footer)', icon: <Share2 size={16} /> },
          { id: 'contact', label: 'Coordonnées & Horaires', icon: <Phone size={16} /> },
          { id: 'content', label: 'Textes Accueil & Histoire', icon: <FileText size={16} /> },
          { id: 'shipping', label: 'Tarifs de Livraison', icon: <Truck size={16} /> },
          { id: 'footer', label: 'Pied de page (Footer)', icon: <Layers size={16} /> },
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.65rem 1.1rem',
              borderRadius: '8px',
              border: activeTab === tab.id ? '1px solid #E8B86D' : '1px solid rgba(255,255,255,0.08)',
              background: activeTab === tab.id ? 'linear-gradient(135deg, rgba(232, 184, 109, 0.2) 0%, rgba(201, 151, 76, 0.1) 100%)' : 'rgba(255,255,255,0.03)',
              color: activeTab === tab.id ? '#E8B86D' : '#FAF5EE',
              fontWeight: activeTab === tab.id ? 600 : 400,
              fontSize: '0.86rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="admin-settings-container">
        {/* TAB 1: LOGO & GENERAL */}
        {activeTab === 'general' && (
          <div className="admin-settings-card">
            <div className="admin-settings-card__header">
              <div className="admin-settings-card__icon"><ImageIcon size={20} /></div>
              <div>
                <h2 className="admin-settings-card__title">Logo Officiel de la Boutique</h2>
                <div className="admin-settings-card__desc">
                  Ce logo est affiché dans le menu du haut (Navbar), le pied de page (Footer), la page de connexion et sur les factures
                </div>
              </div>
            </div>

            <div className="admin-logo-grid">
              {/* Preview Box */}
              <div className="admin-logo-preview-box">
                <div style={{ fontSize: '0.75rem', color: '#E8B86D', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>
                  Aperçu Actuel du Logo
                </div>
                <div style={{ minHeight: '110px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <TransparentLogo
                    src={settings.logo_url || '/logo.png'}
                    alt={settings.name || 'Logo'}
                    className="admin-logo-preview-img"
                    width={110}
                    height={110}
                  />
                </div>
                <div style={{ fontSize: '0.72rem', color: '#8C7868', wordBreak: 'break-all' }}>
                  {settings.logo_url || '/logo.png'}
                </div>
                <button 
                  type="button" 
                  className="btn btn--outline" 
                  onClick={handleResetLogo}
                  style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem' }}
                >
                  <RotateCcw size={13} />
                  <span>Logo par défaut</span>
                </button>
              </div>

              {/* Upload Controls */}
              <div className="admin-logo-upload-zone">
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#FAF5EE', marginBottom: '0.4rem' }}>
                    Téléverser un nouveau logo depuis votre appareil
                  </label>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleLogoUpload}
                    accept="image/*"
                    style={{ display: 'none' }}
                  />
                  <button
                    type="button"
                    className="admin-logo-file-btn"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingLogo}
                  >
                    {uploadingLogo ? (
                      <>
                        <RefreshCw size={18} className="spin-anim" />
                        <span>Téléversement en cours…</span>
                      </>
                    ) : (
                      <>
                        <Upload size={18} />
                        <span>Choisir une image (PNG, JPG, SVG, WebP)</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="form-field">
                  <label>Ou saisir une URL personnalisée d'image pour le logo</label>
                  <input
                    type="text"
                    value={settings.logo_url}
                    onChange={e => setSettings(s => ({ ...s, logo_url: e.target.value }))}
                    placeholder="/logo.png ou https://..."
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', color: '#8C7868', marginBottom: '0.4rem' }}>
                    Ou choisir parmi les emblèmes exclusifs de la Maison :
                  </label>
                  <div className="admin-presets-grid">
                    {LOGO_PRESETS.map(preset => (
                      <div
                        key={preset.id}
                        className={`admin-preset-item ${settings.logo_url === preset.url ? 'admin-preset-item--active' : ''}`}
                        onClick={() => handleSelectPreset(preset.url)}
                      >
                        <img src={preset.url} alt={preset.name} className="admin-preset-img" />
                        <span className="admin-preset-name">{preset.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="form-grid-2">
                <div className="form-field">
                  <label>Nom de la marque / Boutique *</label>
                  <input
                    type="text"
                    value={settings.name}
                    onChange={e => setSettings(s => ({ ...s, name: e.target.value }))}
                    placeholder="Bushra Machallah"
                    required
                  />
                </div>
                <div className="form-field">
                  <label>Slogan de la marque</label>
                  <input
                    type="text"
                    value={settings.tagline}
                    onChange={e => setSettings(s => ({ ...s, tagline: e.target.value }))}
                    placeholder="Senteurs & Encens d’exception du Sénégal"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: TOUS LES RÉSEAUX SOCIAUX */}
        {activeTab === 'socials' && (
          <div className="admin-settings-card">
            <div className="admin-settings-card__header">
              <div className="admin-settings-card__icon"><Share2 size={20} /></div>
              <div>
                <h2 className="admin-settings-card__title">Tous les Réseaux Sociaux (Pied de Page & Contact)</h2>
                <div className="admin-settings-card__desc">
                  Renseignez vos liens ou numéros : les icônes correspondantes apparaîtront instantanément dans le footer
                </div>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <MessageSquare size={15} style={{ color: '#25D366' }} />
                  <span>WhatsApp Principal (Lien ou Numéro ex: +221771234567) *</span>
                </label>
                <input
                  type="text"
                  value={settings.socials?.whatsapp || settings.whatsapp || ''}
                  onChange={e => setSettings(s => ({
                    ...s,
                    whatsapp: e.target.value,
                    socials: { ...s.socials, whatsapp: e.target.value }
                  }))}
                  placeholder="+221 77 123 45 67"
                />
              </div>

              <div className="form-field">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Instagram size={15} style={{ color: '#E1306C' }} />
                  <span>Instagram (URL du profil)</span>
                </label>
                <input
                  type="text"
                  value={settings.socials?.instagram || ''}
                  onChange={e => setSettings(s => ({ ...s, socials: { ...s.socials, instagram: e.target.value } }))}
                  placeholder="https://instagram.com/bushra_machallah"
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span style={{ color: '#000', background: '#FFF', borderRadius: '4px', padding: '0 2px', fontSize: '0.75rem', fontWeight: 'bold' }}>TikTok</span>
                  <span>TikTok (URL du compte)</span>
                </label>
                <input
                  type="text"
                  value={settings.socials?.tiktok || ''}
                  onChange={e => setSettings(s => ({ ...s, socials: { ...s.socials, tiktok: e.target.value } }))}
                  placeholder="https://tiktok.com/@bushramachallah"
                />
              </div>

              <div className="form-field">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Facebook size={15} style={{ color: '#1877F2' }} />
                  <span>Facebook (Page officielle)</span>
                </label>
                <input
                  type="text"
                  value={settings.socials?.facebook || ''}
                  onChange={e => setSettings(s => ({ ...s, socials: { ...s.socials, facebook: e.target.value } }))}
                  placeholder="https://facebook.com/bushramachallah"
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Youtube size={15} style={{ color: '#FF0000' }} />
                  <span>YouTube (Chaîne vidéo)</span>
                </label>
                <input
                  type="text"
                  value={settings.socials?.youtube || ''}
                  onChange={e => setSettings(s => ({ ...s, socials: { ...s.socials, youtube: e.target.value } }))}
                  placeholder="https://youtube.com/@bushramachallah"
                />
              </div>

              <div className="form-field">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span style={{ color: '#FFFC00', fontSize: '0.8rem' }}>👻</span>
                  <span>Snapchat (Nom d'utilisateur ou lien)</span>
                </label>
                <input
                  type="text"
                  value={settings.socials?.snapchat || ''}
                  onChange={e => setSettings(s => ({ ...s, socials: { ...s.socials, snapchat: e.target.value } }))}
                  placeholder="https://snapchat.com/add/bushramachallah"
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Twitter size={15} style={{ color: '#1DA1F2' }} />
                  <span>X (Twitter)</span>
                </label>
                <input
                  type="text"
                  value={settings.socials?.twitter || ''}
                  onChange={e => setSettings(s => ({ ...s, socials: { ...s.socials, twitter: e.target.value } }))}
                  placeholder="https://twitter.com/bushramachallah"
                />
              </div>

              <div className="form-field">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Linkedin size={15} style={{ color: '#0A66C2' }} />
                  <span>LinkedIn</span>
                </label>
                <input
                  type="text"
                  value={settings.socials?.linkedin || ''}
                  onChange={e => setSettings(s => ({ ...s, socials: { ...s.socials, linkedin: e.target.value } }))}
                  placeholder="https://linkedin.com/company/bushramachallah"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: CONTACT & HORAIRES */}
        {activeTab === 'contact' && (
          <div className="admin-settings-card">
            <div className="admin-settings-card__header">
              <div className="admin-settings-card__icon"><Phone size={20} /></div>
              <div>
                <h2 className="admin-settings-card__title">Coordonnées, Horaires & Emplacement</h2>
                <div className="admin-settings-card__desc">
                  Affichées sur la page Contact, le pied de page et les bons de livraison
                </div>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label>Téléphone Ligne 1 *</label>
                <input
                  type="text"
                  value={settings.phone}
                  onChange={e => setSettings(s => ({ ...s, phone: e.target.value }))}
                  placeholder="+221 77 123 45 67"
                  required
                />
              </div>
              <div className="form-field">
                <label>Téléphone Ligne 2 (Secondaire)</label>
                <input
                  type="text"
                  value={settings.phone2 || ''}
                  onChange={e => setSettings(s => ({ ...s, phone2: e.target.value }))}
                  placeholder="+221 78 456 78 90"
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label>Email de contact client</label>
                <input
                  type="email"
                  value={settings.email}
                  onChange={e => setSettings(s => ({ ...s, email: e.target.value }))}
                  placeholder="contact@bushra.sn"
                />
              </div>
              <div className="form-field">
                <label>Horaires d'ouverture du Service / Showroom</label>
                <input
                  type="text"
                  value={settings.opening_hours || ''}
                  onChange={e => setSettings(s => ({ ...s, opening_hours: e.target.value }))}
                  placeholder="Du Lundi au Samedi : 09h00 - 20h00"
                />
              </div>
            </div>

            <div className="form-field">
              <label>Adresse physique du Showroom / Boutique</label>
              <input
                type="text"
                value={settings.address}
                onChange={e => setSettings(s => ({ ...s, address: e.target.value }))}
                placeholder="Almadies & Sacré-Cœur, Dakar, Sénégal"
              />
            </div>
          </div>
        )}

        {/* TAB 4: CONTENUS & HISTOIRE */}
        {activeTab === 'content' && (
          <div className="admin-settings-card">
            <div className="admin-settings-card__header">
              <div className="admin-settings-card__icon"><FileText size={20} /></div>
              <div>
                <h2 className="admin-settings-card__title">Textes de l'Accueil (Hero Banner & Histoire)</h2>
                <div className="admin-settings-card__desc">
                  Personnalisez les messages d'accueil et le récit de la Maison
                </div>
              </div>
            </div>

            {/* Bannière Défilante */}
            <div style={{ background: 'rgba(232, 184, 109, 0.05)', border: '1px solid rgba(232, 184, 109, 0.2)', borderRadius: '10px', padding: '1.2rem', marginBottom: '1.5rem' }}>
              <label className="admin-checkbox" style={{ marginBottom: '0.8rem' }}>
                <input
                  type="checkbox"
                  checked={settings.banner_active}
                  onChange={e => setSettings(s => ({ ...s, banner_active: e.target.checked }))}
                />
                <span>Afficher la barre d'annonce défilante au sommet de toutes les pages</span>
              </label>
              <div className="form-field">
                <label>Texte de l'annonce supérieure</label>
                <input
                  type="text"
                  value={settings.banner_text}
                  onChange={e => setSettings(s => ({ ...s, banner_text: e.target.value }))}
                  placeholder="Livraison offerte à Dakar dès 25 000 FCFA ✦ Senteurs artisanales 100% authentiques"
                />
              </div>
            </div>

            {/* Hero Section */}
            <div className="form-field">
              <label>Badge de la bannière principale</label>
              <input
                type="text"
                value={settings.hero?.badge || ''}
                onChange={e => setSettings(s => ({ ...s, hero: { ...s.hero, badge: e.target.value } }))}
                placeholder="Maison de Haute Parfumerie Sénégalaise"
              />
            </div>

            <div className="form-field">
              <label>Titre principal Hero Banner</label>
              <input
                type="text"
                value={settings.hero?.title || ''}
                onChange={e => setSettings(s => ({ ...s, hero: { ...s.hero, title: e.target.value } }))}
                placeholder="L'Art du Thiouraye & de l'Encens Royal"
              />
            </div>

            <div className="form-field">
              <label>Sous-titre descriptif Hero Banner</label>
              <textarea
                rows={2}
                value={settings.hero?.subtitle || ''}
                onChange={e => setSettings(s => ({ ...s, hero: { ...s.hero, subtitle: e.target.value } }))}
                placeholder="Des senteurs envoûtantes façonnées à la main avec passion..."
              />
            </div>

            <div className="form-field" style={{ marginTop: '1rem' }}>
              <label>Histoire de la Maison (Page À Propos & Présentation)</label>
              <textarea
                rows={3}
                value={settings.about?.story || ''}
                onChange={e => setSettings(s => ({ ...s, about: { ...s.about, story: e.target.value } }))}
                placeholder="Fondée avec la volonté de préserver et sublimer les secrets olfactifs ancestraux du Sénégal..."
              />
            </div>
          </div>
        )}

        {/* TAB 5: TARIFS & LIVRAISON */}
        {activeTab === 'shipping' && (
          <div className="admin-settings-card">
            <div className="admin-settings-card__header">
              <div className="admin-settings-card__icon"><Truck size={20} /></div>
              <div>
                <h2 className="admin-settings-card__title">Tarifs de Livraison & Seuil Gratuit</h2>
                <div className="admin-settings-card__desc">
                  Les frais s'appliquent automatiquement dans le panier et lors de la finalisation de commande
                </div>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label>Frais de livraison Dakar Ville (FCFA)</label>
                <input
                  type="number"
                  value={settings.shipping_fee}
                  onChange={e => setSettings(s => ({ ...s, shipping_fee: e.target.value }))}
                  placeholder="1500"
                />
              </div>
              <div className="form-field">
                <label>Frais de livraison Banlieue (Pikine, Guédiawaye, Rufisque) (FCFA)</label>
                <input
                  type="number"
                  value={settings.shipping_fee_banlieue}
                  onChange={e => setSettings(s => ({ ...s, shipping_fee_banlieue: e.target.value }))}
                  placeholder="2500"
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label>Frais de livraison Régions du Sénégal (FCFA)</label>
                <input
                  type="number"
                  value={settings.shipping_fee_regions}
                  onChange={e => setSettings(s => ({ ...s, shipping_fee_regions: e.target.value }))}
                  placeholder="4000"
                />
              </div>
              <div className="form-field">
                <label>Seuil de Livraison Gratuite (FCFA)</label>
                <input
                  type="number"
                  value={settings.free_shipping_threshold}
                  onChange={e => setSettings(s => ({ ...s, free_shipping_threshold: e.target.value }))}
                  placeholder="25000"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: FOOTER */}
        {activeTab === 'footer' && (
          <div className="admin-settings-card">
            <div className="admin-settings-card__header">
              <div className="admin-settings-card__icon"><Layers size={20} /></div>
              <div>
                <h2 className="admin-settings-card__title">Personnalisation du Pied de Page (Footer)</h2>
                <div className="admin-settings-card__desc">
                  Textes de bas de page, mentions de paiement et copyright
                </div>
              </div>
            </div>

            <div className="form-field">
              <label>Texte descriptif de la marque dans le Footer</label>
              <textarea
                rows={3}
                value={settings.footer?.about || settings.description || ''}
                onChange={e => setSettings(s => ({ ...s, footer: { ...s.footer, about: e.target.value } }))}
                placeholder="Des senteurs authentiques et des encensoirs artisanaux, façonnés avec passion au cœur du Sénégal..."
              />
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label>Texte du Copyright en bas</label>
                <input
                  type="text"
                  value={settings.footer?.copyright || ''}
                  onChange={e => setSettings(s => ({ ...s, footer: { ...s.footer, copyright: e.target.value } }))}
                  placeholder="Bushra Machallah. Tous droits réservés."
                />
              </div>
              <div className="form-field">
                <label>Mention des moyens de paiement</label>
                <input
                  type="text"
                  value={settings.footer?.payment_notice || ''}
                  onChange={e => setSettings(s => ({ ...s, footer: { ...s.footer, payment_notice: e.target.value } }))}
                  placeholder="Paiement à la livraison par Wave, Orange Money ou Espèces."
                />
              </div>
            </div>
          </div>
        )}

        {/* Bottom Save Bar */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
          <button
            type="submit"
            className="admin-btn-luxury-gold"
            disabled={saving}
            style={{ padding: '0.9rem 2.2rem', fontSize: '1rem' }}
          >
            {saving ? <RefreshCw size={18} className="spin-anim" /> : <Save size={18} />}
            <span>{saving ? 'Enregistrement en cours…' : 'Enregistrer toutes les modifications'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
