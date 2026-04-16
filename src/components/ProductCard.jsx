import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { translations } from '../i18n/translations';
import { getProductImage } from '../assets/productImages';
import { ShoppingCart, Eye } from 'lucide-react';

export default function ProductCard({ product, onToast }) {
  const { addToCart, lang } = useStore();
  const t = translations[lang].store;
  const [imgErr, setImgErr] = useState(false);
  const [adding, setAdding] = useState(false);
  const navigate = useNavigate();

  const svgSrc = getProductImage(product);
  const src = (!product.image || imgErr) ? svgSrc : product.image;

  const handleAdd = (e) => {
    e.stopPropagation();
    setAdding(true);
    setTimeout(() => setAdding(false), 700);
    addToCart(product);
    onToast && onToast(
      lang === 'uz' ? `${product.name} savatga qo'shildi` :
      lang === 'en' ? `${product.name} added to cart` :
      `${product.name} добавлен в корзину`
    );
  };

  return (
    <div
      className="product-card"
      style={{ cursor: 'pointer', position: 'relative', overflow: 'hidden' }}
      onClick={() => navigate(`/product/${product.id}`)}
    >
      {/* hover overlay */}
      <div className="pc-hover-overlay">
        <Eye size={20} color="#fff" />
        <span style={{ color: '#fff', fontSize: 13, fontWeight: 600 }}>
          {lang === 'ru' ? 'Подробнее' : lang === 'en' ? 'Details' : 'Batafsil'}
        </span>
      </div>

      <div className="product-img-wrap">
        <img
          src={src}
          alt={product.name}
          loading="lazy"
          onError={() => setImgErr(true)}
          style={{ height: 180, width: 'auto', objectFit: 'contain', transition: 'transform 0.5s cubic-bezier(.16,1,.3,1)' }}
        />
      </div>

      <div className="product-info">
        <div className="product-cat">{product.category}</div>
        <div className="product-name">{product.name}</div>
        <div className="product-desc">{product.description}</div>
        <div className="product-price">${product.price.toLocaleString()}</div>
        <button
          className={`btn-primary pc-add-btn${adding ? ' pc-adding' : ''}`}
          onClick={handleAdd}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, transition: 'all 0.3s' }}
        >
          {adding
            ? <><span style={{ fontSize: 16 }}>✓</span> {lang === 'ru' ? 'Добавлено!' : 'Added!'}</>
            : <><ShoppingCart size={14} /> {t.add_cart}</>
          }
        </button>
      </div>
    </div>
  );
}
