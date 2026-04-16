import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useStore } from '../store';
import { translations } from '../i18n/translations';
import ProductCard from '../components/ProductCard';
import Footer from '../components/Footer';

export default function Store({ onToast }) {
  const { products, lang } = useStore();
  const t = translations[lang].store;
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const initCat = params.get('cat') || 'all';
  const [cat, setCat] = useState(initCat);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const p = new URLSearchParams(location.search);
    setCat(p.get('cat') || 'all');
  }, [location.search]);

  const categories = ['all', ...new Set(products.map(p => p.category))];
  const filtered = products.filter(p => {
    const matchCat = cat === 'all' || p.category === cat;
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="page-wrapper">
      <div className="store-header">
        <h1 className="section-title">{t.title}</h1>
        <p className="section-sub" style={{ marginBottom: 24 }}>
          {filtered.length} {lang === 'ru' ? 'товаров' : lang === 'en' ? 'products' : 'mahsulot'}
        </p>
        <input className="search-input" placeholder={t.search} value={search} onChange={e => setSearch(e.target.value)} />
        <div className="store-filters">
          {categories.map(c => (
            <button key={c} className={`filter-btn${cat === c ? ' active' : ''}`} onClick={() => setCat(c)}>
              {c === 'all' ? t.all : c}
            </button>
          ))}
        </div>
      </div>
      <div style={{ padding: '0 24px 80px', maxWidth: 1200, margin: '0 auto' }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text2)', padding: '80px 0', fontSize: 18 }}>
            {lang === 'ru' ? 'Товары не найдены' : lang === 'en' ? 'No products found' : 'Mahsulotlar topilmadi'}
          </div>
        ) : (
          <div className="products-grid">
            {filtered.map(p => <ProductCard key={p.id} product={p} onToast={onToast} />)}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
