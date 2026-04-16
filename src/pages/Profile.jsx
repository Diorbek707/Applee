import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useStore } from '../store';
import { translations } from '../i18n/translations';
import Footer from '../components/Footer';
import { Package, ChevronDown, ChevronUp, ShoppingBag, User, LogOut, Check, Clock, X } from 'lucide-react';

function StatusBadge({ status, t }) {
  const map = {
    done:      { label: t.delivered, color: '#34c759', bg: 'rgba(52,199,89,0.12)', icon: <Check size={11}/> },
    pending:   { label: t.pending,   color: '#ff9500', bg: 'rgba(255,149,0,0.12)',  icon: <Clock size={11}/> },
    cancelled: { label: t.cancelled, color: '#ff3b30', bg: 'rgba(255,59,48,0.12)', icon: <X size={11}/> },
  };
  const s = map[status] || map.pending;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '3px 10px', borderRadius: 980, fontSize: 12, fontWeight: 600,
      color: s.color, background: s.bg,
    }}>
      {s.icon}{s.label}
    </span>
  );
}

function OrderCard({ order, t }) {
  const [open, setOpen] = useState(false);
  const date = new Date(order.createdAt);
  const dateStr = date.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  const timeStr = date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });

  return (
    <div style={{
      background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16,
      overflow: 'hidden', transition: 'box-shadow 0.3s',
      boxShadow: open ? '0 8px 32px rgba(0,0,0,0.12)' : 'var(--card-shadow)',
      animation: 'orderIn 0.4s ease both',
    }}>
      {/* Header row */}
      <button onClick={() => setOpen(o => !o)} style={{
        width: '100%', padding: '16px 20px', background: 'none', border: 'none',
        display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer', textAlign: 'left',
      }}>
        <div style={{
          width: 44, height: 44, borderRadius: 12, background: 'var(--bg2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <Package size={20} color="var(--accent)" />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 3 }}>
            <span style={{ fontWeight: 700, fontSize: 15 }}>
              {t.order_num} #{String(order.id).slice(-6)}
            </span>
            <StatusBadge status={order.status} t={t} />
          </div>
          <div style={{ fontSize: 13, color: 'var(--text2)' }}>
            {dateStr} · {timeStr} · {order.items?.length || 0} {t.items}
          </div>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontWeight: 800, fontSize: 18, color: 'var(--accent)' }}>${order.total}</div>
          {open ? <ChevronUp size={16} color="var(--text3)" /> : <ChevronDown size={16} color="var(--text3)" />}
        </div>
      </button>

      {/* Expanded details */}
      <div style={{
        maxHeight: open ? 600 : 0, overflow: 'hidden',
        transition: 'max-height 0.4s cubic-bezier(0.4,0,0.2,1)',
      }}>
        <div style={{ padding: '0 20px 20px', borderTop: '1px solid var(--border)' }}>
          {/* Items list */}
          <div style={{ marginTop: 16, marginBottom: 12 }}>
            {order.items?.map((item, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0',
                borderBottom: i < (order.items.length - 1) ? '1px solid var(--border)' : 'none',
              }}>
                {item.image && (
                  <img src={item.image} alt={item.name} style={{
                    width: 48, height: 48, objectFit: 'contain', borderRadius: 8,
                    background: 'var(--bg2)', flexShrink: 0,
                  }} onError={e => e.target.style.display='none'} />
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 2 }}>{item.name}</div>
                  <div style={{ fontSize: 13, color: 'var(--text2)' }}>× {item.qty}</div>
                </div>
                <div style={{ fontWeight: 700, color: 'var(--accent)', fontSize: 15 }}>
                  ${(item.price * item.qty).toLocaleString()}
                </div>
              </div>
            ))}
          </div>

          {/* Delivery info */}
          {order.customer && (
            <div style={{
              background: 'var(--bg2)', borderRadius: 12, padding: '12px 14px',
              fontSize: 13, color: 'var(--text2)', display: 'flex', flexDirection: 'column', gap: 4,
            }}>
              <div><b style={{ color: 'var(--text)' }}>📍</b> {order.customer.address}</div>
              <div><b style={{ color: 'var(--text)' }}>📱</b> {order.customer.phone}</div>
            </div>
          )}

          {/* Total */}
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)',
          }}>
            <span style={{ fontWeight: 600, fontSize: 15 }}>{t.total}:</span>
            <span style={{ fontWeight: 800, fontSize: 20, color: 'var(--accent)' }}>${order.total}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Profile() {
  const { user, updateUser, logout, orders, lang } = useStore();
  const navigate = useNavigate();
  const t = translations[lang];
  const tp = t.profile;

  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '' });
  const [saved, setSaved] = useState(false);
  const [tab, setTab] = useState('orders');

  if (!user) { navigate('/'); return null; }

  const myOrders = orders.filter(o => o.userId === user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const save = () => {
    updateUser(user.id, form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="page-wrapper">
      <style>{`
        @keyframes orderIn {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .profile-tab-btn {
          flex: 1; padding: 10px 16px; border: none; border-radius: 10px;
          font-size: 14px; font-weight: 600; cursor: pointer; transition: all 0.2s;
          background: transparent; color: var(--text3);
          display: flex; align-items: center; justify-content: center; gap: 6px;
        }
        .profile-tab-btn.active {
          background: var(--card); color: var(--text);
          box-shadow: 0 2px 12px rgba(0,0,0,0.1);
        }
      `}</style>
      <div style={{ maxWidth: 720, margin: '0 auto', padding: '60px 24px 80px' }}>

        {/* Avatar header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 40 }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg,var(--accent),#9b59b6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <User size={28} color="#fff" />
          </div>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 2 }}>{user.name}</h1>
            <p style={{ color: 'var(--text2)', fontSize: 15 }}>{user.email}</p>
          </div>
        </div>

        {/* Tab switcher */}
        <div style={{
          display: 'flex', background: 'var(--bg2)', borderRadius: 14, padding: 4, marginBottom: 28,
        }}>
          <button className={`profile-tab-btn ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')}>
            <ShoppingBag size={16} /> {tp.my_orders}
            {myOrders.length > 0 && (
              <span style={{
                background: 'var(--accent)', color: '#fff', borderRadius: 980,
                fontSize: 11, fontWeight: 700, padding: '1px 7px', minWidth: 20, textAlign: 'center',
              }}>{myOrders.length}</span>
            )}
          </button>
          <button className={`profile-tab-btn ${tab === 'data' ? 'active' : ''}`} onClick={() => setTab('data')}>
            <User size={16} /> {tp.data}
          </button>
        </div>

        {/* ORDERS TAB */}
        {tab === 'orders' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {myOrders.length === 0 ? (
              <div style={{
                textAlign: 'center', padding: '60px 24px',
                background: 'var(--card)', borderRadius: 20, border: '1px solid var(--border)',
              }}>
                <div style={{ fontSize: 56, marginBottom: 16 }}>🛍️</div>
                <p style={{ color: 'var(--text2)', fontSize: 17, marginBottom: 24 }}>{tp.no_orders}</p>
                <Link to="/store">
                  <button className="btn-primary" style={{ maxWidth: 200 }}>{tp.go_shop}</button>
                </Link>
              </div>
            ) : (
              myOrders.map((order, i) => (
                <div key={order.id} style={{ animationDelay: `${i * 0.06}s` }}>
                  <OrderCard order={order} t={tp} />
                </div>
              ))
            )}
          </div>
        )}

        {/* DATA TAB */}
        {tab === 'data' && (
          <div style={{ background: 'var(--card)', borderRadius: 20, padding: 28, border: '1px solid var(--border)', boxShadow: 'var(--card-shadow)' }}>
            <div className="form-group">
              <label className="form-label">{t.auth.name}</label>
              <input className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">{t.auth.email}</label>
              <input className="form-input" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
            </div>
            {saved && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8, color: '#34c759',
                fontSize: 14, marginBottom: 12, padding: '10px 14px',
                background: 'rgba(52,199,89,0.1)', borderRadius: 10,
              }}>
                <Check size={16} /> {tp.saved}
              </div>
            )}
            <button className="btn-primary" style={{ marginTop: 8 }} onClick={save}>{tp.save}</button>
            <button className="btn-secondary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 12 }}
              onClick={() => { logout(); navigate('/'); }}>
              <LogOut size={16} /> {tp.logout}
            </button>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
