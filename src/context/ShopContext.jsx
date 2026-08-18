import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../utils/api';

const defaultShopInfo = {
  name: 'Bushra Machallah',
  tagline: 'Senteurs & Encens d’exception du Sénégal',
  description: 'Boutique spécialisée dans la création de Thiouraye artisanal, encensoirs d’art et parfums traditionnels sénégalais.',
  logo_url: '/logo.png',
  banner_text: 'Livraison offerte à Dakar dès 25 000 FCFA ✦ Senteurs artisanales 100% authentiques',
  banner_active: true,
  phone: '+221 77 123 45 67',
  whatsapp: '+221771234567',
  email: 'contact@bushra.sn',
  address: 'Almadies & Sacré-Cœur, Dakar, Sénégal',
  currency: 'FCFA',
  free_shipping_threshold: 25000,
  shipping_fee: 1500,
  shipping_fee_banlieue: 2500,
  shipping_fee_regions: 4000,
  socials: {
    instagram: 'https://instagram.com/bushra_machallah',
    facebook: 'https://facebook.com/bushramachallah',
    tiktok: 'https://tiktok.com/@bushramachallah',
  },
  maintenance: {
    enabled: false,
    title: 'Maison Bushra Machallah en maintenance',
    message: 'Notre boutique artisanale affine actuellement ses collections pour vous offrir une expérience d\'exception. Nos portes rouvriront très bientôt.',
    estimated_reopening: 'Aujourd\'hui à 18h00 GMT',
    allow_admin_bypass: true,
    contact_whatsapp: '+221771234567',
    emergency_orders_allowed: true,
  },
};

const ShopContext = createContext({
  shopInfo: defaultShopInfo,
  maintenance: defaultShopInfo.maintenance,
  reloadShopInfo: () => {},
  reloadMaintenance: () => {},
  loading: false,
});

export function ShopProvider({ children }) {
  const [shopInfo, setShopInfo] = useState(defaultShopInfo);
  const [maintenance, setMaintenance] = useState(defaultShopInfo.maintenance);
  const [loading, setLoading] = useState(false);

  const fetchInfo = async () => {
    try {
      setLoading(true);
      const res = await api.getShopInfo();
      if (res && res.data) {
        setShopInfo((prev) => ({ ...prev, ...res.data }));
        if (res.data.maintenance) {
          setMaintenance(res.data.maintenance);
        }
      }
    } catch (err) {
      console.warn('Could not load shop info, using defaults', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMaintenance = async () => {
    try {
      const res = await api.getMaintenanceStatus();
      if (res && res.data) {
        setMaintenance(res.data);
      }
    } catch (err) {
      console.warn('Could not fetch maintenance status', err);
    }
  };

  useEffect(() => {
    fetchInfo();
  }, []);

  return (
    <ShopContext.Provider
      value={{
        shopInfo,
        maintenance,
        setMaintenance,
        reloadShopInfo: fetchInfo,
        reloadMaintenance: fetchMaintenance,
        loading,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  return useContext(ShopContext);
}
