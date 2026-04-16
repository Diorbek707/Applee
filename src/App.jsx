import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useStore } from './store';
import Navbar from './components/Navbar';
import Cart from './components/Cart';
import AuthModal from './components/AuthModal';
import Toast from './components/Toast';
import Home from './pages/Home';
import Store from './pages/Store';
import Checkout from './pages/Checkout';
import Contact from './pages/Contact';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import ProductDetail from './pages/ProductDetail';

export default function App() {
  const { theme } = useStore();
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3100);
  };

  return (
    <BrowserRouter>
      <Navbar onCartOpen={() => setCartOpen(true)} onAuthOpen={() => setAuthOpen(true)} />
      {cartOpen && <Cart onClose={() => setCartOpen(false)} />}
      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
      <Routes>
        <Route path="/"            element={<Home onToast={showToast} />} />
        <Route path="/store"       element={<Store onToast={showToast} />} />
        <Route path="/product/:id" element={<ProductDetail onToast={showToast} />} />
        <Route path="/checkout"    element={<Checkout />} />
        <Route path="/contact"     element={<Contact />} />
        <Route path="/profile"     element={<Profile />} />
        <Route path="/admin"       element={<Admin />} />
      </Routes>
    </BrowserRouter>
  );
}
