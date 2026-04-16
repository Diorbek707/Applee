import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Sun, Moon, User, LogOut, Settings } from 'lucide-react';
import { useStore } from '../store';
import { translations } from '../i18n/translations';

export default function Navbar({ onCartOpen, onAuthOpen }) {
  const { theme, toggleTheme, lang, setLang, cart, user, logout } = useStore();
  const t = translations[lang].nav;
  const navigate = useNavigate();
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  return (
    <nav className="navbar">
      <div className="nav-inner">
        <Link to="/" className="nav-logo">
          <svg width="20" height="20" viewBox="0 0 814 1000" fill="currentColor">
            <path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76 0-103.7 40.8-165.9 40.8s-105.3-57.8-155.5-127c-58.5-81.2-108.4-209.3-108.4-331.2 0-194.3 126.4-297.5 250.8-297.5 66.1 0 121.2 43.4 162.7 43.4 39.5 0 101.1-46 176.3-46 28.5 0 130.9 2.6 198.3 99.2zm-234-181.5c31.1-36.9 53.1-88.1 53.1-139.3 0-7.1-.6-14.3-1.9-20.1-50.6 1.9-110.8 33.7-147.1 75.8-28.5 32.4-55.1 83.6-55.1 135.5 0 7.8 1.3 15.6 1.9 18.1 3.2.6 8.4 1.3 13.6 1.3 45.4 0 102.5-30.4 135.5-71.3z"/>
          </svg>
        </Link>

        <div className="nav-links">
          <Link to="/">{t.home}</Link>
          <Link to="/store">{t.store}</Link>
          <Link to="/store?cat=iPhone">{t.iphone}</Link>
          <Link to="/store?cat=Mac">{t.mac}</Link>
          <Link to="/store?cat=iPad">{t.ipad}</Link>
          <Link to="/store?cat=Watch">{t.watch}</Link>
          <Link to="/store?cat=AirPods">{t.airpods}</Link>
          <Link to="/contact">{t.contact}</Link>
        </div>

        <div className="nav-actions">
          <select className="lang-select" value={lang} onChange={e => setLang(e.target.value)}>
            <option value="ru">RU</option>
            <option value="en">EN</option>
            <option value="uz">UZ</option>
          </select>

          <button className="nav-icon-btn" onClick={toggleTheme} title="Theme">
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>

          {user ? (
            <>
              <button className="nav-icon-btn" onClick={() => navigate('/profile')} title={user.name}>
                <User size={16} />
              </button>
              {user.role === 'admin' && (
                <button className="nav-icon-btn" onClick={() => navigate('/admin')} title="Admin">
                  <Settings size={16} />
                </button>
              )}
              <button className="nav-icon-btn" onClick={() => { logout(); navigate('/'); }} title={t.logout}>
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <button className="nav-icon-btn" onClick={onAuthOpen} title={t.login}>
              <User size={16} />
            </button>
          )}

          <button className="nav-icon-btn" onClick={onCartOpen} title={t.cart}>
            <ShoppingBag size={16} />
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>
        </div>
      </div>
    </nav>
  );
}
