import React, { useState, useEffect } from 'react';
import { api, formatPrice } from '../../utils/api';
import { 
  Users, Search, MessageCircle, ShoppingBag, DollarSign, Calendar, 
  MapPin, Phone, Mail, ArrowUpRight, RefreshCw, AlertCircle, ChevronRight, X
} from 'lucide-react';

export default function AdminCustomers() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await api.admin.getOrders();
      setOrders(res.data?.orders || []);
    } catch (err) {
      console.error('Erreur chargement clients:', err);
    } finally {
      setLoading(false);
    }
  };

  // Aggregate orders by customer phone / email
  const customersMap = {};
  orders.forEach(order => {
    const key = order.customer_phone || order.customer_email || `client-${order.id}`;
    if (!customersMap[key]) {
      customersMap[key] = {
        key,
        name: `${order.customer_first_name || ''} ${order.customer_last_name || ''}`.trim() || 'Client Bushra',
        phone: order.customer_phone || '',
        email: order.customer_email || '',
        address: order.customer_address || '',
        city: order.customer_city || 'Dakar',
        ordersCount: 0,
        totalSpent: 0,
        lastOrderDate: order.created_at,
        lastOrderStatus: order.status,
        orders: [],
      };
    }
    customersMap[key].ordersCount += 1;
    customersMap[key].totalSpent += Number(order.total_amount) || 0;
    customersMap[key].orders.push(order);
    if (new Date(order.created_at) > new Date(customersMap[key].lastOrderDate)) {
      customersMap[key].lastOrderDate = order.created_at;
      customersMap[key].lastOrderStatus = order.status;
    }
  });

  const customersList = Object.values(customersMap);

  const filteredCustomers = customersList.filter(c => {
    const q = searchTerm.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q) ||
      c.address.toLowerCase().includes(q)
    );
  });

  const totalClients = customersList.length;
  const totalRevenue = customersList.reduce((acc, c) => acc + c.totalSpent, 0);
  const avgBasket = totalClients > 0 ? Math.round(totalRevenue / totalClients) : 0;

  const openWhatsApp = (phone, name) => {
    const cleaned = phone.replace(/[^0-9]/g, '');
    const num = cleaned.startsWith('221') ? cleaned : cleaned.length === 9 ? `221${cleaned}` : cleaned;
    const msg = encodeURIComponent(`Bonjour ${name}, nous vous contactons depuis la Maison Bushra Machallah concernant votre commande. Comment pouvons-nous vous assister ?`);
    window.open(`https://wa.me/${num}?text=${msg}`, '_blank');
  };

  return (
    <div className="admin-page">
      <div className="admin-page__top-banner">
        <div>
          <div className="admin-page__tag">
            <Users size={13} className="text-amber" />
            <span>Répertoire & Fidélité</span>
          </div>
          <h1 className="admin-page__title">Clients & Contacts</h1>
          <p className="admin-section__subtitle" style={{ marginTop: '0.4rem', fontSize: '0.88rem' }}>
            Historique des acheteurs, fidélisation et prise de contact WhatsApp en un clic
          </p>
        </div>
      </div>

      {/* Stats Summary Cards */}
      <div className="admin-customers-stats">
        <div className="admin-stat-card">
          <div className="admin-stat-card__top">
            <span className="admin-stat-card__label">Total Clients Répertoriés</span>
            <div className="admin-stat-card__icon"><Users size={18} /></div>
          </div>
          <div className="admin-stat-card__value">{totalClients}</div>
          <div className="admin-stat-card__change">Comptabilisés via commandes</div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-card__top">
            <span className="admin-stat-card__label">Volume d'Achat Cumulé</span>
            <div className="admin-stat-card__icon"><DollarSign size={18} /></div>
          </div>
          <div className="admin-stat-card__value">{formatPrice(totalRevenue)}</div>
          <div className="admin-stat-card__change">Chiffre d'affaires clients</div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-card__top">
            <span className="admin-stat-card__label">Valeur Moyenne / Client</span>
            <div className="admin-stat-card__icon"><ShoppingBag size={18} /></div>
          </div>
          <div className="admin-stat-card__value">{formatPrice(avgBasket)}</div>
          <div className="admin-stat-card__change">Panier moyen par client</div>
        </div>
      </div>

      {/* Search Input */}
      <div className="admin-customer-search">
        <Search size={18} className="text-amber" />
        <input
          type="text"
          placeholder="Rechercher par nom, numéro de téléphone, ville ou quartier..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
        {searchTerm && (
          <button onClick={() => setSearchTerm('')} style={{ background: 'none', border: 'none', color: '#8C7868', cursor: 'pointer' }}>
            <X size={16} />
          </button>
        )}
      </div>

      {/* Customers Table */}
      {loading ? (
        <div className="admin-loading">
          <RefreshCw size={22} className="spin-anim text-amber" />
          <span>Chargement du répertoire clients...</span>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Client</th>
                <th>Téléphone / WhatsApp</th>
                <th>Adresse / Ville</th>
                <th>Commandes</th>
                <th>Total Dépensé</th>
                <th>Dernière Commande</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map(cust => (
                <tr key={cust.key}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #E8B86D 0%, #C9974C 100%)',
                        color: '#120E0A',
                        fontWeight: '700',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.85rem'
                      }}>
                        {cust.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <strong>{cust.name}</strong>
                        {cust.email && <div style={{ fontSize: '0.75rem', color: '#8C7868' }}>{cust.email}</div>}
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ color: '#FAF5EE' }}>{cust.phone || '—'}</span>
                      {cust.phone && (
                        <button
                          className="admin-whatsapp-btn"
                          onClick={() => openWhatsApp(cust.phone, cust.name)}
                          title="Ouvrir WhatsApp"
                        >
                          <MessageCircle size={13} />
                          <span>WhatsApp</span>
                        </button>
                      )}
                    </div>
                  </td>
                  <td style={{ color: '#FAF5EE', fontSize: '0.85rem' }}>
                    <div>{cust.address || cust.city}</div>
                    {cust.address && <div style={{ fontSize: '0.75rem', color: '#8C7868' }}>{cust.city}</div>}
                  </td>
                  <td>
                    <span className="admin-stock in" style={{ background: 'rgba(232, 184, 109, 0.12)', color: '#E8B86D', borderColor: 'rgba(232, 184, 109, 0.3)' }}>
                      {cust.ordersCount} {cust.ordersCount === 1 ? 'cmde' : 'cmdes'}
                    </span>
                  </td>
                  <td><strong>{formatPrice(cust.totalSpent)}</strong></td>
                  <td style={{ color: '#8C7868', fontSize: '0.8rem' }}>
                    {cust.lastOrderDate ? new Date(cust.lastOrderDate).toLocaleDateString('fr-FR') : '—'}
                  </td>
                  <td>
                    <button
                      className="admin-action-btn"
                      onClick={() => setSelectedCustomer(cust)}
                      title="Voir les détails"
                    >
                      Détails
                    </button>
                  </td>
                </tr>
              ))}

              {filteredCustomers.length === 0 && (
                <tr>
                  <td colSpan={7} className="admin-table__empty">
                    <AlertCircle size={20} className="text-amber" />
                    <span>Aucun client trouvé avec ces critères</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Customer Orders History Modal */}
      {selectedCustomer && (
        <div className="admin-modal-overlay">
          <div className="admin-modal admin-modal--wide">
            <div className="admin-modal__header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #E8B86D 0%, #C9974C 100%)',
                  color: '#120E0A',
                  fontWeight: '700',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1rem'
                }}>
                  {selectedCustomer.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="heading" style={{ margin: 0, color: '#FFF' }}>{selectedCustomer.name}</h3>
                  <div style={{ fontSize: '0.8rem', color: '#8C7868' }}>
                    {selectedCustomer.phone} {selectedCustomer.email ? `· ${selectedCustomer.email}` : ''}
                  </div>
                </div>
              </div>
              <button onClick={() => setSelectedCustomer(null)} className="admin-modal__close">×</button>
            </div>

            <div style={{ padding: '1.2rem 1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
                <div style={{ fontSize: '0.9rem', color: '#FAF5EE' }}>
                  <strong>{selectedCustomer.ordersCount}</strong> commande(s) passée(s) — Total : <strong>{formatPrice(selectedCustomer.totalSpent)}</strong>
                </div>
                {selectedCustomer.phone && (
                  <button
                    className="admin-whatsapp-btn"
                    onClick={() => openWhatsApp(selectedCustomer.phone, selectedCustomer.name)}
                    style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                  >
                    <MessageCircle size={16} />
                    <span>Contacter sur WhatsApp</span>
                  </button>
                )}
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>N° Commande</th>
                      <th>Montant</th>
                      <th>Statut</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedCustomer.orders.map(o => (
                      <tr key={o.id}>
                        <td><strong>#{o.order_number}</strong></td>
                        <td>{formatPrice(o.total_amount)}</td>
                        <td><span className="admin-stock in">{o.status}</span></td>
                        <td style={{ color: '#8C7868' }}>{new Date(o.created_at).toLocaleString('fr-FR')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="admin-modal__actions" style={{ padding: '1rem 1.5rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <button className="btn btn--outline" onClick={() => setSelectedCustomer(null)}>
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
