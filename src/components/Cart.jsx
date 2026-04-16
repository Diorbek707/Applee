import { useStore } from '../store';
import { translations } from '../i18n/translations';
import { X, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Cart({ onClose }) {
  const { cart, removeFromCart, updateQty, lang } = useStore();
  const t = translations[lang].cart;
  const navigate = useNavigate();
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);

  return (
    <div className="cart-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="cart-drawer">
        <div className="cart-header">
          <h2>{t.title}</h2>
          <button className="cart-close" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="cart-items">
          {cart.length === 0 ? (
            <div className="cart-empty">
              <p style={{ fontSize: 40, marginBottom: 12 }}>🛍</p>
              <p>{t.empty}</p>
            </div>
          ) : cart.map(item => (
            <div key={item.id} className="cart-item">
              <img src={item.image} alt={item.name} onError={e => e.target.style.display='none'} />
              <div className="cart-item-info">
                <div className="cart-item-name">{item.name}</div>
                <div className="cart-item-price">${(item.price * item.qty).toFixed(0)}</div>
                <div className="qty-control">
                  <button className="qty-btn" onClick={() => updateQty(item.id, item.qty - 1)}>−</button>
                  <span className="qty-num">{item.qty}</span>
                  <button className="qty-btn" onClick={() => updateQty(item.id, item.qty + 1)}>+</button>
                  <button className="icon-btn danger" style={{ marginLeft: 'auto' }} onClick={() => removeFromCart(item.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        {cart.length > 0 && (
          <div className="cart-footer">
            <div className="cart-total">
              <span>{t.total}</span>
              <span>${total.toFixed(0)}</span>
            </div>
            <button className="btn-primary" onClick={() => { onClose(); navigate('/checkout'); }}>
              {t.checkout}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
