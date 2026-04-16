import { useState } from 'react';
import { X } from 'lucide-react';
import { useStore } from '../store';
import { translations } from '../i18n/translations';

export default function AuthModal({ onClose }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const { login, register, lang } = useStore();
  const t = translations[lang].auth;

  const handle = async () => {
    setError('');
    if (!form.email || !form.password) { setError('Заполните все поля'); return; }
    if (mode === 'register' && !form.name) { setError('Введите имя'); return; }
    const res = mode === 'login' ? login(form.email, form.password) : register(form.name, form.email, form.password);
    if (res.error) setError(res.error);
    else onClose();
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <button className="icon-btn" style={{ position: 'absolute', top: 16, right: 16 }} onClick={onClose}>
          <X size={18} />
        </button>
        <h2>{mode === 'login' ? t.login : t.register}</h2>
        {mode === 'register' && (
          <div className="form-group">
            <label className="form-label">{t.name}</label>
            <input className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder={t.name} />
          </div>
        )}
        <div className="form-group">
          <label className="form-label">{t.email}</label>
          <input className="form-input" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder={t.email} />
        </div>
        <div className="form-group">
          <label className="form-label">{t.password}</label>
          <input className="form-input" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} placeholder={t.password} onKeyDown={e => e.key === 'Enter' && handle()} />
        </div>
        {error && <div className="form-error">{error}</div>}
        <button className="btn-primary" style={{ marginTop: 20 }} onClick={handle}>
          {mode === 'login' ? t.login_btn : t.register_btn}
        </button>
        <button className="btn-link" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
          {mode === 'login' ? t.no_account : t.have_account}
        </button>
      </div>
    </div>
  );
}
