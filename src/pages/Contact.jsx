import { useState } from 'react';
import { Phone, Mail, MapPin } from 'lucide-react';
import { useStore } from '../store';
import { translations } from '../i18n/translations';
import Footer from '../components/Footer';

const WA_NUMBER = '998958303880';

export default function Contact() {
  const { lang } = useStore();
  const t = translations[lang].contact;
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);

  const sendWA = () => {
    if (!form.name || !form.message) return;
    const msg = `📩 Сообщение с сайта\n\nИмя: ${form.name}\nEmail: ${form.email}\n\nСообщение:\n${form.message}`;
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
    setSent(true);
    setForm({ name: '', email: '', message: '' });
    setTimeout(() => setSent(false), 3000);
  };

  return (
    <div className="page-wrapper">
      <div className="contact-page">
        <div className="contact-grid">
          <div className="contact-info">
            <h2>{t.title}</h2>
            <p>{t.subtitle}</p>
            <div className="contact-item">
              <div className="contact-item-icon"><MapPin size={20} color="var(--accent)" /></div>
              <span>{t.address}</span>
            </div>
            <div className="contact-item">
              <div className="contact-item-icon"><Phone size={20} color="var(--accent)" /></div>
              <span>{t.phone}</span>
            </div>
            <div className="contact-item">
              <div className="contact-item-icon"><Mail size={20} color="var(--accent)" /></div>
              <span>info@apple-uz.com</span>
            </div>
            <div style={{ marginTop: 32 }}>
              <a href={`https://wa.me/${WA_NUMBER}`} target="_blank" rel="noreferrer" className="wa-btn" style={{ display: 'flex', width: 'auto', textDecoration: 'none' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
                </svg>
                {t.whatsapp}: {t.phone}
              </a>
            </div>
          </div>

          <div className="contact-form">
            <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 20 }}>
              {lang === 'ru' ? 'Написать нам' : lang === 'en' ? 'Send a message' : 'Xabar yuboring'}
            </h3>
            {sent && <div className="form-success" style={{ marginBottom: 16 }}>✅ Отправлено!</div>}
            <div className="form-group">
              <label className="form-label">{t.name}</label>
              <input className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">{t.email}</label>
              <input className="form-input" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">{t.message}</label>
              <textarea className="contact-textarea" value={form.message} onChange={e => setForm({...form, message: e.target.value})} />
            </div>
            <button className="wa-btn" onClick={sendWA}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
              </svg>
              {t.send} via WhatsApp
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
