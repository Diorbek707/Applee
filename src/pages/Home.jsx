import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useStore } from '../store';
import { translations } from '../i18n/translations';
import ProductCard from '../components/ProductCard';
import Footer from '../components/Footer';

// Slide background gradients - always visible, no external image dependency
const SLIDE_GRADIENTS = [
  'linear-gradient(135deg, #1C1C1E 0%, #2C2C2E 40%, #1a2a4a 100%)',
  'linear-gradient(135deg, #0a1628 0%, #1a2a4a 50%, #0d2040 100%)',
  'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
  'linear-gradient(135deg, #2d1b69 0%, #11998e 100%)',
  'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)',
];

const SLIDE_DEVICES = [
  // iPhone 16 Pro slide
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 520" width="260" height="520">
    <defs>
      <linearGradient id="ph1" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:#8B7355"/>
        <stop offset="100%" style="stop-color:#5C4033"/>
      </linearGradient>
      <linearGradient id="sc1" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" style="stop-color:#1a2a4a"/>
        <stop offset="100%" style="stop-color:#0a1628"/>
      </linearGradient>
    </defs>
    <rect x="10" y="10" width="240" height="500" rx="52" fill="url(#ph1)" stroke="#A08060" stroke-width="3"/>
    <rect x="24" y="24" width="212" height="472" rx="42" fill="url(#sc1)"/>
    <rect x="80" y="32" width="100" height="26" rx="13" fill="#111"/>
    <circle cx="158" cy="45" r="7" fill="#1a1a1a"/>
    <circle cx="158" cy="45" r="3.5" fill="#0a0a0a"/>
    <rect x="32" y="70" width="196" height="380" rx="10" fill="#0d1a33" opacity="0.8"/>
    <text x="130" y="268" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="22" fill="#fff" font-weight="300" opacity="0.9">iPhone 16 Pro</text>
    <!-- Camera island -->
    <rect x="148" y="390" width="56" height="56" rx="18" fill="#1a1209" stroke="#8B7355" stroke-width="2"/>
    <circle cx="176" cy="418" r="14" fill="#0d0a05" stroke="#5C4033" stroke-width="1.5"/>
    <circle cx="176" cy="418" r="6" fill="#050302" stroke="#3a2a15" stroke-width="1"/>
    <circle cx="157" cy="399" r="9" fill="#0d0a05" stroke="#5C4033" stroke-width="1.5"/>
    <circle cx="195" cy="399" r="9" fill="#0d0a05" stroke="#5C4033" stroke-width="1.5"/>
    <circle cx="176" cy="440" r="3" fill="#2a1f10"/>
  </svg>`,

  // MacBook Pro slide
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 340" width="520" height="340">
    <defs>
      <linearGradient id="lid2" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" style="stop-color:#404042"/>
        <stop offset="100%" style="stop-color:#2C2C2E"/>
      </linearGradient>
      <linearGradient id="scr2" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" style="stop-color:#1a2a4a"/>
        <stop offset="100%" style="stop-color:#0a1628"/>
      </linearGradient>
      <linearGradient id="base2" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" style="stop-color:#505052"/>
        <stop offset="100%" style="stop-color:#383838"/>
      </linearGradient>
    </defs>
    <rect x="20" y="15" width="480" height="280" rx="12" fill="url(#lid2)" stroke="#606062" stroke-width="2"/>
    <rect x="34" y="28" width="452" height="254" rx="6" fill="url(#scr2)"/>
    <circle cx="260" cy="22" r="4" fill="#505052"/>
    <text x="260" y="160" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="20" fill="#fff" font-weight="300">MacBook Pro M3</text>
    <rect x="0" y="295" width="520" height="36" rx="4" fill="url(#base2)" stroke="#606062" stroke-width="1"/>
    <rect x="185" y="298" width="150" height="26" rx="3" fill="#454547"/>
    <!-- Keys row -->
    <rect x="20" y="299" width="32" height="22" rx="3" fill="#404042"/>
    <rect x="58" y="299" width="32" height="22" rx="3" fill="#404042"/>
    <rect x="96" y="299" width="32" height="22" rx="3" fill="#404042"/>
    <rect x="360" y="299" width="32" height="22" rx="3" fill="#404042"/>
    <rect x="398" y="299" width="32" height="22" rx="3" fill="#404042"/>
    <rect x="436" y="299" width="32" height="22" rx="3" fill="#404042"/>
  </svg>`,

  // iPad Pro slide
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 480" width="360" height="480">
    <defs>
      <linearGradient id="ipadg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:#3C3C3E"/>
        <stop offset="100%" style="stop-color:#2C2C2E"/>
      </linearGradient>
      <linearGradient id="ipads" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" style="stop-color:#1a2a4a"/>
        <stop offset="100%" style="stop-color:#0a1628"/>
      </linearGradient>
    </defs>
    <rect x="20" y="15" width="320" height="450" rx="28" fill="url(#ipadg)" stroke="#555" stroke-width="2"/>
    <rect x="32" y="27" width="296" height="426" rx="20" fill="url(#ipads)"/>
    <circle cx="180" cy="462" r="0" fill="none"/>
    <text x="180" y="245" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="18" fill="#fff" font-weight="300">iPad Pro M4</text>
    <!-- Camera -->
    <rect x="270" y="40" width="56" height="10" rx="5" fill="#2a2a2c"/>
    <circle cx="298" cy="45" r="6" fill="#1a1a1c" stroke="#444" stroke-width="1"/>
    <!-- Side button -->
    <rect x="335" y="90" width="7" height="50" rx="3.5" fill="#4a4a4c"/>
    <rect x="335" y="150" width="7" height="34" rx="3.5" fill="#4a4a4c"/>
  </svg>`,

  // Apple Watch Ultra slide
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 440" width="300" height="440">
    <defs>
      <linearGradient id="wug" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:#E8C87A"/>
        <stop offset="100%" style="stop-color:#B8973A"/>
      </linearGradient>
      <linearGradient id="wug2" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" style="stop-color:#1a2a4a"/>
        <stop offset="100%" style="stop-color:#0a1628"/>
      </linearGradient>
    </defs>
    <!-- Band -->
    <rect x="105" y="15" width="22" height="90" rx="8" fill="#C8A45A" stroke="#B8973A" stroke-width="1.5"/>
    <rect x="173" y="15" width="22" height="90" rx="8" fill="#C8A45A" stroke="#B8973A" stroke-width="1.5"/>
    <rect x="105" y="335" width="22" height="90" rx="8" fill="#C8A45A" stroke="#B8973A" stroke-width="1.5"/>
    <rect x="173" y="335" width="22" height="90" rx="8" fill="#C8A45A" stroke="#B8973A" stroke-width="1.5"/>
    <!-- Case -->
    <rect x="62" y="95" width="176" height="250" rx="48" fill="url(#wug)" stroke="#D4AF70" stroke-width="3"/>
    <rect x="76" y="110" width="148" height="220" rx="38" fill="url(#wug2)"/>
    <!-- Screen content -->
    <text x="150" y="215" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="36" fill="#fff" font-weight="200">9:41</text>
    <text x="150" y="240" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="11" fill="#FFD700" letter-spacing="3">ULTRA 2</text>
    <!-- Crown -->
    <rect x="235" y="155" width="10" height="32" rx="5" fill="#D4AF70" stroke="#B8973A" stroke-width="1"/>
    <rect x="235" y="195" width="10" height="20" rx="5" fill="#D4AF70" stroke="#B8973A" stroke-width="1"/>
    <!-- Action button -->
    <rect x="55" y="150" width="9" height="28" rx="4.5" fill="#FF6B35"/>
  </svg>`,

  // AirPods Pro slide
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 380" width="380" height="380">
    <defs>
      <linearGradient id="apcase" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:#F5F5F7"/>
        <stop offset="100%" style="stop-color:#D8D8DC"/>
      </linearGradient>
    </defs>
    <!-- Case body -->
    <rect x="90" y="80" width="200" height="230" rx="40" fill="url(#apcase)" stroke="#C0C0C8" stroke-width="2"/>
    <!-- Hinge line -->
    <rect x="90" y="186" width="200" height="2" fill="#C8C8D0" opacity="0.5"/>
    <!-- LED -->
    <circle cx="190" cy="300" r="5" fill="#34C759" opacity="0.8"/>
    <!-- USB-C port -->
    <rect x="174" y="308" width="32" height="7" rx="3.5" fill="#B0B0B8"/>
    <!-- Left earbud in case -->
    <ellipse cx="145" cy="145" rx="28" ry="52" fill="#E8E8F0" stroke="#C8C8D0" stroke-width="1.5"/>
    <rect x="130" y="93" width="30" height="55" rx="12" fill="#F0F0F8" stroke="#D0D0D8" stroke-width="1"/>
    <!-- Stem left -->
    <rect x="138" y="148" width="14" height="36" rx="7" fill="#E0E0E8" stroke="#C8C8D0" stroke-width="1"/>
    <!-- Right earbud in case -->
    <ellipse cx="235" cy="145" rx="28" ry="52" fill="#E8E8F0" stroke="#C8C8D0" stroke-width="1.5"/>
    <rect x="220" y="93" width="30" height="55" rx="12" fill="#F0F0F8" stroke="#D0D0D8" stroke-width="1"/>
    <!-- Stem right -->
    <rect x="228" y="148" width="14" height="36" rx="7" fill="#E0E0E8" stroke="#C8C8D0" stroke-width="1"/>
  </svg>`,
];

const PROMO_TILES = [
  { cat: 'iPhone', title: 'iPhone 16 Pro', sub: 'Apple Intelligence.', bg: '#1C1C1E', text: '#fff', accent: '#4a9eff' },
  { cat: 'Mac', title: 'MacBook Pro', sub: 'M3 Max. Невероятная мощь.', bg: '#F5F5F7', text: '#1d1d1f', accent: '#0071e3' },
  { cat: 'iPad', title: 'iPad Pro M4', sub: 'Невозможно тонкий.', bg: '#1C2A3A', text: '#fff', accent: '#4a9eff' },
  { cat: 'Watch', title: 'Apple Watch', sub: 'Будущее на запястье.', bg: '#1A1200', text: '#FFD700', accent: '#FFD700' },
  { cat: 'AirPods', title: 'AirPods Pro 2', sub: 'Звук без компромиссов.', bg: '#F0F0F5', text: '#1d1d1f', accent: '#0071e3' },
  { cat: 'Аксессуары', title: 'Аксессуары', sub: 'Дополни свой Apple.', bg: '#FFF8F0', text: '#1d1d1f', accent: '#ff6b00' },
];

export default function Home({ onToast }) {
  const { slides, products, lang } = useStore();
  const t = translations[lang];
  const [cur, setCur] = useState(0);
  const timerRef = useRef(null);

  const go = (i) => setCur((i + slides.length) % slides.length);

  useEffect(() => {
    timerRef.current = setInterval(() => setCur(c => (c + 1) % slides.length), 5000);
    return () => clearInterval(timerRef.current);
  }, [slides.length]);

  const featured = products.filter(p => p.featured).slice(0, 8);

  return (
    <div className="page-wrapper">
      {/* CAROUSEL */}
      <div className="carousel">
        {slides.map((slide, i) => {
          const gradient = SLIDE_GRADIENTS[i % SLIDE_GRADIENTS.length];
          const deviceSvg = SLIDE_DEVICES[i % SLIDE_DEVICES.length];
          return (
            <div
              key={slide.id}
              className="carousel-slide"
              style={{
                opacity: i === cur ? 1 : 0,
                zIndex: i === cur ? 1 : 0,
                transition: 'opacity 0.9s ease',
                background: gradient,
              }}
            >
              {/* Device illustration */}
              <div style={{
                position: 'absolute', right: '10%', bottom: 0, top: '5%',
                display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
                zIndex: 1, opacity: 0.85,
                filter: 'drop-shadow(0 20px 60px rgba(0,0,0,0.5))',
              }}
                dangerouslySetInnerHTML={{ __html: deviceSvg }}
              />
              {/* Glow effect */}
              <div style={{
                position: 'absolute', inset: 0, zIndex: 0,
                background: 'radial-gradient(ellipse at 30% 50%, rgba(74,158,255,0.15) 0%, transparent 60%)',
              }} />
              <div className="slide-content" style={{ position: 'relative', zIndex: 2, textAlign: 'left', maxWidth: 540, marginLeft: '6%' }}>
                <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: 2, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', marginBottom: 12 }}>
                  {slide.title.split(' ')[0]}
                </div>
                <h1 style={{ color: '#fff', marginBottom: 14, lineHeight: 1.1 }}>{slide.title}</h1>
                <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: 32 }}>{slide.subtitle}</p>
                <Link to={slide.link || '/store'} className="slide-btn">
                  {t.home.hero_btn} →
                </Link>
              </div>
            </div>
          );
        })}

        <button className="carousel-arrow left" onClick={() => go(cur - 1)}><ChevronLeft size={22} /></button>
        <button className="carousel-arrow right" onClick={() => go(cur + 1)}><ChevronRight size={22} /></button>
        <div className="carousel-dots">
          {slides.map((_, i) => (
            <button key={i} className={`carousel-dot${i === cur ? ' active' : ''}`} onClick={() => go(i)} />
          ))}
        </div>
      </div>

      {/* FEATURED */}
      <div className="section">
        <h2 className="section-title">{t.home.featured}</h2>
        <p className="section-sub">
          {lang === 'ru' ? 'Лучшее из нашего ассортимента' : lang === 'en' ? 'Best of our collection' : 'Eng yaxshi mahsulotlar'}
        </p>
        <div className="products-grid">
          {featured.map(p => <ProductCard key={p.id} product={p} onToast={onToast} />)}
        </div>
        <div style={{ textAlign: 'center', marginTop: 48 }}>
          <Link to="/store" style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: 'var(--accent)', color: '#fff',
            padding: '14px 40px', borderRadius: 980, fontSize: 16, fontWeight: 600,
          }}>
            {t.home.all_products} →
          </Link>
        </div>
      </div>

      {/* CATEGORY TILES */}
      <div style={{ background: 'var(--bg2)', padding: '60px 24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <h2 style={{ fontSize: 36, fontWeight: 700, marginBottom: 10 }}>
            {lang === 'ru' ? 'Категории' : lang === 'en' ? 'Shop by Category' : 'Kategoriyalar'}
          </h2>
          <p style={{ color: 'var(--text2)', marginBottom: 36 }}>
            {lang === 'ru' ? 'Найдите идеальный продукт Apple' : lang === 'en' ? 'Find your perfect Apple product' : 'O\'zingizga mos Apple mahsulotini toping'}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 }}>
            {PROMO_TILES.map((tile, idx) => {
              const svg = SLIDE_DEVICES[idx % SLIDE_DEVICES.length];
              return (
                <Link
                  to={`/store?cat=${tile.cat}`}
                  key={tile.cat}
                  style={{
                    background: tile.bg, borderRadius: 20, overflow: 'hidden',
                    display: 'flex', flexDirection: 'column', minHeight: 260,
                    textDecoration: 'none', transition: 'transform 0.3s, box-shadow 0.3s',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
                    position: 'relative',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 16px 48px rgba(0,0,0,0.22)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.12)'; }}
                >
                  {/* Device SVG illustration */}
                  <div style={{
                    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    padding: '20px 10px 0', overflow: 'hidden',
                    filter: 'drop-shadow(0 8px 24px rgba(0,0,0,0.3))',
                  }}
                    dangerouslySetInnerHTML={{ __html: svg.replace(/width="[^"]*"/, 'width="140"').replace(/height="[^"]*"/, 'height="140"') }}
                  />
                  <div style={{ padding: '14px 20px 20px' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: tile.accent, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 3 }}>{tile.cat}</div>
                    <div style={{ fontSize: 19, fontWeight: 700, color: tile.text, marginBottom: 2 }}>{tile.title}</div>
                    <div style={{ fontSize: 13, color: tile.text === '#fff' ? 'rgba(255,255,255,0.65)' : 'rgba(0,0,0,0.5)' }}>{tile.sub}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* WHY US */}
      <div style={{ padding: '70px 24px', maxWidth: 1100, margin: '0 auto' }}>
        <h2 style={{ fontSize: 36, fontWeight: 700, textAlign: 'center', marginBottom: 48 }}>
          {lang === 'ru' ? 'Почему мы?' : lang === 'en' ? 'Why choose us?' : 'Nima uchun biz?'}
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 24 }}>
          {[
            { icon: '🚀', title: lang === 'ru' ? 'Быстрая доставка' : 'Fast Delivery', sub: lang === 'ru' ? 'По всему Узбекистану за 1-2 дня' : 'Across Uzbekistan in 1-2 days' },
            { icon: '✅', title: lang === 'ru' ? '100% Оригинал' : '100% Original', sub: lang === 'ru' ? 'Только сертифицированные товары' : 'Certified Apple products only' },
            { icon: '🔒', title: lang === 'ru' ? 'Гарантия 1 год' : '1 Year Warranty', sub: lang === 'ru' ? 'Официальная гарантия Apple' : 'Official Apple warranty' },
            { icon: '💬', title: 'WhatsApp 24/7', sub: lang === 'ru' ? 'Мгновенная поддержка' : 'Instant support' },
          ].map(item => (
            <div key={item.title} style={{
              background: 'var(--card)', borderRadius: 18, padding: '32px 24px',
              textAlign: 'center', border: '1px solid var(--border)', boxShadow: 'var(--card-shadow)',
              transition: 'transform 0.2s',
            }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{ fontSize: 44, marginBottom: 14 }}>{item.icon}</div>
              <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 8 }}>{item.title}</div>
              <div style={{ color: 'var(--text2)', fontSize: 14, lineHeight: 1.5 }}>{item.sub}</div>
            </div>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
}
