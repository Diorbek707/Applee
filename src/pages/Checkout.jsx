import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { translations } from '../i18n/translations';
import Footer from '../components/Footer';

const WA_NUMBER = '998958303880';

export default function Checkout() {
  const { cart, clearCart, addOrder, user, lang } = useStore();
  const t = translations[lang].checkout;
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: user?.name || '', phone: '', address: '' });
  const [sent, setSent] = useState(false);
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);

  const submit = () => {
    if (!form.name || !form.phone || !form.address) return;
    const items = cart.map(i => `${i.name} x${i.qty} = $${i.price * i.qty}`).join('\n');
    const msg = `🍎 New Order!\n\n👤 Name: ${form.name}\n📱 Phone: ${form.phone}\n📍 Address: ${form.address}\n\n📦 Items:\n${items}\n\n💰 Total: $${total}`;
    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
    addOrder({ items: cart, total, customer: form, status: 'pending', userId: user?.id });
    clearCart();
    setSent(true);
    setTimeout(() => window.open(url, '_blank'), 500);
  };

  if (cart.length === 0 && !sent) {
    return (
      <div className="page-wrapper">
        <div className="checkout-page" style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 16 }}>{t.title}</h1>
          <p style={{ color: 'var(--text2)', marginBottom: 32 }}>{translations[lang].cart.empty}</p>
          <button className="btn-primary" style={{ maxWidth: 200 }} onClick={() => navigate('/store')}>{t.go_store}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="checkout-page">
        <h1 style={{ fontSize: 40, fontWeight: 700, marginBottom: 32 }}>{t.title}</h1>
        {sent ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <div style={{ fontSize: 60, marginBottom: 16 }}>✅</div>
            <p className="form-success" style={{ fontSize: 18 }}>{t.success}</p>
            <button className="btn-primary" style={{ maxWidth: 200, marginTop: 24 }} onClick={() => navigate('/')}>{t.home}</button>
          </div>
        ) : (
          <>
            <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 24, marginBottom: 24 }}>
              <h3 style={{ fontWeight: 700, marginBottom: 16 }}>{t.your_order}</h3>
              {cart.map(i => (
                <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 14 }}>
                  <span>{i.name} x{i.qty}</span>
                  <span style={{ fontWeight: 600 }}>${i.price * i.qty}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16, fontWeight: 700, fontSize: 18 }}>
                <span>{translations[lang].cart.total}</span>
                <span>${total}</span>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">{t.name}</label>
              <input className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder={t.name} />
            </div>
            <div className="form-group">
              <label className="form-label">{t.phone}</label>
              <input className="form-input" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="+998 __ ___ __ __" />
            </div>
            <div className="form-group">
              <label className="form-label">{t.address}</label>
              <input className="form-input" value={form.address} onChange={e => setForm({...form, address: e.target.value})} placeholder={t.address} />
            </div>
            <button className="wa-btn" onClick={submit} style={{ marginTop: 24 }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
              </svg>
              {t.submit} via WhatsApp
            </button>
          </>
        )}
      </div>
      <Footer />
    </div>
  );
}
