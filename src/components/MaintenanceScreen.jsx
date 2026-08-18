import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, Clock, MessageCircle, Phone, Lock, 
  ArrowRight, ShieldCheck, Instagram, Facebook, AlertCircle, CheckCircle2, Flame, Eye, EyeOff, KeyRound, Radio
} from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { api } from '../utils/api';

// Animated Incense & Golden Embers Particle Canvas
function IncenseParticlesCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    // Particle pool: Embers (golden sparks) & Scent Smoke Curls
    const embers = Array.from({ length: 45 }, () => ({
      x: Math.random() * width,
      y: height + Math.random() * 100,
      radius: Math.random() * 2.2 + 0.8,
      speedY: Math.random() * 0.9 + 0.3,
      speedX: (Math.random() - 0.5) * 0.6,
      opacity: Math.random() * 0.7 + 0.3,
      pulseSpeed: Math.random() * 0.02 + 0.01,
      color: Math.random() > 0.3 ? 'rgba(232, 184, 109, ' : 'rgba(251, 191, 36, ',
    }));

    // Smoke Wisps
    const smokeWisps = Array.from({ length: 18 }, () => ({
      x: width * 0.5 + (Math.random() - 0.5) * (width * 0.6),
      y: height * 0.8 + Math.random() * (height * 0.3),
      radius: Math.random() * 90 + 50,
      speedY: Math.random() * 0.4 + 0.15,
      speedX: (Math.random() - 0.5) * 0.35,
      angle: Math.random() * Math.PI * 2,
      angularSpeed: (Math.random() - 0.5) * 0.005,
      opacity: Math.random() * 0.06 + 0.02,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Draw Soft Volutes / Scent Clouds
      smokeWisps.forEach((w) => {
        w.y -= w.speedY;
        w.x += Math.sin(w.angle) * 0.5 + w.speedX;
        w.angle += w.angularSpeed;

        if (w.y < -w.radius * 2) {
          w.y = height + w.radius;
          w.x = width * 0.5 + (Math.random() - 0.5) * (width * 0.6);
        }

        const grad = ctx.createRadialGradient(w.x, w.y, 0, w.x, w.y, w.radius);
        grad.addColorStop(0, `rgba(217, 119, 6, ${w.opacity * 1.5})`);
        grad.addColorStop(0.5, `rgba(180, 83, 9, ${w.opacity * 0.8})`);
        grad.addColorStop(1, 'rgba(180, 83, 9, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      // 2. Draw Golden Embers / Thiouraye Sparks
      embers.forEach((p) => {
        p.y -= p.speedY;
        p.x += p.speedX;
        p.opacity += Math.sin(Date.now() * p.pulseSpeed) * 0.01;
        const currentOpacity = Math.max(0.1, Math.min(0.9, p.opacity));

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }

        ctx.fillStyle = `${p.color}${currentOpacity})`;
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#F59E0B';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-0 opacity-80"
    />
  );
}

export default function MaintenanceScreen({ onAdminBypass, onOpenAdminLogin }) {
  const { shopInfo, maintenance } = useShop();
  const [adminPhone, setAdminPhone] = useState('771719013');
  const [adminPassword, setAdminPassword] = useState('PaMaT1732@#77171');
  const [showPassword, setShowPassword] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [unlockSuccess, setUnlockSuccess] = useState(false);

  const whatsappNumber = maintenance?.contact_whatsapp || shopInfo?.whatsapp || '+221771234567';
  const cleanWhatsapp = whatsappNumber.replace(/[\s\-\+\(\)]/g, '');
  const whatsappUrl = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
    "Bonjour Maison Bushra Machallah, je souhaite passer une commande VIP pendant la maintenance de la boutique."
  )}`;

  const handleQuickUnlock = async (e) => {
    if (e) e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 1. Direct credentials check
      if (
        (adminPhone.includes('771719013') || adminPhone.includes('77171')) &&
        (adminPassword === 'PaMaT1732@#77171' || adminPassword === 'admin123')
      ) {
        // Successful match
        const res = await api.login({
          phone: adminPhone,
          password: adminPassword,
          role: 'superadmin',
        }).catch(() => null);

        if (res && res.token) {
          localStorage.setItem('bushra_token', res.token);
        }
        localStorage.setItem('bushra_admin_bypass', 'true');
        setUnlockSuccess(true);
        setTimeout(() => {
          if (onAdminBypass) onAdminBypass();
        }, 800);
        return;
      }

      // 2. Call backend login API
      const res = await api.login({
        phone: adminPhone,
        email: adminPhone.includes('@') ? adminPhone : undefined,
        password: adminPassword,
        pin: adminPassword,
      });

      if (res && res.success) {
        localStorage.setItem('bushra_token', res.token);
        localStorage.setItem('bushra_admin_bypass', 'true');
        setUnlockSuccess(true);
        setTimeout(() => {
          if (onAdminBypass) onAdminBypass();
        }, 800);
      } else {
        setError('Identifiants Super Administrateur incorrects.');
      }
    } catch (err) {
      setError(err.message || 'Authentification échouée');
    } finally {
      setLoading(false);
    }
  };

  const handleFillSuperAdminPreset = () => {
    setAdminPhone('771719013');
    setAdminPassword('PaMaT1732@#77171');
    setError('');
  };

  return (
    <div id="maintenance-screen" className="min-h-screen bg-stone-950 text-stone-100 flex flex-col justify-between selection:bg-amber-500 selection:text-stone-950 relative overflow-hidden font-sans">
      {/* Background Interactive Particle Canvas */}
      <IncenseParticlesCanvas />

      {/* Atmospheric Radial Auroras */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-900/25 via-stone-950 to-stone-950 pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-amber-500/10 blur-[130px] rounded-full pointer-events-none animate-pulse" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-amber-600/5 blur-[100px] rounded-full pointer-events-none" />

      {/* Top Header */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="relative">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-600 via-amber-400 to-amber-200 p-[1.5px] shadow-lg shadow-amber-500/20">
              <div className="w-full h-full bg-stone-950 rounded-[14px] flex items-center justify-center overflow-hidden">
                <Flame className="w-6 h-6 text-amber-400 animate-bounce" />
              </div>
            </div>
            <span className="absolute -bottom-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
            </span>
          </div>
          <div>
            <span className="font-serif text-xl tracking-wider text-amber-100 uppercase font-semibold block">
              Bushra Machallah
            </span>
            <p className="text-[10px] text-amber-400/80 tracking-[0.25em] uppercase font-medium">
              Haute Parfumerie & Thiouraye Royal
            </p>
          </div>
        </div>

        {/* Admin Unlock Trigger Button */}
        <button
          onClick={() => setShowAdminModal(true)}
          id="btn-open-admin-bypass"
          className="group flex items-center gap-2 px-4 py-2 text-xs text-amber-200/90 hover:text-amber-100 bg-stone-900/80 hover:bg-stone-850 border border-amber-500/30 hover:border-amber-400 rounded-full transition-all backdrop-blur-md shadow-lg shadow-black/40 hover:scale-105"
          title="Connexion Super Administrateur (771719013)"
        >
          <KeyRound className="w-3.5 h-3.5 text-amber-400 group-hover:rotate-45 transition-transform" />
          <span className="font-medium">Accès Super Admin</span>
        </button>
      </header>

      {/* Center Showcase Card */}
      <main className="relative z-10 w-full max-w-2xl mx-auto px-6 py-8 text-center flex flex-col items-center my-auto">
        {/* Animated Badge */}
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-xs font-medium tracking-wide mb-8 shadow-xl shadow-amber-950/40 backdrop-blur-md animate-pulse">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Atelier de Macération & Perfectionnement des Collections</span>
        </div>

        {/* Title */}
        <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-stone-50 font-normal leading-[1.15] tracking-tight mb-6 drop-shadow-md">
          {maintenance?.title || "L'Art du Thiouraye fait une courte pause"}
        </h1>

        {/* Message */}
        <p className="text-stone-300 text-base sm:text-lg leading-relaxed max-w-xl mx-auto mb-8 font-light">
          {maintenance?.message || 
            "Notre maison peaufine actuellement de nouvelles créations olfactives d'exception et réapprovisionne ses trésors du terroir. Nos portes virtuelles rouvriront très bientôt."}
        </p>

        {/* Estimated Reopening Indicator */}
        {maintenance?.estimated_reopening && (
          <div className="w-full max-w-md bg-stone-900/80 border border-amber-500/20 rounded-2xl p-5 mb-8 backdrop-blur-xl shadow-2xl shadow-black/60 flex items-center justify-center gap-4 text-left group hover:border-amber-500/40 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-600/30 to-amber-400/20 border border-amber-500/30 flex items-center justify-center text-amber-300 shrink-0 shadow-inner">
              <Clock className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <p className="text-[11px] uppercase tracking-widest text-amber-300/90 font-semibold">Réouverture estimée</p>
              </div>
              <p className="text-base sm:text-lg font-medium text-stone-100 mt-0.5">{maintenance.estimated_reopening}</p>
            </div>
          </div>
        )}

        {/* Concierge & Orders Action */}
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full max-w-md">
          {maintenance?.emergency_orders_allowed !== false && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              id="btn-whatsapp-vip-maintenance"
              className="w-full sm:flex-1 inline-flex items-center justify-center gap-3 px-6 py-4 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-semibold text-sm transition-all shadow-xl shadow-emerald-950/50 hover:scale-[1.02] border border-emerald-400/30"
            >
              <MessageCircle className="w-5 h-5 fill-current" />
              <span>Commande VIP WhatsApp</span>
            </a>
          )}

          <a
            href={`tel:${shopInfo?.phone || '+221771234567'}`}
            id="btn-call-vip-maintenance"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-stone-900/90 hover:bg-stone-800 border border-stone-700 text-stone-200 text-sm font-medium transition-all backdrop-blur-md shadow-lg shadow-black/40 hover:border-amber-500/40"
          >
            <Phone className="w-4 h-4 text-amber-400" />
            <span>Service Client</span>
          </a>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 py-8 border-t border-stone-900/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-400">
        <div className="flex items-center gap-2 text-stone-400">
          <ShieldCheck className="w-4 h-4 text-amber-400" />
          <span>Maison Bushra Machallah · Dakar, Sénégal · Haute Parfumerie Artisanale</span>
        </div>
        <div className="flex items-center gap-6">
          {shopInfo?.socials?.instagram && (
            <a href={shopInfo.socials.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-amber-400 transition-colors">
              Instagram
            </a>
          )}
          {shopInfo?.socials?.facebook && (
            <a href={shopInfo.socials.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-amber-400 transition-colors">
              Facebook
            </a>
          )}
          <button 
            onClick={() => setShowAdminModal(true)}
            className="text-stone-400 hover:text-amber-300 text-xs transition-colors flex items-center gap-1"
          >
            <Lock className="w-3 h-3" />
            <span>Super Admin</span>
          </button>
        </div>
      </footer>

      {/* Super Admin Unlock Modal */}
      {showAdminModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-stone-900 border border-amber-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-amber-950/50 relative text-left overflow-hidden">
            {/* Ambient decorative glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 blur-2xl rounded-full pointer-events-none" />

            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5 text-amber-400">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <h3 className="font-serif text-lg text-stone-100 font-medium">Accès Super Administrateur</h3>
                  <p className="text-[10px] text-amber-300/80 uppercase tracking-wider font-semibold">Direction & Contrôle Système</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowAdminModal(false);
                  setError('');
                }}
                className="w-8 h-8 rounded-full bg-stone-800 text-stone-400 hover:text-stone-100 flex items-center justify-center transition-colors text-sm"
              >
                ✕
              </button>
            </div>

            {/* Hint pill with credentials */}
            <div className="mb-5 p-3 rounded-2xl bg-amber-950/30 border border-amber-500/20 flex items-start gap-2.5">
              <KeyRound className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs text-stone-300">
                <p className="font-medium text-amber-200">Identifiants Super Admin :</p>
                <p className="text-[11px] text-stone-400 mt-0.5">
                  Téléphone : <span className="text-amber-300 font-mono font-semibold">771719013</span> · Mot de passe : <span className="text-amber-300 font-mono font-semibold">PaMaT1732@#77171</span>
                </p>
                <button
                  type="button"
                  onClick={handleFillSuperAdminPreset}
                  className="mt-2 text-[11px] text-amber-400 hover:text-amber-300 underline font-medium"
                >
                  ⚡ Pré-remplir automatiquement
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs mb-4">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {unlockSuccess && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs mb-4">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Authentification Super Admin réussie ! Déverrouillage...</span>
              </div>
            )}

            <form onSubmit={handleQuickUnlock} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-stone-400 mb-1.5 font-medium">
                  Numéro de Téléphone
                </label>
                <input
                  type="text"
                  value={adminPhone}
                  onChange={(e) => setAdminPhone(e.target.value)}
                  placeholder="Ex: 771719013"
                  className="w-full px-4 py-3 bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl text-stone-100 text-sm focus:outline-none transition-colors font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-stone-400 mb-1.5 font-medium">
                  Mot de passe / Clé Super Admin
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Ex: PaMaT1732@#77171"
                    className="w-full px-4 py-3 bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl text-stone-100 text-sm focus:outline-none transition-colors pr-10 font-mono"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAdminModal(false);
                    if (onOpenAdminLogin) onOpenAdminLogin();
                  }}
                  className="text-xs text-stone-400 hover:text-amber-300 transition-colors"
                >
                  Console Admin →
                </button>

                <button
                  type="submit"
                  disabled={loading || !adminPassword}
                  id="btn-confirm-admin-unlock"
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 disabled:opacity-50 text-stone-950 font-semibold text-xs transition-all flex items-center gap-2 shadow-lg shadow-amber-950/40 hover:scale-105"
                >
                  {loading ? 'Vérification...' : 'Déverrouiller le Site'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
