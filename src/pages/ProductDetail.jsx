import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useStore } from '../store';
import { getProductImage } from '../assets/productImages';
import { translations } from '../i18n/translations';
import Footer from '../components/Footer';
import {
  ShoppingCart, ChevronLeft, Star, Check,
  Shield, Truck, RotateCcw, ChevronRight,
  ZoomIn, X, Package, Heart, Pencil, Save,
  ChevronDown, Zap, Camera, Battery, Wifi,
  Lock, Monitor, Cpu, Globe, Award,
} from 'lucide-react';
import './ProductDetail.css';

/* ── category theme colours ── */
const THEME = {
  iPhone:     { dark: '#000000', mid: '#0a0a12', accent: '#2997ff', glow: '41,151,255',   text: '#fff' },
  Mac:        { dark: '#080810', mid: '#0d0d1a', accent: '#64d2ff', glow: '100,210,255',  text: '#fff' },
  iPad:       { dark: '#06060f', mid: '#0e0818', accent: '#bf5af2', glow: '191,90,242',   text: '#fff' },
  Watch:      { dark: '#0a0800', mid: '#16120a', accent: '#ffd60a', glow: '255,214,10',   text: '#fff' },
  AirPods:    { dark: '#08080c', mid: '#111118', accent: '#30d158', glow: '48,209,88',    text: '#fff' },
  Аксессуары: { dark: '#080510', mid: '#100a18', accent: '#ff6b35', glow: '255,107,53',   text: '#fff' },
  TV:         { dark: '#050505', mid: '#0c0c0c', accent: '#32ade6', glow: '50,173,230',   text: '#fff' },
};

/* ── per-category specs with multilingual keys ── */
const CAT_SPECS = {
  ru: {
    iPhone:     [['Чип','A18 Pro'],['Дисплей','6.9" Super Retina XDR OLED'],['Разрешение','2868×1320 пикс, 460 ppi'],['Камера','48 МП Triple + LiDAR'],['Видео','4K ProRes 120fps'],['Аккумулятор','до 33 ч видео'],['Связь','5G + Wi-Fi 7'],['Защита','Face ID + IP68'],['Зарядка','MagSafe 25W'],['Цвет','Чёрный титан, Белый, Натуральный']],
    Mac:        [['Чип','Apple M3 Pro / M3 Max'],['ЦП','До 16 ядер'],['ГП','До 40 ядер GPU'],['Память','До 128 ГБ унифицированной'],['SSD','До 8 ТБ NVMe'],['Дисплей','Liquid Retina XDR 3K/3.5K'],['Яркость','1000 нит / 1600 пик'],['Автономность','До 22 ч'],['Порты','Thunderbolt 4 × 3 + HDMI + SD'],['Вес','От 1.61 кг']],
    iPad:       [['Чип','Apple M4'],['Дисплей','Ultra Retina XDR OLED 11"/13"'],['Яркость','1000 нит / 1600 пик'],['Камера','12 МП Ultra Wide + LiDAR'],['Фронт','12 МП Landscape TrueDepth'],['Аккумулятор','До 10 ч Wi-Fi'],['Связь','Wi-Fi 6E + 5G опц.'],['Стилус','Apple Pencil Pro'],['Клавиатура','Magic Keyboard с тачпадом'],['Вес','От 444 г']],
    Watch:      [['Корпус','Titanium / Aluminium / Carbon Fiber'],['Дисплей','Always-On Retina LTPO'],['Яркость','2000 нит на улице'],['Батарея','До 60 ч (Ultra) / 18 ч'],['Защита','WR100 / MIL-STD-810H'],['GPS','Dual Freq L1+L5'],['Здоровье','ЭКГ + SpO₂ + Темп + Wrist Temp'],['Датчики','Ускорометр 18g / Гироскоп'],['Связь','4G LTE + Wi-Fi + BT 5.3'],['Action','Action Button + Siren 86dB']],
    AirPods:    [['Чип','Apple H2'],['ANC','Адаптивное шумоподавление'],['Прозрачность','Адаптивный режим'],['Звук','Personalized Spatial Audio'],['Батарея','До 6 ч / 30 ч с кейсом'],['Микрофон','Адаптивный EQ'],['Зарядка','USB-C + MagSafe + Qi'],['Вес','5.3 г (один наушник)'],['IP','IPX4 (наушник + кейс)'],['Протокол','AAC + aptX Lossless']],
    Аксессуары: [['Совместимость','iPhone / iPad / Mac'],['Интерфейс','USB-C / MagSafe'],['Материал','Оригинальный Apple'],['Гарантия','1 год Apple Care'],['Доставка','1–2 дня Ташкент'],['Страна','Узбекистан'],['Магазин','Авторизованный Apple'],['Оплата','Наличные / Карта'],['Возврат','14 дней'],['Поддержка','24/7 WhatsApp']],
    TV:         [['Чип','A15 Bionic'],['Ядра ЦП','6 (2 высокопроизводит.)'],['Видео','4K HDR + Dolby Vision'],['Звук','Dolby Atmos'],['Wi-Fi','Wi-Fi 6 (802.11ax)'],['Интерфейс','HDMI 2.1 ARC'],['Bluetooth','5.0'],['Хранилище','64 ГБ'],['Игры','Apple Arcade 200+ игр'],['Пульт','Siri Remote + нажим']],
  },
  en: {
    iPhone:     [['Chip','A18 Pro'],['Display','6.9" Super Retina XDR OLED'],['Resolution','2868×1320px, 460 ppi'],['Camera','48 MP Triple + LiDAR'],['Video','4K ProRes 120fps'],['Battery','Up to 33h video'],['Connectivity','5G + Wi-Fi 7'],['Security','Face ID + IP68'],['Charging','MagSafe 25W'],['Colors','Black Titanium, White, Natural']],
    Mac:        [['Chip','Apple M3 Pro / M3 Max'],['CPU','Up to 16 cores'],['GPU','Up to 40 GPU cores'],['Memory','Up to 128GB Unified'],['SSD','Up to 8TB NVMe'],['Display','Liquid Retina XDR 3K/3.5K'],['Brightness','1000 nits / 1600 peak'],['Battery','Up to 22h'],['Ports','Thunderbolt 4 × 3 + HDMI + SD'],['Weight','From 1.61 kg']],
    iPad:       [['Chip','Apple M4'],['Display','Ultra Retina XDR OLED 11"/13"'],['Brightness','1000 nits / 1600 peak'],['Camera','12 MP Ultra Wide + LiDAR'],['Front','12 MP Landscape TrueDepth'],['Battery','Up to 10h Wi-Fi'],['Connectivity','Wi-Fi 6E + 5G opt.'],['Stylus','Apple Pencil Pro'],['Keyboard','Magic Keyboard w/ trackpad'],['Weight','From 444 g']],
    Watch:      [['Case','Titanium / Aluminium / Carbon Fiber'],['Display','Always-On Retina LTPO'],['Brightness','2000 nits outdoor'],['Battery','Up to 60h (Ultra) / 18h'],['Water','WR100 / MIL-STD-810H'],['GPS','Dual Freq L1+L5'],['Health','ECG + SpO₂ + Temp + Wrist Temp'],['Sensors','Accelerometer 18g / Gyro'],['Connectivity','4G LTE + Wi-Fi + BT 5.3'],['Action','Action Button + Siren 86dB']],
    AirPods:    [['Chip','Apple H2'],['ANC','Adaptive Noise Cancellation'],['Transparency','Adaptive mode'],['Sound','Personalized Spatial Audio'],['Battery','Up to 6h / 30h with case'],['Microphone','Adaptive EQ'],['Charging','USB-C + MagSafe + Qi'],['Weight','5.3 g (each)'],['IP Rating','IPX4 (bud + case)'],['Protocol','AAC + aptX Lossless']],
    Аксессуары: [['Compatibility','iPhone / iPad / Mac'],['Interface','USB-C / MagSafe'],['Material','Original Apple'],['Warranty','1 Year Apple Care'],['Delivery','1–2 days Tashkent'],['Country','Uzbekistan'],['Store','Authorized Apple'],['Payment','Cash / Card'],['Returns','14 days'],['Support','24/7 WhatsApp']],
    TV:         [['Chip','A15 Bionic'],['CPU Cores','6 (2 performance)'],['Video','4K HDR + Dolby Vision'],['Audio','Dolby Atmos'],['Wi-Fi','Wi-Fi 6 (802.11ax)'],['Port','HDMI 2.1 ARC'],['Bluetooth','5.0'],['Storage','64 GB'],['Games','Apple Arcade 200+ games'],['Remote','Siri Remote + touch']],
  },
  uz: {
    iPhone:     [['Chip','A18 Pro'],['Ekran','6.9" Super Retina XDR OLED'],["O'lcham",'2868×1320px, 460 ppi'],['Kamera','48 MP Triple + LiDAR'],['Video','4K ProRes 120fps'],['Batareya','33 soatgacha video'],['Ulanish','5G + Wi-Fi 7'],['Himoya','Face ID + IP68'],['Zaryad','MagSafe 25W'],['Rang','Qora, Oq, Tabiiy']],
    Mac:        [['Chip','Apple M3 Pro / M3 Max'],['CPU','16 yadroga qadar'],['GPU','40 yadro GPU'],['Xotira','128 GB Unified'],['SSD','8 TB NVMe'],['Ekran','Liquid Retina XDR 3K/3.5K'],['Yorqinlik',"1000 nit / 1600 cho'qqi"],['Batareya','22 soatgacha'],['Portlar','Thunderbolt 4×3 + HDMI + SD'],["Og'irlik",'1.61 kg dan']],
    iPad:       [['Chip','Apple M4'],['Ekran','Ultra Retina XDR OLED 11"/13"'],['Yorqinlik',"1000 nit / 1600 cho'qqi"],['Kamera','12 MP Ultra Wide + LiDAR'],['Old kamera','12 MP Landscape TrueDepth'],['Batareya','10 soatgacha Wi-Fi'],['Ulanish','Wi-Fi 6E + 5G'],['Qalam','Apple Pencil Pro'],['Klaviatura','Magic Keyboard + touchpad'],["Og'irlik",'444 g dan']],
    Watch:      [['Korpus','Titanium / Aluminium / Carbon Fiber'],['Ekran','Always-On Retina LTPO'],['Yorqinlik',"2000 nit ko'chada"],['Batareya','60 soat (Ultra) / 18 soat'],['Himoya','WR100 / MIL-STD-810H'],['GPS','Ikki chastotali L1+L5'],['Salomatlik','EKG + SpO₂ + Harorat'],['Sensorlar','Akselerometr 18g / Giroskop'],['Ulanish','4G LTE + Wi-Fi + BT 5.3'],['Action','Action Button + Siren 86dB']],
    AirPods:    [['Chip','Apple H2'],['ANC','Adaptiv shovqin kamaytirish'],['Shaffoflik','Adaptiv rejim'],['Ovoz','Personalized Spatial Audio'],['Batareya','6 soat / 30 soat keys bilan'],['Mikrofon','Adaptiv EQ'],['Zaryad','USB-C + MagSafe + Qi'],["Og'irlik",'5.3 g (har biri)'],['IP reyting','IPX4 (quloqchin + keys)'],['Protokol','AAC + aptX Lossless']],
    Аксессуары: [['Moslik','iPhone / iPad / Mac'],['Interfeys','USB-C / MagSafe'],['Material','Original Apple'],['Kafolat','1 yil Apple Care'],['Yetkazish','1-2 kun Toshkent'],['Mamlakat',"O'zbekiston"],["Do'kon","Vakolatli Apple do'koni"],["To'lov",'Naqd / Karta'],['Qaytarish','14 kun'],["Qo'llab",'24/7 WhatsApp']],
    TV:         [['Chip','A15 Bionic'],['CPU yadrolari','6 (2 yuqori unumli)'],['Video','4K HDR + Dolby Vision'],['Ovoz','Dolby Atmos'],['Wi-Fi','Wi-Fi 6 (802.11ax)'],['Port','HDMI 2.1 ARC'],['Bluetooth','5.0'],['Xotira','64 GB'],["O'yinlar","Apple Arcade 200+ o'yin"],['Pult','Siri Remote + bosish']],
  },
};

/* ── category feature highlights ── */
const CAT_HIGHLIGHTS = {
  iPhone:     [{ icon: Zap, label: { ru:'Чип A18 Pro', en:'A18 Pro Chip', uz:'A18 Pro Chip' }, sub: { ru:'Самый быстрый в мире', en:'Fastest ever', uz:"Eng tezkor" } }, { icon: Camera, label: { ru:'Камера 48 МП', en:'48 MP Camera', uz:'48 MP Kamera' }, sub: { ru:'ProRAW · ProRes 4K', en:'ProRAW · ProRes 4K', uz:'ProRAW · ProRes 4K' } }, { icon: Battery, label: { ru:'33 ч работы', en:'33h battery', uz:'33 soat ishlash' }, sub: { ru:'MagSafe 25W зарядка', en:'MagSafe 25W charge', uz:'MagSafe 25W zaryad' } }, { icon: Lock, label: { ru:'Face ID + IP68', en:'Face ID + IP68', uz:'Face ID + IP68' }, sub: { ru:'Водозащита 6 метров', en:'Water resist 6m', uz:"6 metr suv himoyasi" } }],
  Mac:        [{ icon: Cpu, label: { ru:'M3 Pro / Max', en:'M3 Pro / Max', uz:'M3 Pro / Max' }, sub: { ru:'До 40 ядер GPU', en:'Up to 40 GPU cores', uz:'40 GPU yadrosi' } }, { icon: Monitor, label: { ru:'Liquid Retina XDR', en:'Liquid Retina XDR', uz:'Liquid Retina XDR' }, sub: { ru:'3K · ProMotion 120Hz', en:'3K · ProMotion 120Hz', uz:'3K · ProMotion 120Hz' } }, { icon: Battery, label: { ru:'До 22 ч работы', en:'Up to 22h battery', uz:'22 soatgacha' }, sub: { ru:'Заряд за 30 мин', en:'30 min fast charge', uz:'30 daqiqada zaryad' } }, { icon: Wifi, label: { ru:'Wi-Fi 6E · BT 5.3', en:'Wi-Fi 6E · BT 5.3', uz:'Wi-Fi 6E · BT 5.3' }, sub: { ru:'Thunderbolt 4 × 3', en:'Thunderbolt 4 × 3', uz:'Thunderbolt 4 × 3' } }],
  iPad:       [{ icon: Cpu, label: { ru:'Чип Apple M4', en:'Apple M4 Chip', uz:'Apple M4 Chip' }, sub: { ru:'Тоньше карандаша', en:'Thinner than pencil', uz:'Qalamdan ingichka' } }, { icon: Monitor, label: { ru:'OLED Ultra Retina', en:'OLED Ultra Retina', uz:'OLED Ultra Retina' }, sub: { ru:'1 000 000:1 контраст', en:'1,000,000:1 contrast', uz:"1 000 000:1 kontrast" } }, { icon: Camera, label: { ru:'LiDAR Scanner', en:'LiDAR Scanner', uz:'LiDAR Scanner' }, sub: { ru:'AR · 3D сканирование', en:'AR · 3D scanning', uz:'AR · 3D skanerlash' } }, { icon: Globe, label: { ru:'Wi-Fi 6E + 5G', en:'Wi-Fi 6E + 5G', uz:'Wi-Fi 6E + 5G' }, sub: { ru:'Apple Pencil Pro', en:'Apple Pencil Pro', uz:'Apple Pencil Pro' } }],
  Watch:      [{ icon: Award, label: { ru:'Ultra 2 Titanium', en:'Ultra 2 Titanium', uz:'Ultra 2 Titanium' }, sub: { ru:'MIL-STD-810H', en:'MIL-STD-810H', uz:'MIL-STD-810H' } }, { icon: Battery, label: { ru:'До 60 часов', en:'Up to 60 hours', uz:'60 soatgacha' }, sub: { ru:'GPS + LTE всегда', en:'GPS + LTE always on', uz:'GPS + LTE doim' } }, { icon: Lock, label: { ru:'ЭКГ + SpO₂', en:'ECG + SpO₂', uz:'EKG + SpO₂' }, sub: { ru:'Temperature sensor', en:'Temperature sensor', uz:'Harorat sensori' } }, { icon: Globe, label: { ru:'WR100 водозащита', en:'WR100 water resist', uz:'WR100 suv himoyasi' }, sub: { ru:'Action Button', en:'Action Button', uz:'Action Button' } }],
  AirPods:    [{ icon: Zap, label: { ru:'Чип Apple H2', en:'Apple H2 Chip', uz:'Apple H2 Chip' }, sub: { ru:'Персон. Spatial Audio', en:'Personalized Spatial', uz:'Personalized Spatial' } }, { icon: Lock, label: { ru:'Adaptive ANC', en:'Adaptive ANC', uz:'Adaptiv ANC' }, sub: { ru:'Умное шумоподавление', en:'Smart noise cancel', uz:"Aqlli shovqin kamaytirish" } }, { icon: Battery, label: { ru:'30 ч с кейсом', en:'30h with case', uz:'30 soat keys bilan' }, sub: { ru:'USB-C + MagSafe', en:'USB-C + MagSafe', uz:'USB-C + MagSafe' } }, { icon: Globe, label: { ru:'IPX4 защита', en:'IPX4 rated', uz:'IPX4 himoyalangan' }, sub: { ru:'AAC + aptX Lossless', en:'AAC + aptX Lossless', uz:'AAC + aptX Lossless' } }],
  Аксессуары:[{ icon: Award, label: { ru:'100% Оригинал', en:'100% Original', uz:'100% Original' }, sub: { ru:'Авторизованный Apple', en:'Authorized Apple', uz:"Vakolatli Apple" } }, { icon: Truck, label: { ru:'Быстрая доставка', en:'Fast delivery', uz:'Tez yetkazish' }, sub: { ru:'1–2 дня Ташкент', en:'1–2 days Tashkent', uz:'1–2 kun Toshkent' } }, { icon: Shield, label: { ru:'1 год гарантии', en:'1 year warranty', uz:"1 yil kafolat" }, sub: { ru:'Apple Care', en:'Apple Care', uz:'Apple Care' } }, { icon: RotateCcw, label: { ru:'14 дней возврат', en:'14-day return', uz:'14 kun qaytarish' }, sub: { ru:'Без вопросов', en:'No questions asked', uz:'Savolsiz' } }],
  TV:         [{ icon: Monitor, label: { ru:'4K HDR Dolby', en:'4K HDR Dolby', uz:'4K HDR Dolby' }, sub: { ru:'Dolby Atmos звук', en:'Dolby Atmos audio', uz:'Dolby Atmos ovoz' } }, { icon: Cpu, label: { ru:'A15 Bionic', en:'A15 Bionic', uz:'A15 Bionic' }, sub: { ru:'6 ядер · 5 нм', en:'6 cores · 5nm', uz:'6 yadro · 5nm' } }, { icon: Globe, label: { ru:'Apple Arcade', en:'Apple Arcade', uz:'Apple Arcade' }, sub: { ru:'200+ игр', en:'200+ games', uz:"200+ o'yin" } }, { icon: Wifi, label: { ru:'Wi-Fi 6 · BT 5.0', en:'Wi-Fi 6 · BT 5.0', uz:'Wi-Fi 6 · BT 5.0' } }],
};

/* ── gallery images per category ── */
const CAT_GALLERY = {
  iPhone:     ['https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-16-pro-max-1.jpg','https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-16-pro-1.jpg','https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-16-2.jpg','https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-15-pro-1.jpg'],
  Mac:        ['https://cdn.dummyjson.com/product-images/6/1.jpg','https://cdn.dummyjson.com/product-images/6/2.jpg','https://cdn.dummyjson.com/product-images/6/3.jpg','https://cdn.dummyjson.com/product-images/6/4.jpg'],
  iPad:       ['https://fdn2.gsmarena.com/vv/pics/apple/apple-ipad-pro-13-2024-1.jpg','https://fdn2.gsmarena.com/vv/pics/apple/apple-ipad-pro-11-2024-1.jpg','https://fdn2.gsmarena.com/vv/pics/apple/apple-ipad-air-13-2024-1.jpg','https://fdn2.gsmarena.com/vv/pics/apple/apple-ipad-mini-7-2024-1.jpg'],
  Watch:      ['https://fdn2.gsmarena.com/vv/pics/apple/apple-watch-ultra-2-1.jpg','https://fdn2.gsmarena.com/vv/pics/apple/apple-watch-series-10-3.jpg','https://fdn2.gsmarena.com/vv/pics/apple/apple-watch-series-9-1.jpg','https://fdn2.gsmarena.com/vv/pics/apple/apple-watch-se-2022-1.jpg'],
  AirPods:    ['https://fdn2.gsmarena.com/vv/pics/apple/apple-airpods-pro-2-1.jpg','https://fdn2.gsmarena.com/vv/pics/apple/apple-airpods-4-1.jpg','https://fdn2.gsmarena.com/vv/pics/apple/apple-airpods-max-usbc-1.jpg','https://fdn2.gsmarena.com/vv/pics/apple/apple-airpods-pro-2-1.jpg'],
};

/* ── floating particles ── */
function Particles({ glow }) {
  const pts = useRef(Array.from({ length: 22 }, () => ({
    l: Math.random() * 100, top: Math.random() * 100,
    s: 2 + Math.random() * 5, dur: 5 + Math.random() * 8,
    del: Math.random() * 6, op: 0.25 + Math.random() * 0.55,
  }))).current;
  return (
    <div className="pd-particles" aria-hidden="true">
      {pts.map((p, i) => (
        <span key={i} className="pd-pt" style={{
          left: `${p.l}%`, top: `${p.top}%`,
          width: p.s, height: p.s,
          background: `rgba(${glow},${p.op})`,
          boxShadow: `0 0 ${p.s * 2}px rgba(${glow},0.7)`,
          animationDuration: `${p.dur}s`,
          animationDelay: `${p.del}s`,
        }} />
      ))}
    </div>
  );
}

/* ── lightbox ── */
function Lightbox({ src, alt, onClose }) {
  useEffect(() => {
    const esc = e => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, []);
  return (
    <div className="pd-lightbox" onClick={onClose}>
      <button className="pd-lb-close" onClick={onClose}><X size={22} /></button>
      <img src={src} alt={alt} className="pd-lb-img" onClick={e => e.stopPropagation()} />
    </div>
  );
}

/* ── star rating ── */
function Stars({ n = 5, accent }) {
  return (
    <div style={{ display: 'flex', gap: 2 }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} size={14}
          fill={i < n ? accent : 'none'}
          color={i < n ? accent : 'rgba(255,255,255,0.25)'}
          strokeWidth={1.5}
        />
      ))}
    </div>
  );
}

/* ── image carousel ── */
function ImageCarousel({ images, productImage, productName, accent, onLightbox }) {
  const [cur, setCur] = useState(0);
  const allImgs = [productImage, ...images.filter(u => u !== productImage)].slice(0, 5);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center', width: '100%' }}>
      {/* main image */}
      <div style={{
        width: '100%', maxWidth: 520, height: 380, background: 'rgba(255,255,255,0.04)',
        borderRadius: 24, border: '1px solid rgba(255,255,255,0.08)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        overflow: 'hidden', position: 'relative', cursor: 'zoom-in',
        boxShadow: `0 0 60px rgba(${accent.replace('#','').match(/../g)?.map(h=>parseInt(h,16)).join(',') || '41,151,255'},0.15)`,
      }} onClick={() => onLightbox(allImgs[cur])}>
        <img
          key={cur}
          src={allImgs[cur]}
          alt={productName}
          style={{
            maxHeight: 340, maxWidth: '92%', objectFit: 'contain',
            animation: 'carouselIn 0.35s cubic-bezier(0.34,1.56,0.64,1) both',
            filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.5))',
          }}
          onError={e => { e.target.src = productImage; }}
        />
        <div style={{
          position: 'absolute', bottom: 12, right: 12,
          background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)',
          borderRadius: 8, padding: '5px 10px', display: 'flex', alignItems: 'center', gap: 5,
          color: 'rgba(255,255,255,0.7)', fontSize: 12,
        }}>
          <ZoomIn size={13} />
          {cur + 1} / {allImgs.length}
        </div>
        {/* arrows */}
        {allImgs.length > 1 && cur > 0 && (
          <button onClick={e => { e.stopPropagation(); setCur(c => c - 1); }} style={{
            position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
            background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255,255,255,0.15)', borderRadius: '50%',
            width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', cursor: 'pointer', transition: 'all .2s',
          }}><ChevronLeft size={18} /></button>
        )}
        {allImgs.length > 1 && cur < allImgs.length - 1 && (
          <button onClick={e => { e.stopPropagation(); setCur(c => c + 1); }} style={{
            position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
            background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255,255,255,0.15)', borderRadius: '50%',
            width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', cursor: 'pointer', transition: 'all .2s',
          }}><ChevronRight size={18} /></button>
        )}
      </div>
      {/* thumbnails */}
      {allImgs.length > 1 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          {allImgs.map((img, i) => (
            <button key={i} onClick={() => setCur(i)} style={{
              width: 64, height: 64, borderRadius: 12, overflow: 'hidden',
              border: `2px solid ${cur === i ? accent : 'rgba(255,255,255,0.1)'}`,
              background: 'rgba(255,255,255,0.05)', cursor: 'pointer', padding: 4,
              transition: 'all 0.2s', transform: cur === i ? 'scale(1.08)' : 'scale(1)',
              boxShadow: cur === i ? `0 0 16px rgba(41,151,255,0.4)` : 'none',
            }}>
              <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                onError={e => e.target.style.display='none'} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── inline edit modal ── */
function InlineEditModal({ product, onSave, onClose }) {
  const [form, setForm] = useState({
    name: product.name, price: product.price, description: product.description,
    stock: product.stock, category: product.category,
  });
  const { lang } = useStore();

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ width: 500, maxWidth: '96vw', maxHeight: '90vh', overflowY: 'auto', borderRadius: 20 }}>
        <button className="icon-btn" style={{ position: 'absolute', top: 16, right: 16 }} onClick={onClose}><X size={18} /></button>
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>✏️ {lang === 'en' ? 'Edit Product' : lang === 'uz' ? 'Mahsulotni tahrirlash' : 'Редактировать товар'}</h2>
        <div className="form-group">
          <label className="form-label">{lang === 'en' ? 'Name' : 'Название'}</label>
          <input className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="form-group">
            <label className="form-label">{lang === 'en' ? 'Price ($)' : 'Цена ($)'}</label>
            <input className="form-input" type="number" value={form.price} onChange={e => setForm({...form, price: e.target.value})} />
          </div>
          <div className="form-group">
            <label className="form-label">{lang === 'en' ? 'Stock' : 'Остаток'}</label>
            <input className="form-input" type="number" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})} />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">{lang === 'en' ? 'Description' : 'Описание'}</label>
          <textarea className="contact-textarea" style={{ minHeight: 80 }} value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
          <button className="btn-primary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
            onClick={() => { onSave({ ...form, price: Number(form.price), stock: Number(form.stock) }); onClose(); }}>
            <Save size={15} /> {lang === 'en' ? 'Save' : 'Сохранить'}
          </button>
          <button className="btn-secondary" style={{ flex: 1, margin: 0 }} onClick={onClose}>
            {lang === 'en' ? 'Cancel' : 'Отмена'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ProductDetail({ onToast }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, addToCart, updateProduct, user, lang } = useStore();
  const t = translations[lang];

  const product = products.find(p => p.id === Number(id));
  const theme = product ? (THEME[product.category] || THEME.Аксессуары) : THEME.iPhone;
  const langSpecs = CAT_SPECS[lang] || CAT_SPECS.ru;
  const specs = product ? (langSpecs[product.category] || langSpecs.Аксессуары) : [];
  const highlights = product ? (CAT_HIGHLIGHTS[product.category] || CAT_HIGHLIGHTS.Аксессуары) : [];
  const galleryImgs = product ? (CAT_GALLERY[product.category] || []) : [];

  const [ready, setReady] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState(null);
  const [liked, setLiked] = useState(false);
  const [adding, setAdding] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [editing, setEditing] = useState(false);
  const [imgErr, setImgErr] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const heroRef = useRef();
  const revealRefs = useRef([]);
  const addRevealRef = useCallback(el => { if (el) revealRefs.current.push(el); }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    revealRefs.current = [];
    setImgErr(false);
    setReady(false);
    const tm = setTimeout(() => setReady(true), 60);
    return () => clearTimeout(tm);
  }, [id]);

  useEffect(() => {
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); }),
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );
    revealRefs.current.forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, [ready, product]);

  const onMouseMove = useCallback(e => {
    const r = heroRef.current?.getBoundingClientRect();
    if (!r) return;
    setTilt({ x: ((e.clientY - r.top - r.height / 2) / r.height) * -12, y: ((e.clientX - r.left - r.width / 2) / r.width) * 12 });
  }, []);
  const onMouseLeave = useCallback(() => setTilt({ x: 0, y: 0 }), []);

  const handleAddToCart = () => {
    setAdding(true);
    addToCart(product);
    onToast?.(`${product.name} ${lang === 'en' ? 'added to cart' : lang === 'uz' ? "savatga qo'shildi" : 'добавлен в корзину'}`);
    setTimeout(() => setAdding(false), 1400);
  };

  const related = product
    ? products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4)
    : [];

  const svgFallback = product ? getProductImage(product) : '';
  const imgSrc = (!product?.image || imgErr) ? svgFallback : product.image;

  if (!product) {
    return (
      <div className="page-wrapper" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#000' }}>
        <div style={{ textAlign: 'center', color: '#fff' }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>🔍</div>
          <p style={{ fontSize: 22, marginBottom: 24, color: 'rgba(255,255,255,0.6)' }}>
            {lang === 'en' ? 'Product not found' : lang === 'uz' ? 'Mahsulot topilmadi' : 'Товар не найден'}
          </p>
          <button className="pd-btn-primary" onClick={() => navigate('/store')}>← {lang === 'en' ? 'Store' : lang === 'uz' ? "Do'kon" : 'Магазин'}</button>
        </div>
      </div>
    );
  }

  const tabLabels = {
    overview: { ru: 'Обзор',         en: 'Overview',  uz: "Umumiy" },
    specs:    { ru: 'Характеристики', en: 'Specs',     uz: 'Texnik' },
    gallery:  { ru: 'Галерея',        en: 'Gallery',   uz: 'Galereya' },
    info:     { ru: 'Информация',     en: 'Info',      uz: 'Haqida' },
  };

  return (
    <div className="pd-root" style={{ '--accent': theme.accent, '--glow': theme.glow, '--dark': theme.dark, '--mid': theme.mid }}>
      <style>{`
        @keyframes carouselIn {
          from { opacity: 0; transform: scale(0.94) translateY(10px); }
          to   { opacity: 1; transform: scale(1)    translateY(0); }
        }
        @keyframes highlightIn {
          from { opacity: 0; transform: translateX(-20px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes specIn {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .pd-highlight-card {
          animation: highlightIn 0.5s ease both;
        }
        .pd-spec-card-new {
          animation: specIn 0.4s ease both;
        }
        .pd-gallery-thumb:hover { transform: scale(1.06); border-color: var(--accent) !important; }
      `}</style>

      {/* ══════ HERO ══════ */}
      <section ref={heroRef} className="pd-hero" onMouseMove={onMouseMove} onMouseLeave={onMouseLeave}>
        <Particles glow={theme.glow} />
        <div className="pd-hero-mesh" />

        <button className={`pd-back ${ready ? 'pd-in' : ''}`} onClick={() => navigate(-1)}>
          <ChevronLeft size={16} />
          {lang === 'en' ? 'Back' : lang === 'uz' ? 'Orqaga' : 'Назад'}
        </button>

        <button className={`pd-like ${ready ? 'pd-in' : ''} ${liked ? 'liked' : ''}`} onClick={() => setLiked(!liked)}>
          <Heart size={18} fill={liked ? '#ff375f' : 'none'} color={liked ? '#ff375f' : 'rgba(255,255,255,0.5)'} />
        </button>

        {/* Admin edit button */}
        {user?.role === 'admin' && (
          <button onClick={() => setEditing(true)} style={{
            position: 'absolute', top: 80, right: 24, zIndex: 30,
            background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.2)', borderRadius: 12,
            color: '#fff', padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 6,
            cursor: 'pointer', fontSize: 13, fontWeight: 600, transition: 'all .2s',
          }}>
            <Pencil size={14} /> {lang === 'en' ? 'Edit' : lang === 'uz' ? 'Tahrirlash' : 'Изменить'}
          </button>
        )}

        <div className="pd-hero-inner">
          {/* ── IMAGE with carousel ── */}
          <div className={`pd-img-side ${ready ? 'pd-in' : ''}`}>
            <div className="pd-img-tilt" style={{ transform: `perspective(800px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}>
              <div className="pd-img-glow" />
              <ImageCarousel
                images={galleryImgs}
                productImage={imgSrc}
                productName={product.name}
                accent={theme.accent}
                onLightbox={src => setLightboxSrc(src)}
              />
            </div>
            <div className="pd-cat-pill">{product.category}</div>
          </div>

          {/* ── INFO ── */}
          <div className={`pd-info-side ${ready ? 'pd-in' : ''}`}>
            <div className="pd-rating-row">
              <Stars n={5} accent={theme.accent} />
              <span className="pd-rating-count">4.9 · 2 841 {lang === 'en' ? 'reviews' : lang === 'uz' ? 'sharh' : 'отзывов'}</span>
            </div>

            <h1 className="pd-title">{product.name}</h1>
            <p className="pd-desc">{product.description}</p>

            <div className="pd-price-block">
              <span className="pd-price">${product.price.toLocaleString()}</span>
              <span className="pd-price-mo">
                {lang === 'en' ? `or $${Math.round(product.price/12)}/mo`
                  : lang === 'uz' ? `yoki $${Math.round(product.price/12)}/oy`
                  : `или $${Math.round(product.price/12)}/мес.`}
              </span>
            </div>

            <div className="pd-stock-row">
              <span className={`pd-stock-dot ${product.stock > 0 ? 'green' : 'red'}`} />
              <span className="pd-stock-txt">
                {product.stock > 0
                  ? (lang === 'en' ? `In stock · ${product.stock} pcs` : lang === 'uz' ? `Mavjud · ${product.stock} dona` : `В наличии · ${product.stock} шт.`)
                  : (lang === 'en' ? 'Out of stock' : lang === 'uz' ? 'Mavjud emas' : 'Нет в наличии')}
              </span>
            </div>

            <div className="pd-cta">
              <button className={`pd-btn-primary ${adding ? 'adding' : ''}`} onClick={handleAddToCart} disabled={adding}>
                {adding
                  ? <><Check size={18} /> {lang === 'en' ? 'Added!' : lang === 'uz' ? "Qo'shildi!" : 'Добавлено!'}</>
                  : <><ShoppingCart size={18} /> {lang === 'en' ? 'Add to Cart' : lang === 'uz' ? 'Savatga' : 'В корзину'}</>
                }
              </button>
              <button className="pd-btn-secondary" onClick={() => { addToCart(product); navigate('/checkout'); }}>
                {lang === 'en' ? 'Buy Now' : lang === 'uz' ? 'Sotib olish' : 'Купить сейчас'}
              </button>
            </div>

            <div className="pd-trust">
              <div className="pd-trust-item"><Shield size={15} /><span>{lang === 'en' ? '1-Year Warranty' : lang === 'uz' ? '1 yil kafolat' : '1 год гарантии'}</span></div>
              <div className="pd-trust-item"><Truck size={15} /><span>{lang === 'en' ? 'Fast Delivery' : lang === 'uz' ? 'Tez yetkazish' : 'Быстрая доставка'}</span></div>
              <div className="pd-trust-item"><RotateCcw size={15} /><span>{lang === 'en' ? '14-Day Return' : lang === 'uz' ? '14 kun qaytarish' : '14 дней возврат'}</span></div>
              <div className="pd-trust-item"><Package size={15} /><span>{lang === 'en' ? 'Original' : lang === 'uz' ? 'Original' : '100% оригинал'}</span></div>
            </div>
          </div>
        </div>

        <div className={`pd-scroll-ind ${ready ? 'pd-in' : ''}`}>
          <div className="pd-scroll-track"><div className="pd-scroll-thumb" /></div>
        </div>
      </section>

      {/* ══════ KEY HIGHLIGHTS STRIP ══════ */}
      <section style={{
        background: 'linear-gradient(135deg, var(--dark) 0%, var(--mid) 100%)',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        padding: '40px 24px',
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 20 }}>
          {highlights.map((h, i) => {
            const Icon = h.icon;
            return (
              <div key={i} className="pd-highlight-card" style={{
                animationDelay: `${i * 0.1}s`,
                display: 'flex', alignItems: 'center', gap: 16,
                background: 'rgba(255,255,255,0.04)', borderRadius: 16,
                border: '1px solid rgba(255,255,255,0.07)', padding: '18px 20px',
                transition: 'all .3s',
              }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 14, flexShrink: 0,
                  background: `rgba(${theme.glow}, 0.15)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: `0 0 20px rgba(${theme.glow},0.2)`,
                }}>
                  <Icon size={22} color={theme.accent} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: '#fff', marginBottom: 2 }}>
                    {h.label[lang] || h.label.ru}
                  </div>
                  {h.sub && <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>{h.sub[lang] || h.sub.ru}</div>}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ══════ TABS ══════ */}
      <div className="pd-tabs-wrap" ref={addRevealRef}>
        <div className="pd-reveal">
          <div className="pd-tabs">
            {['overview','specs','gallery','info'].map(tid => (
              <button key={tid} className={`pd-tab ${activeTab === tid ? 'active' : ''}`} onClick={() => setActiveTab(tid)}>
                {tabLabels[tid][lang]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ══════ OVERVIEW TAB ══════ */}
      {activeTab === 'overview' && (
        <section className="pd-section pd-overview">
          {/* tagline */}
          <div ref={addRevealRef} className="pd-reveal pd-tagline-block">
            <div className="pd-tagline">
              {product.category === 'iPhone' && (lang==='en' ? <>Built to<br/><em>Amaze.</em></> : lang==='uz' ? <>Hayratlantirishga<br/><em>yaratilgan.</em></> : <>Создан,<br /><em>чтобы&nbsp;поражать.</em></>)}
              {product.category === 'Mac'    && (lang==='en' ? <>Performance.<br/><em>Reimagined.</em></> : lang==='uz' ? <>Unumdorlik.<br/><em>Qayta ko'rib chiqilgan.</em></> : <>Производительность.<br /><em>Переосмыслена.</em></>)}
              {product.category === 'iPad'   && (lang==='en' ? <>Impossibly thin.<br/><em>Impossibly powerful.</em></> : lang==='uz' ? <>Imkonsiz ingichka.<br/><em>Imkonsiz kuchli.</em></> : <>Невозможно тонкий.<br /><em>Невозможно мощный.</em></>)}
              {product.category === 'Watch'  && (lang==='en' ? <>Your most<br/><em>personal companion.</em></> : lang==='uz' ? <>Eng shaxsiy<br/><em>hamrohingiz.</em></> : <>Ваш самый<br /><em>личный&nbsp;компаньон.</em></>)}
              {product.category === 'AirPods'&& (lang==='en' ? <>Sound you<br/><em>can feel.</em></> : lang==='uz' ? <>His qiladigan<br/><em>ovoz.</em></> : <>Звук,<br /><em>который&nbsp;ты&nbsp;чувствуешь.</em></>)}
              {!['iPhone','Mac','iPad','Watch','AirPods'].includes(product.category) && (lang==='en' ? <>Made by Apple.<br/><em>For you.</em></> : lang==='uz' ? <>Apple tomonidan.<br/><em>Siz uchun.</em></> : <>Сделано Apple.<br /><em>Для&nbsp;вас.</em></>)}
            </div>
          </div>

          {/* Apple-style big feature sections */}
          <div style={{ maxWidth: 1100, margin: '0 auto' }}>
            {/* Feature 1: Performance */}
            <div ref={addRevealRef} className="pd-reveal" style={{
              display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))',
              gap: 0, marginBottom: 2, borderRadius: 24, overflow: 'hidden',
            }}>
              <div style={{
                background: 'linear-gradient(135deg,#1a1a2e,#16213e)',
                padding: '60px 48px', display: 'flex', flexDirection: 'column', justifyContent: 'center',
              }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: theme.accent, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 12 }}>01</div>
                <h2 style={{ fontSize: 'clamp(28px,4vw,48px)', fontWeight: 800, color: '#fff', marginBottom: 16, lineHeight: 1.15 }}>
                  {lang==='en' ? <>Blazing<br/>Performance</> : lang==='uz' ? <>Tezkor<br/>unumdorlik</> : <>Молниеносная<br/>производительность</>}
                </h2>
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 16, lineHeight: 1.6, maxWidth: 360 }}>
                  {lang==='en' ? "Apple's custom silicon delivers industry-leading performance that's incredibly power-efficient. Everything happens instantly." : lang==='uz' ? "Apple'ning maxsus kremniyli protsessori sanoatda yetakchi unumdorlikni ta'minlaydi. Hamma narsa bir zumda ishlaydi." : 'Собственные чипы Apple обеспечивают ведущую в отрасли производительность с невероятной энергоэффективностью. Всё работает мгновенно.'}
                </p>
                <div style={{ marginTop: 32, display: 'flex', gap: 32 }}>
                  <div>
                    <div style={{ fontSize: 36, fontWeight: 800, color: theme.accent }}>2×</div>
                    <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>{lang==='en'?'faster CPU':lang==='uz'?"tez protsessor":'быстрее CPU'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 36, fontWeight: 800, color: theme.accent }}>3×</div>
                    <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>{lang==='en'?'faster GPU':lang==='uz'?'tez GPU':'быстрее GPU'}</div>
                  </div>
                </div>
              </div>
              <div style={{ background: `linear-gradient(135deg, rgba(${theme.glow},0.15), rgba(${theme.glow},0.05))`, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40, minHeight: 300 }}>
                <img src={imgSrc} alt={product.name} style={{ maxHeight: 260, maxWidth: '100%', objectFit: 'contain', filter: 'drop-shadow(0 30px 60px rgba(0,0,0,0.5))' }} onError={e=>e.target.style.display='none'} />
              </div>
            </div>

            {/* Feature 2: Camera / Design */}
            <div ref={addRevealRef} className="pd-reveal" style={{
              display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))',
              gap: 0, marginTop: 2, borderRadius: 24, overflow: 'hidden',
            }}>
              <div style={{ background: `linear-gradient(135deg, rgba(${theme.glow},0.12), rgba(${theme.glow},0.03))`, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40, minHeight: 300, order: -1 }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 96, fontWeight: 900, color: theme.accent, lineHeight: 1, marginBottom: 8 }}>
                    {product.category === 'iPhone' ? '48' : product.category === 'Mac' ? 'M3' : product.category === 'iPad' ? 'M4' : product.category === 'Watch' ? '60h' : product.category === 'AirPods' ? 'H2' : '4K'}
                  </div>
                  <div style={{ fontSize: 18, color: 'rgba(255,255,255,0.5)', fontWeight: 500 }}>
                    {product.category === 'iPhone' ? 'Megapixels' : product.category === 'Mac' ? 'Chip' : product.category === 'iPad' ? 'Chip' : product.category === 'Watch' ? 'Battery' : product.category === 'AirPods' ? 'Chip' : 'Video'}
                  </div>
                </div>
              </div>
              <div style={{ background: 'linear-gradient(135deg,#0d1117,#1a1a2e)', padding: '60px 48px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: theme.accent, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 12 }}>02</div>
                <h2 style={{ fontSize: 'clamp(28px,4vw,48px)', fontWeight: 800, color: '#fff', marginBottom: 16, lineHeight: 1.15 }}>
                  {product.category === 'iPhone' ? (lang==='en'?<>Pro<br/>Camera System</>:lang==='uz'?<>Pro<br/>kamera tizimi</>:<>Про<br/>система камер</>) :
                   product.category === 'Mac' ? (lang==='en'?<>Stunning<br/>Display</>:lang==='uz'?<>Ajoyib<br/>ekran</>:<>Потрясающий<br/>дисплей</>) :
                   product.category === 'Watch' ? (lang==='en'?<>Health<br/>Reimagined</>:lang==='uz'?<>Salomatlik<br/>qayta ko'rildi</>:<>Здоровье<br/>переосмыслено</>) :
                   (lang==='en'?<>Designed<br/>for Life</>:lang==='uz'?<>Hayot<br/>uchun yaratilgan</>:<>Создан<br/>для жизни</>)}
                </h2>
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 16, lineHeight: 1.6, maxWidth: 360 }}>
                  {product.category === 'iPhone'
                    ? (lang==='en'?'A revolutionary camera system. Capture stunning photos and videos in any light.':lang==='uz'?"Inqilobiy kamera tizimi. Istalgan yoritgichda ajoyib fotosuratlar va videolar oling.":'Революционная система камер. Снимайте потрясающие фото и видео при любом освещении.')
                    : (lang==='en'?'An extraordinary display that brings your work and content to life with exceptional detail.':lang==='uz'?"Ishingizni va kontentingizni hayratlanarli tafsilot bilan jonlantiruvchi ajoyib ekran.":'Выдающийся дисплей, который оживляет вашу работу и контент с исключительной детализацией.')}
                </p>
              </div>
            </div>

            {/* Feature 3: Privacy / Battery */}
            <div ref={addRevealRef} className="pd-reveal" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 16, marginTop: 16 }}>
              {[
                {
                  icon: '🔒',
                  title: lang==='en'?'Privacy by Design':lang==='uz'?"Dizayn bo'yicha maxfiylik":'Конфиденциальность в основе',
                  body: lang==='en'?"Your data stays yours. End-to-end encryption, Secure Enclave, zero ads.":lang==='uz'?"Ma'lumotlaringiz faqat sizniki. Uchidan-uchiga shifrlash, Secure Enclave, reklama yo'q.":'Ваши данные остаются вашими. Сквозное шифрование, Secure Enclave, никакой рекламы.',
                  num: '100%', numLabel: lang==='en'?'Private':lang==='uz'?'Maxfiy':'Приватно',
                },
                {
                  icon: '🌱',
                  title: lang==='en'?'Built for the Planet':lang==='uz'?'Sayyora uchun yaratilgan':'Создан для планеты',
                  body: lang==='en'?'Carbon neutral by 2030. Recycled materials throughout. Every Apple device is built to last.':lang==='uz'?"2030 yilga kelib uglerod neytral. Qayta ishlangan materiallar. Har bir Apple qurilmasi uzoq xizmat qilish uchun yaratilgan.":'Углеродная нейтральность к 2030. Переработанные материалы. Каждое устройство Apple создано для долгой службы.',
                  num: '2030', numLabel: lang==='en'?'Carbon Neutral':lang==='uz'?'Uglerod neytral':'Карбон-нейтральн.',
                },
              ].map((f, i) => (
                <div key={i} style={{
                  background: 'linear-gradient(135deg,#111,#1c1c2e)', borderRadius: 24,
                  padding: '40px 36px', border: '1px solid rgba(255,255,255,0.06)',
                }}>
                  <div style={{ fontSize: 40, marginBottom: 16 }}>{f.icon}</div>
                  <div style={{ fontSize: 42, fontWeight: 900, color: theme.accent, marginBottom: 4 }}>{f.num}</div>
                  <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', marginBottom: 20 }}>{f.numLabel}</div>
                  <h3 style={{ fontSize: 22, fontWeight: 700, color: '#fff', marginBottom: 12 }}>{f.title}</h3>
                  <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 15, lineHeight: 1.6 }}>{f.body}</p>
                </div>
              ))}
            </div>
          </div>

          {/* showcase */}
          <div ref={addRevealRef} className="pd-reveal pd-showcase-block">
            <div className="pd-showcase-img-wrap">
              <img src={imgSrc} alt={product.name} className="pd-showcase-img" onError={() => {}} />
              <div className="pd-showcase-overlay" />
            </div>
            <div className="pd-showcase-copy">
              <h2>{product.name}</h2>
              <p>{product.description}</p>
              <button className="pd-btn-primary" onClick={handleAddToCart}>
                <ShoppingCart size={16} />
                {lang === 'en' ? 'Add to Cart' : lang === 'uz' ? 'Savatga' : 'В корзину'}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ══════ SPECS TAB ══════ */}
      {activeTab === 'specs' && (
        <section className="pd-section">
          <div ref={addRevealRef} className="pd-reveal">
            <h2 className="pd-sec-title">{t.product?.specs || 'Specifications'}</h2>
          </div>
          <div className="pd-specs-grid">
            {specs.map(([label, value], i) => (
              <div key={i} ref={addRevealRef} className="pd-reveal pd-spec-card pd-spec-card-new" style={{ '--delay': `${i * 50}ms`, animationDelay: `${i * 0.05}s` }}>
                <span className="pd-spec-label">{label}</span>
                <span className="pd-spec-value">{value}</span>
              </div>
            ))}
          </div>
          <div ref={addRevealRef} className="pd-reveal pd-info-table">
            {[
              [lang==='en'?'Model':lang==='uz'?'Model':'Модель', product.name],
              [lang==='en'?'Category':lang==='uz'?'Kategoriya':'Категория', product.category],
              [lang==='en'?'Price':lang==='uz'?'Narx':'Цена', `$${product.price.toLocaleString()}`],
              [lang==='en'?'Monthly':lang==='uz'?"Oylik to'lov":'Ежемесячно', `$${Math.round(product.price/12)}/mo`],
              [lang==='en'?'In Stock':lang==='uz'?'Mavjud':'Склад', `${product.stock} ${lang==='en'?'pcs':lang==='uz'?'dona':'шт.'}`],
              [lang==='en'?'Warranty':lang==='uz'?'Kafolat':'Гарантия', lang==='en'?'1 Year Official Apple':lang==='uz'?"1 yil rasmiy Apple kafolati":'1 год официальная Apple'],
              [lang==='en'?'Delivery (City)':lang==='uz'?'Yetkazish (Shahar)':'Доставка (Город)', lang==='en'?'1–2 business days':lang==='uz'?'1–2 ish kuni':'1–2 рабочих дня'],
              [lang==='en'?'Delivery (Country)':lang==='uz'?'Yetkazish (Mamlakat)':'Доставка (Страна)', lang==='en'?'3–5 business days':lang==='uz'?'3–5 ish kuni':'3–5 рабочих дней'],
              [lang==='en'?'Return Policy':lang==='uz'?'Qaytarish':'Возврат', lang==='en'?'14 days exchange/return':lang==='uz'?'14 kun almashtirish/qaytarish':'14 дней обмен/возврат'],
              [lang==='en'?'Payment':lang==='uz'?"To'lov":'Оплата', lang==='en'?'Cash, Card, Online':lang==='uz'?'Naqd, Karta, Online':'Наличные, Карта, Online'],
            ].map(([k, v], i) => (
              <div key={i} className="pd-info-row">
                <span className="pd-info-key">{k}</span>
                <span className="pd-info-val">{v}</span>
              </div>
            ))}
          </div>
          {/* delivery/warranty badges */}
          <div ref={addRevealRef} className="pd-reveal" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))', gap:16, marginTop:32 }}>
            {[
              { icon:'🚚', label: t.product?.free_delivery||'Free Delivery', sub: lang==='en'?'Orders from $100':lang==='uz'?"$100 dan buyurtmalar":'Заказы от $100' },
              { icon:'🏅', label: t.product?.official||'Official Store', sub: lang==='en'?'Authorized by Apple':lang==='uz'?"Apple tomonidan vakolatli":'Авторизован Apple' },
              { icon:'✅', label: t.product?.authentic||'Authentic', sub: lang==='en'?'100% original products':lang==='uz'?'100% original mahsulotlar':'100% оригинальные товары' },
              { icon:'💬', label: t.product?.support||'24/7 Support', sub: lang==='en'?'WhatsApp always online':lang==='uz'?'WhatsApp doim mavjud':'WhatsApp всегда онлайн' },
            ].map((b,i) => (
              <div key={i} style={{ background:'rgba(255,255,255,0.04)', borderRadius:16, padding:'16px 18px', display:'flex', alignItems:'center', gap:12, border:'1px solid rgba(255,255,255,0.07)' }}>
                <span style={{ fontSize:28 }}>{b.icon}</span>
                <div>
                  <div style={{ fontWeight:700, fontSize:14, color:'#fff' }}>{b.label}</div>
                  <div style={{ fontSize:12, color:'rgba(255,255,255,0.4)' }}>{b.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ══════ GALLERY TAB ══════ */}
      {activeTab === 'gallery' && (
        <section className="pd-section">
          <div ref={addRevealRef} className="pd-reveal">
            <h2 className="pd-sec-title">{lang==='en'?'Photo Gallery':lang==='uz'?'Foto galereya':'Фотогалерея'}</h2>
            <p style={{ color:'rgba(255,255,255,0.5)', marginBottom:40, fontSize:16 }}>
              {lang==='en'?'Click any image to view full size':lang==='uz'?'Kattalashtirish uchun rasmni bosing':'Нажмите на изображение для просмотра'}
            </p>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))', gap:16 }}>
            {[imgSrc, ...galleryImgs].filter(Boolean).map((src, i) => (
              <div key={i} ref={addRevealRef} className="pd-reveal" style={{ animationDelay:`${i*0.07}s` }}>
                <div onClick={() => setLightboxSrc(src)} style={{
                  background:'rgba(255,255,255,0.04)', borderRadius:20, overflow:'hidden',
                  border:'1px solid rgba(255,255,255,0.08)', cursor:'zoom-in',
                  height:220, display:'flex', alignItems:'center', justifyContent:'center',
                  transition:'all .3s', position:'relative',
                }}>
                  <img src={src} alt={product.name} style={{ maxHeight:200, maxWidth:'90%', objectFit:'contain', transition:'transform .4s' }}
                    onError={e => e.target.style.display='none'} />
                  <div style={{
                    position:'absolute', inset:0, background:'rgba(0,0,0,0)', display:'flex',
                    alignItems:'center', justifyContent:'center', transition:'background .2s',
                  }} onMouseEnter={e => e.currentTarget.style.background='rgba(0,0,0,0.3)'}
                    onMouseLeave={e => e.currentTarget.style.background='rgba(0,0,0,0)'}>
                    <ZoomIn size={28} color="#fff" style={{ opacity:0.8 }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ══════ INFO TAB ══════ */}
      {activeTab === 'info' && (
        <section className="pd-section">
          <div ref={addRevealRef} className="pd-reveal">
            <h2 className="pd-sec-title">{lang==='en'?'Why Choose Apple?':lang==='uz'?"Nega Apple?":'Почему Apple?'}</h2>
          </div>
          {[
            { icon:'🏆', t:lang==='en'?"World's Best":lang==='uz'?"Dunyodagi eng yaxshi":'Лучший в мире', b:lang==='en'?'Apple consistently ranks #1 in customer satisfaction worldwide. Trusted by over 2 billion active devices.':lang==='uz'?"Apple mijozlar mamnuniyati bo'yicha 1-o'rinda. 2 milliarddan ortiq faol qurilmalar.":'Apple постоянно занимает 1-е место по удовлетворённости клиентов.' },
            { icon:'🔧', t:lang==='en'?'Ecosystem':lang==='uz'?'Ekosistema':'Экосистема', b:lang==='en'?'All Apple devices work seamlessly together. AirDrop, Handoff, Universal Clipboard and more.':lang==='uz'?"Barcha Apple qurilmalari muammosiz birgalikda ishlaydi. AirDrop, Handoff va ko'proq.":'Все устройства Apple работают бесшовно. AirDrop, Handoff, Universal Clipboard.' },
            { icon:'♻️', t:lang==='en'?'Sustainable':lang==='uz'?'Ekologik':'Экологично', b:lang==='en'?'100% recycled aluminium. Responsible manufacturing from mine to market.':lang==='uz'?"100% qayta ishlangan alyuminiy. Mas'uliyatli ishlab chiqarish.":'100% переработанный алюминий. Ответственное производство.' },
            { icon:'🛡', t:lang==='en'?'Security':lang==='uz'?'Xavfsizlik':'Безопасность', b:lang==='en'?'End-to-end encryption, Secure Enclave, zero ads. Your data stays yours.':lang==="uz"?"Uchidan-uchiga shifrlash. Ma'lumotlaringiz faqat sizniki.":'Сквозное шифрование, Secure Enclave, без рекламы.' },
            { icon:'🇺🇿', t:lang==='en'?'Official in Uzbekistan':lang==='uz'?"O'zbekistonda rasmiy":'Официально в Узбекистане', b:lang==='en'?'Authorized Apple products in Tashkent. Fast delivery across Uzbekistan. WhatsApp support 24/7.':lang==='uz'?"Toshkentda vakolatli Apple mahsulotlari. O'zbekiston bo'ylab tez yetkazib berish.":'Авторизованные Apple продукты в Ташкенте. Быстрая доставка по Узбекистану. Поддержка 24/7.' },
          ].map((item, i) => (
            <div key={i} ref={addRevealRef} className="pd-reveal pd-info-feat" style={{ '--delay': `${i * 100}ms` }}>
              <span className="pd-info-feat-icon">{item.icon}</span>
              <div>
                <h3 className="pd-info-feat-title">{item.t}</h3>
                <p className="pd-info-feat-body">{item.b}</p>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* ══════ RELATED ══════ */}
      {related.length > 0 && (
        <section className="pd-section pd-related">
          <div ref={addRevealRef} className="pd-reveal">
            <h2 className="pd-sec-title">
              {lang==='en'?'You Might Also Like':lang==='uz'?"Sizga ham yoqishi mumkin":'Вам также может понравиться'}
            </h2>
          </div>
          <div className="pd-related-grid">
            {related.map((p, i) => {
              const rSrc = p.image || getProductImage(p);
              return (
                <div key={p.id} ref={addRevealRef} className="pd-reveal pd-rel-card" style={{ '--delay': `${i * 80}ms` }}>
                  <Link to={`/product/${p.id}`} style={{ textDecoration: 'none', display: 'block' }}>
                    <div className="pd-rel-img">
                      <img src={rSrc} alt={p.name} onError={e => { e.target.src = getProductImage(p); }} />
                    </div>
                    <div className="pd-rel-info">
                      <div className="pd-rel-name">{p.name}</div>
                      <div className="pd-rel-price">${p.price.toLocaleString()}</div>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <Footer />

      {lightboxSrc && <Lightbox src={lightboxSrc} alt={product.name} onClose={() => setLightboxSrc(null)} />}
      {editing && (
        <InlineEditModal
          product={product}
          onSave={data => { updateProduct(product.id, data); onToast?.(lang==='en'?'Saved!':lang==='uz'?'Saqlandi!':'Сохранено!'); }}
          onClose={() => setEditing(false)}
        />
      )}
    </div>
  );
}
