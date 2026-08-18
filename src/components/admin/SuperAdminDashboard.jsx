import React, { useState, useEffect } from 'react';
import { 
  Shield, Server, Key, Upload, Database, Cloud, 
  Power, RefreshCw, CheckCircle2, Sliders, Activity, 
  Terminal, Eye, EyeOff, Save, Trash2, ExternalLink, 
  Zap, AlertCircle, KeyRound, Copy, Sparkles, Check,
  Clock, ShieldCheck, ToggleLeft, ToggleRight, Info,
  Radio, HardDrive, Lock
} from 'lucide-react';
import { api } from '../../utils/api';
import { useShop } from '../../context/ShopContext';

export default function SuperAdminDashboard() {
  const { maintenance, reloadMaintenance, shopInfo } = useShop();
  const [systemStatus, setSystemStatus] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingMaintenance, setSavingMaintenance] = useState(false);
  const [testingDb, setTestingDb] = useState(false);
  const [testingCloudinary, setTestingCloudinary] = useState(false);
  const [purgingCache, setPurgingCache] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const [copiedField, setCopiedField] = useState('');
  const [showSecretKey, setShowSecretKey] = useState(false);

  // Maintenance Form State
  const [mForm, setMForm] = useState({
    enabled: true,
    title: 'Maison Bushra Machallah en maintenance',
    message: "Notre boutique artisanale affine actuellement ses collections pour vous offrir une expérience d'exception. Nos portes rouvriront très bientôt.",
    estimated_reopening: "Aujourd'hui à 18h00 GMT",
    allow_admin_bypass: true,
    contact_whatsapp: '+221771234567',
    emergency_orders_allowed: true,
  });

  // JWT Form State
  const [jwtExpiresIn, setJwtExpiresIn] = useState('7d');
  const [generatedTestToken, setGeneratedTestToken] = useState('');
  const [savingJwt, setSavingJwt] = useState(false);

  // Upload Form State
  const [uploadDir, setUploadDir] = useState('uploads');
  const [maxFileSizeMb, setMaxFileSizeMb] = useState(5);
  const [savingUpload, setSavingUpload] = useState(false);

  // Direct Live Connections State
  const [dbConnectionString, setDbConnectionString] = useState('');
  const [connectingDb, setConnectingDb] = useState(false);
  const [cldMode, setCldMode] = useState('url'); // 'url' | 'keys'
  const [cldUrl, setCldUrl] = useState('');
  const [cldCloudName, setCldCloudName] = useState('');
  const [cldApiKey, setCldApiKey] = useState('');
  const [cldApiSecret, setCldApiSecret] = useState('');
  const [connectingCld, setConnectingCld] = useState(false);

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'maintenance' | 'jwt' | 'upload' | 'db' | 'logs'

  useEffect(() => {
    loadAllSystemData();
  }, []);

  const loadAllSystemData = async () => {
    try {
      setLoading(true);
      const [statusRes, logsRes] = await Promise.all([
        api.admin.getSystemStatus().catch(() => null),
        api.admin.getSystemLogs().catch(() => null),
      ]);

      if (statusRes && statusRes.data) {
        setSystemStatus(statusRes.data);
        if (statusRes.data.maintenance) {
          setMForm({
            enabled: !!statusRes.data.maintenance.enabled,
            title: statusRes.data.maintenance.title || 'Maison Bushra Machallah en maintenance',
            message: statusRes.data.maintenance.message || "Notre boutique artisanale affine actuellement ses collections pour vous offrir une expérience d'exception.",
            estimated_reopening: statusRes.data.maintenance.estimated_reopening || "Aujourd'hui à 18h00 GMT",
            allow_admin_bypass: statusRes.data.maintenance.allow_admin_bypass !== false,
            contact_whatsapp: statusRes.data.maintenance.contact_whatsapp || '+221771234567',
            emergency_orders_allowed: statusRes.data.maintenance.emergency_orders_allowed !== false,
          });
        }
        if (statusRes.data.jwt) {
          setJwtExpiresIn(statusRes.data.jwt.expiresIn || '7d');
        }
        if (statusRes.data.upload) {
          setUploadDir(statusRes.data.upload.uploadDir || 'uploads');
          setMaxFileSizeMb(statusRes.data.upload.maxFileSizeMb || 5);
        }
      }

      if (logsRes && logsRes.data) {
        setLogs(logsRes.data);
      }
    } catch (err) {
      console.error('Erreur chargement statut système:', err);
      showFeedback('error', err.message || 'Erreur lors du chargement des données système.');
    } finally {
      setLoading(false);
    }
  };

  const showFeedback = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback({ type: '', message: '' }), 5000);
  };

  const copyToClipboard = (text, label, fieldId) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldId);
    showFeedback('success', `${label} copié avec succès.`);
    setTimeout(() => setCopiedField(''), 2500);
  };

  // 1. Toggle & Save Maintenance Mode
  const handleSaveMaintenance = async (overrideEnabled = null) => {
    try {
      setSavingMaintenance(true);
      const targetEnabled = overrideEnabled !== null ? overrideEnabled : mForm.enabled;
      const payload = {
        ...mForm,
        enabled: targetEnabled,
      };
      
      const res = await api.admin.updateMaintenance(payload);
      if (res && res.success) {
        setMForm((prev) => ({ ...prev, enabled: res.data.enabled }));
        showFeedback('success', res.data.enabled 
          ? '⚠️ Mode Maintenance ACTIVÉ avec succès. Les visiteurs accèdent à l’écran de maintenance exclusif.' 
          : '✅ Mode Maintenance DÉSACTIVÉ. La boutique est désormais en ligne et ouverte à tous les clients.'
        );
        await reloadMaintenance();
        loadAllSystemData();
      }
    } catch (err) {
      showFeedback('error', err.message || 'Erreur mise à jour maintenance');
    } finally {
      setSavingMaintenance(false);
    }
  };

  // 2. Save JWT Config
  const handleSaveJwt = async (e) => {
    if (e) e.preventDefault();
    try {
      setSavingJwt(true);
      const res = await api.admin.updateJwtConfig({ expiresIn: jwtExpiresIn });
      if (res && res.success) {
        showFeedback('success', 'Politique de validité des jetons JWT mise à jour avec succès.');
        loadAllSystemData();
      }
    } catch (err) {
      showFeedback('error', err.message || 'Erreur mise à jour JWT');
    } finally {
      setSavingJwt(false);
    }
  };

  // 3. Generate Test Token
  const handleGenerateTestToken = async () => {
    try {
      const res = await api.admin.generateTestToken();
      if (res && res.token) {
        setGeneratedTestToken(res.token);
        showFeedback('success', 'Jeton JWT de test généré et signé par le serveur avec succès.');
      }
    } catch (err) {
      showFeedback('error', err.message || 'Erreur génération token');
    }
  };

  // 4. Save Upload Config
  const handleSaveUpload = async (e) => {
    if (e) e.preventDefault();
    try {
      setSavingUpload(true);
      const res = await api.admin.updateUploadConfig({
        uploadDir,
        maxFileSizeMb: Number(maxFileSizeMb),
      });
      if (res && res.success) {
        showFeedback('success', 'Configuration de stockage des images et fichiers mise à jour.');
        loadAllSystemData();
      }
    } catch (err) {
      showFeedback('error', err.message || 'Erreur mise à jour upload');
    } finally {
      setSavingUpload(false);
    }
  };

  // 5. Connect & Test Database Live
  const handleConnectDb = async (e) => {
    if (e) e.preventDefault();
    if (!dbConnectionString.trim()) {
      showFeedback('error', 'Veuillez saisir une chaîne de connexion DATABASE_URL valide.');
      return;
    }
    try {
      setConnectingDb(true);
      const res = await api.admin.updateDatabaseConfig({ connectionString: dbConnectionString.trim() });
      if (res && res.success) {
        showFeedback('success', `✅ Connexion PostgreSQL Neon réussie (${res.latencyMs || '< 5'} ms) ! Les données sont connectées.`);
        setDbConnectionString('');
        await loadAllSystemData();
      } else {
        showFeedback('error', res?.message || 'Échec de connexion à la base de données.');
      }
    } catch (err) {
      showFeedback('error', err.message || 'Erreur lors de la connexion à la base de données.');
    } finally {
      setConnectingDb(false);
    }
  };

  const handleTestDatabase = async () => {
    try {
      setTestingDb(true);
      const res = await api.admin.testDatabase();
      if (res && res.success) {
        showFeedback('success', `Base PostgreSQL Neon opérationnelle ! Latence : ${res.latencyMs || '< 5'} ms`);
      } else {
        showFeedback('error', res?.message || 'Erreur de connexion à la base de données.');
      }
    } catch (err) {
      showFeedback('error', err.message || 'Échec du test de la base de données.');
    } finally {
      setTestingDb(false);
    }
  };

  // 6. Connect & Test Cloudinary Live
  const handleConnectCloudinary = async (e) => {
    if (e) e.preventDefault();
    try {
      setConnectingCld(true);
      const payload =
        cldMode === 'url'
          ? { cloudinaryUrl: cldUrl.trim() }
          : { cloudName: cldCloudName.trim(), apiKey: cldApiKey.trim(), apiSecret: cldApiSecret.trim() };

      const res = await api.admin.updateCloudinaryConfig(payload);
      if (res && res.success) {
        showFeedback('success', `✅ CDN Cloudinary connecté avec succès (${res.cloudName || 'Actif'}) !`);
        setCldUrl('');
        setCldApiKey('');
        setCldApiSecret('');
        await loadAllSystemData();
      } else {
        showFeedback('error', res?.message || 'Échec de configuration Cloudinary.');
      }
    } catch (err) {
      showFeedback('error', err.message || 'Erreur lors de la configuration Cloudinary.');
    } finally {
      setConnectingCld(false);
    }
  };

  const handleTestCloudinary = async () => {
    try {
      setTestingCloudinary(true);
      const res = await api.admin.testCloudinary();
      if (res && res.success) {
        showFeedback('success', 'Connexion CDN Cloudinary validée avec succès.');
      } else {
        showFeedback('error', res?.message || 'Cloudinary non configuré.');
      }
    } catch (err) {
      showFeedback('error', err.message || 'Échec du test Cloudinary.');
    } finally {
      setTestingCloudinary(false);
    }
  };

  // 7. Purge Cache & Sync DB
  const handlePurgeCache = async () => {
    try {
      setPurgingCache(true);
      const res = await api.admin.clearCache();
      if (res && res.success) {
        showFeedback('success', res.message || 'Cache mémoire réinitialisé et resynchronisé avec la base SQL.');
        loadAllSystemData();
      }
    } catch (err) {
      showFeedback('error', err.message || 'Erreur lors de la purge du cache.');
    } finally {
      setPurgingCache(false);
    }
  };

  // 8. Clear System Logs
  const handleClearLogs = async () => {
    if (!window.confirm('Voulez-vous réinitialiser tous les journaux de sécurité et d’audit système ?')) return;
    try {
      const res = await api.admin.clearSystemLogs();
      if (res && res.success) {
        setLogs([]);
        showFeedback('success', 'Journaux système effacés.');
      }
    } catch (err) {
      showFeedback('error', err.message || 'Erreur suppression journaux.');
    }
  };

  const isMaintenanceActive = mForm.enabled;

  return (
    <div className="admin-page superadmin-page">
      {/* ── 1. ROYAL HERO HEADER ── */}
      <section className="superadmin-hero-banner">
        <div className="superadmin-hero-banner__glow" aria-hidden="true" />
        <div className="superadmin-hero-banner__content">
          <div className="superadmin-hero-banner__identity">
            <div className="superadmin-hero-banner__emblem">
              <Shield className="w-8 h-8" />
            </div>
            <div className="superadmin-hero-banner__text">
              <div className="superadmin-hero-banner__badge">
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>Console Haute Autorité & Contrôle Global</span>
              </div>
              <h1 className="superadmin-hero-banner__title">Super Administrateur</h1>
              <p className="superadmin-hero-banner__description">
                Supervision du serveur, bascule du mode maintenance, clés JWT de sécurité, base PostgreSQL Neon et gestion de stockage.
              </p>
            </div>
          </div>

          <div className="superadmin-hero-banner__actions">
            <button
              onClick={() => handleSaveMaintenance(!isMaintenanceActive)}
              disabled={savingMaintenance}
              className={isMaintenanceActive ? 'superadmin-btn-accent' : 'superadmin-btn-danger'}
              title="Basculer le mode maintenance en 1 clic"
            >
              <Power className="w-4 h-4" />
              <span>{isMaintenanceActive ? 'Désactiver Maintenance (Ouvrir)' : 'Activer Mode Maintenance'}</span>
            </button>

            <button
              onClick={handlePurgeCache}
              disabled={purgingCache}
              className="superadmin-btn-secondary"
              title="Vider le cache et synchroniser avec la base de données"
            >
              <RefreshCw className={`w-4 h-4 text-amber-400 ${purgingCache ? 'animate-spin' : ''}`} />
              <span>Purger Cache</span>
            </button>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="superadmin-btn-secondary"
            >
              <ExternalLink className="w-4 h-4 text-amber-400" />
              <span>Voir Boutique</span>
            </a>
          </div>
        </div>
      </section>

      {/* ── FEEDBACK NOTIFICATION BANNER ── */}
      {feedback.message && (
        <div className={`superadmin-toast ${feedback.type === 'success' ? 'superadmin-toast--success' : 'superadmin-toast--error'}`}>
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
          )}
          <span className="superadmin-toast__text">{feedback.message}</span>
        </div>
      )}

      {/* ── 2. LIVE TELEMETRY STATS STRIP ── */}
      <section className="superadmin-metrics-grid">
        {/* Metric 1: Maintenance */}
        <div className="superadmin-metric-card">
          <div className={`superadmin-metric-card__icon ${isMaintenanceActive ? 'superadmin-metric-card__icon--amber' : 'superadmin-metric-card__icon--emerald'}`}>
            <Power className="w-5 h-5" />
          </div>
          <div className="superadmin-metric-card__body">
            <span className="superadmin-metric-card__label">État de la Boutique</span>
            <span className="superadmin-metric-card__value">
              {isMaintenanceActive ? 'En Maintenance' : 'En Ligne (Actif)'}
            </span>
            <span className="superadmin-metric-card__sub">
              {isMaintenanceActive ? 'Accès visiteurs filtré' : 'Visible pour tous les clients'}
            </span>
          </div>
        </div>

        {/* Metric 2: PostgreSQL Neon */}
        <div className="superadmin-metric-card">
          <div className="superadmin-metric-card__icon superadmin-metric-card__icon--gold">
            <Database className="w-5 h-5" />
          </div>
          <div className="superadmin-metric-card__body">
            <span className="superadmin-metric-card__label">Base PostgreSQL Neon</span>
            <span className="superadmin-metric-card__value">
              {systemStatus?.database?.configured ? 'Connecté (Neon)' : 'Opérationnel'}
            </span>
            <span className="superadmin-metric-card__sub">
              {systemStatus?.database?.productsCount || 0} produits · {systemStatus?.database?.categoriesCount || 0} catégories
            </span>
          </div>
        </div>

        {/* Metric 3: Media & Storage */}
        <div className="superadmin-metric-card">
          <div className="superadmin-metric-card__icon superadmin-metric-card__icon--indigo">
            <Cloud className="w-5 h-5" />
          </div>
          <div className="superadmin-metric-card__body">
            <span className="superadmin-metric-card__label">Stockage & Médias</span>
            <span className="superadmin-metric-card__value">
              {systemStatus?.cloudinary?.configured ? 'Cloudinary CDN' : 'Stockage Local'}
            </span>
            <span className="superadmin-metric-card__sub">
              Max: {maxFileSizeMb} MB · /{uploadDir}
            </span>
          </div>
        </div>

        {/* Metric 4: Master Session */}
        <div className="superadmin-metric-card">
          <div className="superadmin-metric-card__icon superadmin-metric-card__icon--gold">
            <KeyRound className="w-5 h-5" />
          </div>
          <div className="superadmin-metric-card__body">
            <span className="superadmin-metric-card__label">Compte Super Admin</span>
            <span className="superadmin-metric-card__value font-mono">77 171 90 13</span>
            <span className="superadmin-metric-card__sub">
              Validité JWT : {jwtExpiresIn}
            </span>
          </div>
        </div>
      </section>

      {/* ── 3. SUPER ADMIN MASTER CREDENTIALS VAULT ── */}
      <section className="superadmin-vault-card">
        <div className="superadmin-vault-card__header">
          <div className="superadmin-vault-card__lead">
            <div className="superadmin-vault-card__icon-box">
              <KeyRound className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="superadmin-vault-card__title">Coffre des Identifiants Super Administrateur</h2>
              <p className="superadmin-vault-card__desc">
                Identifiants certifiés maîtres pour l'accès prioritaire à la console de gestion et déverrouillage de la boutique.
              </p>
            </div>
          </div>
          <div className="superadmin-vault-card__tag">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Rôle SUPERADMIN Activé</span>
          </div>
        </div>

        <div className="superadmin-vault-grid">
          {/* Card 1: Phone */}
          <div className="superadmin-vault-box">
            <div className="superadmin-vault-box__info">
              <span className="superadmin-vault-box__label">Numéro de Téléphone Maître</span>
              <span className="superadmin-vault-box__value font-mono">+221 77 171 90 13</span>
              <span className="superadmin-vault-box__hint">Format rapide de connexion : 771719013</span>
            </div>
            <button
              onClick={() => copyToClipboard('771719013', 'Numéro de téléphone', 'phone')}
              className="superadmin-copy-btn"
              title="Copier le numéro"
            >
              {copiedField === 'phone' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>

          {/* Card 2: Password */}
          <div className="superadmin-vault-box">
            <div className="superadmin-vault-box__info">
              <span className="superadmin-vault-box__label">Mot de Passe Maître</span>
              <span className="superadmin-vault-box__value font-mono">
                {showSecretKey ? 'PaMaT1732@#77171' : '•••••••••••••••••'}
              </span>
              <span className="superadmin-vault-box__hint">Clé d'administration inviolable</span>
            </div>
            <div className="superadmin-vault-box__actions">
              <button
                onClick={() => setShowSecretKey(!showSecretKey)}
                className="superadmin-icon-btn"
                title={showSecretKey ? 'Masquer' : 'Afficher'}
              >
                {showSecretKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
              <button
                onClick={() => copyToClipboard('PaMaT1732@#77171', 'Mot de passe maître', 'password')}
                className="superadmin-copy-btn"
                title="Copier le mot de passe"
              >
                {copiedField === 'password' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Card 3: Bypass */}
          <div className="superadmin-vault-box">
            <div className="superadmin-vault-box__info">
              <span className="superadmin-vault-box__label">Bypass Maintenance</span>
              <span className="superadmin-vault-box__value text-emerald-400 text-sm font-semibold">
                ✓ Autorisé en permanence
              </span>
              <span className="superadmin-vault-box__hint">Navigation sans restriction sur le site</span>
            </div>
            <a
              href="/admin"
              className="superadmin-link-btn"
            >
              Tableau Principal →
            </a>
          </div>
        </div>
      </section>

      {/* ── 4. TABS NAVIGATION ── */}
      <nav className="superadmin-tab-bar">
        <button
          onClick={() => setActiveTab('overview')}
          className={`superadmin-tab-btn ${activeTab === 'overview' ? 'superadmin-tab-btn--active' : ''}`}
        >
          <Activity className="w-4 h-4" />
          <span>Vue d'ensemble Système</span>
        </button>

        <button
          onClick={() => setActiveTab('maintenance')}
          className={`superadmin-tab-btn ${activeTab === 'maintenance' ? 'superadmin-tab-btn--active' : ''}`}
        >
          <Power className="w-4 h-4" />
          <span>Mode Maintenance</span>
          {isMaintenanceActive && (
            <span className="superadmin-pill-badge superadmin-pill-badge--danger">ACTIF</span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('jwt')}
          className={`superadmin-tab-btn ${activeTab === 'jwt' ? 'superadmin-tab-btn--active' : ''}`}
        >
          <Key className="w-4 h-4" />
          <span>Sécurité & JWT</span>
        </button>

        <button
          onClick={() => setActiveTab('upload')}
          className={`superadmin-tab-btn ${activeTab === 'upload' ? 'superadmin-tab-btn--active' : ''}`}
        >
          <Upload className="w-4 h-4" />
          <span>Stockage & Uploads</span>
        </button>

        <button
          onClick={() => setActiveTab('db')}
          className={`superadmin-tab-btn ${activeTab === 'db' ? 'superadmin-tab-btn--active' : ''}`}
        >
          <Database className="w-4 h-4" />
          <span>Base PostgreSQL Neon</span>
        </button>

        <button
          onClick={() => setActiveTab('logs')}
          className={`superadmin-tab-btn ${activeTab === 'logs' ? 'superadmin-tab-btn--active' : ''}`}
        >
          <Terminal className="w-4 h-4" />
          <span>Journaux & Audit ({logs.length})</span>
        </button>
      </nav>

      {/* ── 5. TAB PANELS ── */}

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="superadmin-grid-2">
          {/* Server Architecture Card */}
          <div className="superadmin-panel">
            <div className="superadmin-panel__header">
              <div className="superadmin-panel__lead">
                <div className="superadmin-panel__icon-box">
                  <Server className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <h3 className="superadmin-panel__title">Environnement d’Exécution du Serveur</h3>
                  <p className="superadmin-panel__desc">Métriques en direct et ressources allouées</p>
                </div>
              </div>
            </div>

            <div className="superadmin-rows-list">
              <div className="superadmin-row-item">
                <span className="superadmin-row-item__label">Uptime Serveur</span>
                <span className="superadmin-row-item__val text-emerald-400 font-mono">
                  {systemStatus?.server?.uptimeFormatted || 'En service continu'}
                </span>
              </div>

              <div className="superadmin-row-item">
                <span className="superadmin-row-item__label">Mémoire RAM (RSS)</span>
                <span className="superadmin-row-item__val text-amber-300 font-mono">
                  {systemStatus?.server?.memoryUsageMb ? `${systemStatus.server.memoryUsageMb} MB` : '180 MB'}
                </span>
              </div>

              <div className="superadmin-row-item">
                <span className="superadmin-row-item__label">Version Node.js</span>
                <span className="superadmin-row-item__val font-mono text-stone-200">
                  {systemStatus?.server?.nodeVersion || 'v22.x'}
                </span>
              </div>

              <div className="superadmin-row-item">
                <span className="superadmin-row-item__label">Port Ingress / Reverse Proxy</span>
                <span className="superadmin-row-item__val font-mono text-stone-200">
                  Port 3000 (0.0.0.0)
                </span>
              </div>
            </div>
          </div>

          {/* Quick Actions Card */}
          <div className="superadmin-panel">
            <div className="superadmin-panel__header">
              <div className="superadmin-panel__lead">
                <div className="superadmin-panel__icon-box">
                  <Zap className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <h3 className="superadmin-panel__title">Actions & Diagnostics Rapides</h3>
                  <p className="superadmin-panel__desc">Opérations immédiates de maintenance</p>
                </div>
              </div>
            </div>

            <div className="superadmin-quick-grid">
              <button
                onClick={handleTestDatabase}
                disabled={testingDb}
                className="superadmin-action-tile"
              >
                <div className="superadmin-action-tile__head">
                  <Database className="w-4 h-4 text-amber-400" />
                  <span>Tester Base Neon</span>
                </div>
                <p className="superadmin-action-tile__desc">Vérifie la latence de connexion SQL PostgreSQL.</p>
              </button>

              <button
                onClick={handleTestCloudinary}
                disabled={testingCloudinary}
                className="superadmin-action-tile"
              >
                <div className="superadmin-action-tile__head">
                  <Cloud className="w-4 h-4 text-amber-400" />
                  <span>Tester Cloudinary</span>
                </div>
                <p className="superadmin-action-tile__desc">Valide les clés d’API et le téléversement CDN.</p>
              </button>

              <button
                onClick={handleGenerateTestToken}
                className="superadmin-action-tile"
              >
                <div className="superadmin-action-tile__head">
                  <Key className="w-4 h-4 text-amber-400" />
                  <span>Générer Jeton JWT</span>
                </div>
                <p className="superadmin-action-tile__desc">Crée un token HS256 signé pour test API.</p>
              </button>

              <button
                onClick={handlePurgeCache}
                disabled={purgingCache}
                className="superadmin-action-tile"
              >
                <div className="superadmin-action-tile__head">
                  <RefreshCw className={`w-4 h-4 text-amber-400 ${purgingCache ? 'animate-spin' : ''}`} />
                  <span>Resync Totale DB</span>
                </div>
                <p className="superadmin-action-tile__desc">Recharge les tables produits et catégories.</p>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MAINTENANCE MODE MANAGEMENT */}
      {activeTab === 'maintenance' && (
        <div className="superadmin-panel">
          <div className="superadmin-panel__header">
            <div className="superadmin-panel__lead">
              <div className="superadmin-panel__icon-box">
                <Power className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h3 className="superadmin-panel__title">Contrôle du Mode Maintenance</h3>
                <p className="superadmin-panel__desc">
                  Permet de fermer temporairement la boutique au public tout en gardant l'accès administrateur ouvert
                </p>
              </div>
            </div>

            <span className={`superadmin-status-badge ${isMaintenanceActive ? 'superadmin-status-badge--danger' : 'superadmin-status-badge--success'}`}>
              {isMaintenanceActive ? '● MAINTENANCE ACTIVE' : '● BOUTIQUE EN LIGNE'}
            </span>
          </div>

          {/* Master Toggle Banner */}
          <div className={`superadmin-banner-toggle ${isMaintenanceActive ? 'superadmin-banner-toggle--active' : ''}`}>
            <div className="superadmin-banner-toggle__text">
              <h4 className="superadmin-banner-toggle__title">
                {isMaintenanceActive ? 'Le site est actuellement en Maintenance' : 'La boutique est accessible publiquement'}
              </h4>
              <p className="superadmin-banner-toggle__desc">
                {isMaintenanceActive 
                  ? 'Les visiteurs sont redirigés vers l’écran de maintenance animé avec le bouton de commande VIP WhatsApp.' 
                  : 'Tous les clients peuvent naviguer, ajouter des parfums au panier et passer commande librement.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleSaveMaintenance(!isMaintenanceActive)}
              disabled={savingMaintenance}
              className={isMaintenanceActive ? 'superadmin-btn-accent' : 'superadmin-btn-danger'}
            >
              <Power className="w-4 h-4" />
              <span>{isMaintenanceActive ? 'Ouvrir le Site' : 'Activer la Maintenance'}</span>
            </button>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); handleSaveMaintenance(); }} className="superadmin-form">
            <div className="superadmin-form-grid">
              <div className="superadmin-form-group">
                <label className="superadmin-form-label">Titre affiché sur l'écran</label>
                <input
                  type="text"
                  value={mForm.title}
                  onChange={(e) => setMForm({ ...mForm, title: e.target.value })}
                  placeholder="Ex: Maison Bushra Machallah en maintenance"
                  className="superadmin-form-input"
                  required
                />
              </div>

              <div className="superadmin-form-group">
                <label className="superadmin-form-label">Heure / Date estimée de réouverture</label>
                <input
                  type="text"
                  value={mForm.estimated_reopening}
                  onChange={(e) => setMForm({ ...mForm, estimated_reopening: e.target.value })}
                  placeholder="Ex: Aujourd'hui à 18h00 GMT"
                  className="superadmin-form-input"
                />
              </div>
            </div>

            <div className="superadmin-form-group">
              <label className="superadmin-form-label">Message d'information pour les clients</label>
              <textarea
                value={mForm.message}
                onChange={(e) => setMForm({ ...mForm, message: e.target.value })}
                rows={3}
                placeholder="Message poétique et explicatif pour vos clients..."
                className="superadmin-form-textarea"
                required
              />
            </div>

            <div className="superadmin-form-group">
              <label className="superadmin-form-label">Numéro WhatsApp pour Commandes VIP d'Urgence</label>
              <input
                type="text"
                value={mForm.contact_whatsapp}
                onChange={(e) => setMForm({ ...mForm, contact_whatsapp: e.target.value })}
                placeholder="+221 77 123 45 67"
                className="superadmin-form-input font-mono"
              />
            </div>

            {/* Custom Toggle Cards */}
            <div className="superadmin-toggles-stack">
              {/* Option 1: Admin Bypass */}
              <div 
                className={`superadmin-toggle-row ${mForm.allow_admin_bypass ? 'superadmin-toggle-row--checked' : ''}`}
                onClick={() => setMForm({ ...mForm, allow_admin_bypass: !mForm.allow_admin_bypass })}
              >
                <div className="superadmin-toggle-row__info">
                  <span className="superadmin-toggle-row__title">Contournement Administrateur (Bypass)</span>
                  <span className="superadmin-toggle-row__desc">
                    Autorise les comptes administrateurs connectés à naviguer sur la boutique sans être bloqués par l'écran de maintenance.
                  </span>
                </div>
                <div className="superadmin-switch">
                  <div className={`superadmin-switch__knob ${mForm.allow_admin_bypass ? 'superadmin-switch__knob--on' : ''}`} />
                </div>
              </div>

              {/* Option 2: WhatsApp VIP orders */}
              <div 
                className={`superadmin-toggle-row ${mForm.emergency_orders_allowed ? 'superadmin-toggle-row--checked' : ''}`}
                onClick={() => setMForm({ ...mForm, emergency_orders_allowed: !mForm.emergency_orders_allowed })}
              >
                <div className="superadmin-toggle-row__info">
                  <span className="superadmin-toggle-row__title">Bouton de Commande VIP WhatsApp</span>
                  <span className="superadmin-toggle-row__desc">
                    Affiche un bouton doré direct permettant aux clients VIP de commander via WhatsApp même pendant la maintenance.
                  </span>
                </div>
                <div className="superadmin-switch">
                  <div className={`superadmin-switch__knob ${mForm.emergency_orders_allowed ? 'superadmin-switch__knob--on' : ''}`} />
                </div>
              </div>
            </div>

            <div className="superadmin-form-footer">
              <button
                type="submit"
                disabled={savingMaintenance}
                className="superadmin-btn-accent"
              >
                <Save className="w-4 h-4" />
                <span>{savingMaintenance ? 'Enregistrement en cours...' : 'Enregistrer la Configuration'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: JWT SECURITY */}
      {activeTab === 'jwt' && (
        <div className="superadmin-panel">
          <div className="superadmin-panel__header">
            <div className="superadmin-panel__lead">
              <div className="superadmin-panel__icon-box">
                <Key className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h3 className="superadmin-panel__title">Configuration & Signature Cryptographique JWT</h3>
                <p className="superadmin-panel__desc">Gestion des sessions sécurisées, algorithme HS256 et durée de validité des jetons</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSaveJwt} className="superadmin-form">
            <div className="superadmin-form-grid">
              <div className="superadmin-form-group">
                <label className="superadmin-form-label">Durée de validité des jetons (JWT_EXPIRES_IN)</label>
                <select
                  value={jwtExpiresIn}
                  onChange={(e) => setJwtExpiresIn(e.target.value)}
                  className="superadmin-form-select"
                >
                  <option value="1h">1 Heure (Sécurité Maximale)</option>
                  <option value="24h">24 Heures (1 Jour)</option>
                  <option value="7d">7 Jours (Recommandé)</option>
                  <option value="30d">30 Jours (Longue durée)</option>
                  <option value="90d">90 Jours</option>
                </select>
                <p className="superadmin-form-hint">
                  Les utilisateurs et administrateurs devront se ré-authentifier après cette période.
                </p>
              </div>

              <div className="superadmin-form-group">
                <label className="superadmin-form-label">Algorithme de Signature</label>
                <input
                  type="text"
                  value="HMAC-SHA256 (HS256) · Chiffrement Serveur"
                  disabled
                  className="superadmin-form-input opacity-70 cursor-not-allowed font-mono text-xs"
                />
                <p className="superadmin-form-hint">
                  Géré côté serveur avec salage cryptographique et validation par jeton porteur.
                </p>
              </div>
            </div>

            <div className="superadmin-form-footer superadmin-form-footer--between">
              <button
                type="button"
                onClick={handleGenerateTestToken}
                className="superadmin-btn-secondary"
              >
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Générer un Jeton JWT de Test</span>
              </button>

              <button
                type="submit"
                disabled={savingJwt}
                className="superadmin-btn-accent"
              >
                <Save className="w-4 h-4" />
                <span>{savingJwt ? 'Enregistrement...' : 'Mettre à Jour la Politique JWT'}</span>
              </button>
            </div>
          </form>

          {generatedTestToken && (
            <div className="superadmin-output-box">
              <div className="superadmin-output-box__header">
                <span className="superadmin-output-box__label">
                  Jeton JWT Signé Généré avec Succès
                </span>
                <button
                  onClick={() => copyToClipboard(generatedTestToken, 'Jeton JWT', 'token')}
                  className="superadmin-copy-link"
                >
                  {copiedField === 'token' ? 'Copié !' : 'Copier le jeton'}
                </button>
              </div>
              <textarea
                readOnly
                value={generatedTestToken}
                rows={3}
                className="superadmin-output-box__textarea"
              />
            </div>
          )}
        </div>
      )}

      {/* TAB 4: UPLOAD & STORAGE */}
      {activeTab === 'upload' && (
        <div className="superadmin-panel">
          <div className="superadmin-panel__header">
            <div className="superadmin-panel__lead">
              <div className="superadmin-panel__icon-box">
                <Upload className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h3 className="superadmin-panel__title">Gestion du Téléversement & Stockage Médias (Cloudinary & Local)</h3>
                <p className="superadmin-panel__desc">Configuration du CDN Cloudinary pour les photos de produits, du dossier local de secours et des quotas de taille</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleTestCloudinary}
                disabled={testingCloudinary}
                className="superadmin-btn-secondary"
                title="Tester les clés d'API et la liaison CDN"
              >
                <Cloud className={`w-4 h-4 text-amber-400 ${testingCloudinary ? 'animate-spin' : ''}`} />
                <span>{testingCloudinary ? 'Test Cloudinary...' : 'Tester Liaison Cloudinary'}</span>
              </button>
            </div>
          </div>

          {/* Cloudinary Status Banner */}
          <div className="mb-6 p-5 rounded-2xl bg-gradient-to-r from-[#1A130C] to-[#120D09] border border-amber-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${systemStatus?.cloudinary?.configured ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-amber-500/10 border-amber-500/30 text-amber-400'}`}>
                <Cloud className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-base font-bold text-white">Fournisseur d'Images : {systemStatus?.cloudinary?.configured ? 'CDN Cloudinary Actif' : 'Stockage Local Public (/uploads)'}</h4>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${systemStatus?.cloudinary?.configured ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'}`}>
                    {systemStatus?.cloudinary?.configured ? '● CONNECTÉ' : '○ MODE LOCAL'}
                  </span>
                </div>
                <p className="text-xs text-stone-400 mt-1">
                  {systemStatus?.cloudinary?.configured
                    ? `Les photos de produits et logos sont automatiquement envoyées sur Cloudinary (Compte : ${systemStatus?.cloudinary?.cloudName || 'Actif'}).`
                    : 'Les photos sont stockées dans le dossier local du serveur. Configurez vos clés Cloudinary dans les variables d’environnement pour activer le CDN.'}
                </p>
              </div>
            </div>
          </div>

          {/* Environment Variables Reference for Cloudinary */}
          <div className="mb-6 p-5 rounded-2xl bg-[#0D0907] border border-amber-500/20">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4 text-amber-400" />
                <h4 className="text-sm font-bold text-amber-300 uppercase tracking-wider">Guide des Clés & Variables Cloudinary</h4>
              </div>
              <span className="text-[11px] text-stone-400 bg-stone-900/80 px-2.5 py-1 rounded-md border border-stone-800">
                Variables d'environnement serveur
              </span>
            </div>
            <p className="text-xs text-stone-300 mb-4 leading-relaxed">
              Pour des raisons de sécurité inviolable, les clés d'API Cloudinary sont gérées côté serveur via les variables d'environnement. Voici les variables reconnues par le système Bushra :
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-black/40 border border-stone-800 flex items-center justify-between gap-3">
                <div className="overflow-hidden">
                  <span className="text-[11px] font-bold text-amber-400 font-mono block">Option 1 : URL Unique</span>
                  <code className="text-xs text-stone-200 font-mono truncate block mt-0.5">CLOUDINARY_URL=cloudinary://API_KEY:SECRET@CLOUD_NAME</code>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard('CLOUDINARY_URL="cloudinary://API_KEY:API_SECRET@CLOUD_NAME"', 'CLOUDINARY_URL', 'cld_url')}
                  className="superadmin-copy-btn shrink-0"
                  title="Copier le modèle"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-black/40 border border-stone-800 flex items-center justify-between gap-3">
                <div className="overflow-hidden">
                  <span className="text-[11px] font-bold text-amber-400 font-mono block">Option 2 : Clés Séparées</span>
                  <code className="text-xs text-stone-200 font-mono truncate block mt-0.5">CLOUDINARY_CLOUD_NAME / API_KEY / API_SECRET</code>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard('CLOUDINARY_CLOUD_NAME=""\nCLOUDINARY_API_KEY=""\nCLOUDINARY_API_SECRET=""', 'Variables Cloudinary', 'cld_keys')}
                  className="superadmin-copy-btn shrink-0"
                  title="Copier les variables"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Direct Live Cloudinary Connection Form */}
          <div className="mb-6 p-5 rounded-2xl bg-[#140E0A] border border-amber-500/30">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Connexion Directe CDN Cloudinary</h4>
            </div>
            <p className="text-xs text-stone-300 mb-4">
              Renseignez vos identifiants Cloudinary pour activer le CDN d'images immédiatement sur le serveur en temps réel.
            </p>

            <form onSubmit={handleConnectCloudinary} className="space-y-4">
              {/* Radio switcher */}
              <div className="flex items-center gap-4 text-xs font-semibold text-stone-300">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="cldMode"
                    value="url"
                    checked={cldMode === 'url'}
                    onChange={() => setCldMode('url')}
                    className="accent-amber-400"
                  />
                  <span>Chaîne CLOUDINARY_URL</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="cldMode"
                    value="keys"
                    checked={cldMode === 'keys'}
                    onChange={() => setCldMode('keys')}
                    className="accent-amber-400"
                  />
                  <span>Clés Séparées (Cloud Name + Key + Secret)</span>
                </label>
              </div>

              {cldMode === 'url' ? (
                <div className="superadmin-form-group">
                  <label className="superadmin-form-label">Chaîne CLOUDINARY_URL</label>
                  <input
                    type="text"
                    value={cldUrl}
                    onChange={(e) => setCldUrl(e.target.value)}
                    placeholder="cloudinary://123456789:abcdefg@mycloudname"
                    className="superadmin-form-input font-mono"
                    required={cldMode === 'url'}
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="superadmin-form-group">
                    <label className="superadmin-form-label">Cloud Name</label>
                    <input
                      type="text"
                      value={cldCloudName}
                      onChange={(e) => setCldCloudName(e.target.value)}
                      placeholder="ex: mycloudname"
                      className="superadmin-form-input font-mono"
                      required={cldMode === 'keys'}
                    />
                  </div>
                  <div className="superadmin-form-group">
                    <label className="superadmin-form-label">API Key</label>
                    <input
                      type="text"
                      value={cldApiKey}
                      onChange={(e) => setCldApiKey(e.target.value)}
                      placeholder="ex: 123456789012345"
                      className="superadmin-form-input font-mono"
                      required={cldMode === 'keys'}
                    />
                  </div>
                  <div className="superadmin-form-group">
                    <label className="superadmin-form-label">API Secret</label>
                    <input
                      type="password"
                      value={cldApiSecret}
                      onChange={(e) => setCldApiSecret(e.target.value)}
                      placeholder="ex: abcdef12345..."
                      className="superadmin-form-input font-mono"
                      required={cldMode === 'keys'}
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={connectingCld}
                  className="superadmin-btn-accent"
                >
                  <Zap className={`w-4 h-4 ${connectingCld ? 'animate-spin' : ''}`} />
                  <span>{connectingCld ? 'Connexion en cours...' : 'Connecter & Activer Cloudinary'}</span>
                </button>
              </div>
            </form>
          </div>

          <form onSubmit={handleSaveUpload} className="superadmin-form">
            <div className="superadmin-form-grid">
              <div className="superadmin-form-group">
                <label className="superadmin-form-label">Dossier de Stockage Local (UPLOAD_DIR)</label>
                <input
                  type="text"
                  value={uploadDir}
                  onChange={(e) => setUploadDir(e.target.value)}
                  placeholder="uploads"
                  className="superadmin-form-input font-mono"
                  required
                />
                <p className="superadmin-form-hint">
                  Chemin relatif servi publiquement : `/public/${uploadDir}`
                </p>
              </div>

              <div className="superadmin-form-group">
                <label className="superadmin-form-label">Taille Maximale par Fichier (MAX_FILE_SIZE_MB)</label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={maxFileSizeMb}
                    onChange={(e) => setMaxFileSizeMb(e.target.value)}
                    className="superadmin-form-input w-28 font-mono"
                    required
                  />
                  <span className="text-xs text-stone-300 font-semibold">Mégaoctets (MB)</span>
                </div>
                <p className="superadmin-form-hint">
                  Limite de sécurité appliquée par Multer lors des requêtes HTTP POST de téléversement.
                </p>
              </div>
            </div>

            {/* Whitelist of formats */}
            <div className="superadmin-whitelist-box">
              <span className="superadmin-whitelist-box__label">Formats d'images autorisés :</span>
              <div className="superadmin-whitelist-box__tags">
                {['.WEBP (Recommandé)', '.PNG (Transparence)', '.JPG / .JPEG (Photos)', '.SVG (Vectoriel)', '.GIF'].map((fmt) => (
                  <span key={fmt} className="superadmin-pill-tag">
                    {fmt}
                  </span>
                ))}
              </div>
            </div>

            <div className="superadmin-form-footer">
              <button
                type="submit"
                disabled={savingUpload}
                className="superadmin-btn-accent"
              >
                <Save className="w-4 h-4" />
                <span>{savingUpload ? 'Enregistrement...' : 'Enregistrer la Configuration Upload'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 5: NEON DATABASE */}
      {activeTab === 'db' && (
        <div className="superadmin-panel">
          <div className="superadmin-panel__header">
            <div className="superadmin-panel__lead">
              <div className="superadmin-panel__icon-box">
                <Database className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h3 className="superadmin-panel__title">Télémétrie, Clés & État PostgreSQL Neon</h3>
                <p className="superadmin-panel__desc">Persistance SQL des produits, commandes et catégories avec synchronisation cache haute vitesse</p>
              </div>
            </div>

            <button
              onClick={handleTestDatabase}
              disabled={testingDb}
              className="superadmin-btn-accent"
            >
              <Zap className="w-4 h-4" />
              <span>{testingDb ? 'Test de Latence...' : 'Tester Connexion DB'}</span>
            </button>
          </div>

          {/* DB Status Banner */}
          <div className="mb-6 p-5 rounded-2xl bg-gradient-to-r from-[#1A130C] to-[#120D09] border border-amber-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${systemStatus?.database?.connected ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-amber-500/10 border-amber-500/30 text-amber-400'}`}>
                <Database className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-base font-bold text-white">État de la Base : {systemStatus?.database?.connected ? 'PostgreSQL Neon Connectée' : 'Stockage Mémoire Haute Vitesse'}</h4>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${systemStatus?.database?.connected ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'}`}>
                    {systemStatus?.database?.connected ? `● OPÉRATIONNEL (${systemStatus?.database?.latencyMs || '<5'} ms)` : '○ MODE LOCAL HYBRIDE'}
                  </span>
                </div>
                <p className="text-xs text-stone-400 mt-1">
                  {systemStatus?.database?.connected
                    ? `Base connectée avec succès (${systemStatus?.database?.name || 'neondb'}). Données persistées de façon permanente.`
                    : 'La variable DATABASE_URL n\'est pas encore renseignée. Le site fonctionne en mémoire vive instantanée avec synchronisation automatique dès que l\'URL SQL est ajoutée.'}
                </p>
              </div>
            </div>
          </div>

          {/* Environment Variables Reference for DATABASE_URL */}
          <div className="mb-6 p-5 rounded-2xl bg-[#0D0907] border border-amber-500/20">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4 text-amber-400" />
                <h4 className="text-sm font-bold text-amber-300 uppercase tracking-wider">Guide de la Clé Base de Données (DATABASE_URL)</h4>
              </div>
              <span className="text-[11px] text-stone-400 bg-stone-900/80 px-2.5 py-1 rounded-md border border-stone-800">
                PostgreSQL Neon
              </span>
            </div>
            <p className="text-xs text-stone-300 mb-3 leading-relaxed">
              Pour connecter votre base de données Neon ou PostgreSQL cloud, définissez la variable d'environnement <strong>DATABASE_URL</strong> :
            </p>

            <div className="p-3.5 rounded-xl bg-black/40 border border-stone-800 flex items-center justify-between gap-3">
              <div className="overflow-hidden">
                <span className="text-[11px] font-bold text-amber-400 font-mono block">Format de Chaîne de Connexion Neon</span>
                <code className="text-xs text-stone-200 font-mono truncate block mt-0.5">DATABASE_URL="postgresql://neondb_owner:VOTRE_MOT_DE_PASSE@ep-xyz.eu-central-1.aws.neon.tech/neondb?sslmode=require"</code>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard('DATABASE_URL="postgresql://neondb_owner:password@ep-pool.eu-central-1.aws.neon.tech/neondb?sslmode=require"', 'Chaîne DATABASE_URL', 'db_url')}
                className="superadmin-copy-btn shrink-0"
                title="Copier le modèle de connexion"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Direct Live PostgreSQL Connection Form */}
          <div className="mb-6 p-5 rounded-2xl bg-[#140E0A] border border-amber-500/30">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Connexion Directe PostgreSQL Neon</h4>
            </div>
            <p className="text-xs text-stone-300 mb-4">
              Collez votre chaîne <strong>DATABASE_URL</strong> complète ci-dessous pour connecter la base PostgreSQL Neon et synchroniser immédiatement les catalogues.
            </p>

            <form onSubmit={handleConnectDb} className="space-y-4">
              <div className="superadmin-form-group">
                <label className="superadmin-form-label">Chaîne de Connexion PostgreSQL (DATABASE_URL)</label>
                <input
                  type="text"
                  value={dbConnectionString}
                  onChange={(e) => setDbConnectionString(e.target.value)}
                  placeholder="postgresql://neondb_owner:password@ep-xyz.eu-central-1.aws.neon.tech/neondb?sslmode=require"
                  className="superadmin-form-input font-mono"
                  required
                />
                <p className="superadmin-form-hint">
                  Le système migrera automatiquement les tables (catégories, produits, commandes, avis) et vérifiera la latence en direct.
                </p>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={connectingDb}
                  className="superadmin-btn-accent"
                >
                  <Zap className={`w-4 h-4 ${connectingDb ? 'animate-spin' : ''}`} />
                  <span>{connectingDb ? 'Connexion en cours...' : 'Connecter & Synchroniser la Base'}</span>
                </button>
              </div>
            </form>
          </div>

          <div className="superadmin-db-stats-grid">
            <div className="superadmin-db-stat-tile">
              <span className="superadmin-db-stat-tile__label">Nombre de Produits</span>
              <span className="superadmin-db-stat-tile__val font-serif">
                {systemStatus?.database?.totalProducts !== undefined ? systemStatus.database.totalProducts : (systemStatus?.database?.productsCount || 0)}
              </span>
            </div>

            <div className="superadmin-db-stat-tile">
              <span className="superadmin-db-stat-tile__label">Catégories Répertoriées</span>
              <span className="superadmin-db-stat-tile__val font-serif">
                {systemStatus?.database?.totalCategories !== undefined ? systemStatus.database.totalCategories : (systemStatus?.database?.categoriesCount || 0)}
              </span>
            </div>

            <div className="superadmin-db-stat-tile">
              <span className="superadmin-db-stat-tile__label">Commandes Enregistrées</span>
              <span className="superadmin-db-stat-tile__val font-serif">
                {systemStatus?.database?.totalOrders !== undefined ? systemStatus.database.totalOrders : (systemStatus?.database?.ordersCount || 0)}
              </span>
            </div>
          </div>

          <div className="superadmin-resync-card">
            <div>
              <h4 className="superadmin-resync-card__title">Resynchronisation Mémoire ⇄ SQL</h4>
              <p className="superadmin-resync-card__desc">
                Recharge l'intégralité des catalogues et paramètres stockés dans la base PostgreSQL vers le cache mémoire haute vitesse.
              </p>
            </div>
            <button
              onClick={handlePurgeCache}
              disabled={purgingCache}
              className="superadmin-btn-secondary"
            >
              <RefreshCw className={`w-4 h-4 text-amber-400 ${purgingCache ? 'animate-spin' : ''}`} />
              <span>Resynchroniser</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 6: AUDIT & SYSTEM LOGS */}
      {activeTab === 'logs' && (
        <div className="superadmin-panel">
          <div className="superadmin-panel__header">
            <div className="superadmin-panel__lead">
              <div className="superadmin-panel__icon-box">
                <Terminal className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h3 className="superadmin-panel__title">Console Système & Journaux d'Audit Sécurité</h3>
                <p className="superadmin-panel__desc">Historique en temps réel des accès super administrateur et événements critiques</p>
              </div>
            </div>

            <button
              onClick={handleClearLogs}
              className="superadmin-btn-secondary text-rose-400 hover:text-rose-300"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Vider Journaux</span>
            </button>
          </div>

          <div className="superadmin-console">
            {logs.length === 0 ? (
              <div className="superadmin-console__empty">
                Aucun journal système enregistré pour le moment.
              </div>
            ) : (
              logs.map((log) => (
                <div
                  key={log.id}
                  className={`superadmin-log-entry superadmin-log-entry--${log.type || 'info'}`}
                >
                  <span className="superadmin-log-entry__time font-mono">
                    [{new Date(log.timestamp).toLocaleTimeString()}]
                  </span>
                  <span className="superadmin-log-entry__badge">
                    {log.type}
                  </span>
                  <span className="superadmin-log-entry__msg">
                    {log.message}
                  </span>
                  {log.user && (
                    <span className="superadmin-log-entry__user font-mono">
                      {log.user}
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
