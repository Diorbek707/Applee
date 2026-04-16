import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { translations } from '../i18n/translations';

export default function Footer() {
  const { lang } = useStore();
  const t = translations[lang].footer;
  return (
    <footer>
      <div className="footer-links">
        <Link to="/store">Store</Link>
        <Link to="/store?cat=Mac">Mac</Link>
        <Link to="/store?cat=iPhone">iPhone</Link>
        <Link to="/store?cat=iPad">iPad</Link>
        <Link to="/store?cat=Watch">Watch</Link>
        <Link to="/store?cat=AirPods">AirPods</Link>
        <Link to="/contact">Contact</Link>
      </div>
      <p style={{ marginBottom: 8 }}>Copyright © 2025 Apple Store Uzbekistan. {t.rights}.</p>
      <div>
        <Link to="#">{t.privacy}</Link>
        <Link to="#">{t.terms}</Link>
        <Link to="#">{t.about}</Link>
      </div>
    </footer>
  );
}
