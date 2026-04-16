import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useStore = create(
  persist(
    (set, get) => ({
      // Theme
      theme: 'light',
      toggleTheme: () => set(s => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),

      // Language
      lang: 'ru',
      setLang: (lang) => set({ lang }),

      // Auth
      user: null,
      users: [
        { id: 1, name: 'Admin', email: 'admin@apple.com', password: 'admin123', role: 'admin', createdAt: '2024-01-01' },
      ],
      register: (name, email, password) => {
        const users = get().users;
        if (users.find(u => u.email === email)) return { error: 'Email уже используется' };
        const newUser = { id: Date.now(), name, email, password, role: 'user', createdAt: new Date().toISOString().split('T')[0] };
        set({ users: [...users, newUser], user: newUser });
        return { success: true };
      },
      login: (email, password) => {
        const users = get().users;
        const found = users.find(u => u.email === email && u.password === password);
        if (!found) return { error: 'Неверные данные' };
        set({ user: found });
        return { success: true };
      },
      logout: () => set({ user: null }),
      updateUser: (id, data) => {
        const users = get().users.map(u => u.id === id ? { ...u, ...data } : u);
        set({ users });
        if (get().user?.id === id) set({ user: { ...get().user, ...data } });
      },
      deleteUser: (id) => set({ users: get().users.filter(u => u.id !== id) }),

      // Cart
      cart: [],
      addToCart: (product) => {
        const cart = get().cart;
        const exists = cart.find(i => i.id === product.id);
        if (exists) {
          set({ cart: cart.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i) });
        } else {
          set({ cart: [...cart, { ...product, qty: 1 }] });
        }
      },
      removeFromCart: (id) => set({ cart: get().cart.filter(i => i.id !== id) }),
      clearCart: () => set({ cart: [] }),
      updateQty: (id, qty) => {
        if (qty < 1) { get().removeFromCart(id); return; }
        set({ cart: get().cart.map(i => i.id === id ? { ...i, qty } : i) });
      },

      // Products — real product images via cdn.dummyjson.com + gsmarena + wikimedia
      products: [
        // iPhone
        { id: 1,  name: 'iPhone 16 Pro Max', price: 1199, category: 'iPhone', image: 'https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-16-pro-max-1.jpg', description: 'Самый мощный iPhone. Чип A18 Pro, камера 48 МП', stock: 50, featured: true },
        { id: 2,  name: 'iPhone 16 Pro', price: 999, category: 'iPhone', image: 'https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-16-pro-1.jpg', description: 'Титановый корпус. Apple Intelligence. 5G.', stock: 70, featured: true },
        { id: 3,  name: 'iPhone 16', price: 799, category: 'iPhone', image: 'https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-16-2.jpg', description: 'Новый чип A18. Динамический остров.', stock: 120, featured: false },
        { id: 4,  name: 'iPhone 16 Plus', price: 899, category: 'iPhone', image: 'https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-16-plus-2.jpg', description: 'Большой экран. Огромный аккумулятор.', stock: 80, featured: false },
        { id: 5,  name: 'iPhone 15', price: 699, category: 'iPhone', image: 'https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-15-1.jpg', description: 'USB-C. 48 МП. Chip A16 Bionic.', stock: 90, featured: false },
        { id: 6,  name: 'iPhone 15 Pro', price: 849, category: 'iPhone', image: 'https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-15-pro-1.jpg', description: 'Титан. Action button. 48 МП ProRAW.', stock: 55, featured: false },
        { id: 7,  name: 'iPhone 14', price: 599, category: 'iPhone', image: 'https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-14-1.jpg', description: 'Crash Detection. Emergency SOS via Satellite.', stock: 40, featured: false },
        { id: 8,  name: 'iPhone SE 3', price: 429, category: 'iPhone', image: 'https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-se-2022-1.jpg', description: 'Компактный. Быстрый. Доступный.', stock: 60, featured: false },

        // Mac
        { id: 9,  name: 'MacBook Pro 16" M3 Max', price: 3499, category: 'Mac', image: 'https://cdn.dummyjson.com/product-images/6/1.jpg', description: 'Непревзойдённая мощь для профессионалов.', stock: 20, featured: true },
        { id: 10, name: 'MacBook Pro 14" M3 Pro', price: 1999, category: 'Mac', image: 'https://cdn.dummyjson.com/product-images/6/2.jpg', description: 'M3 Pro. Жидкокристаллический XDR дисплей.', stock: 35, featured: false },
        { id: 11, name: 'MacBook Air 15" M3', price: 1299, category: 'Mac', image: 'https://cdn.dummyjson.com/product-images/6/3.jpg', description: 'Тонкий. Лёгкий. До 18 ч без зарядки.', stock: 55, featured: true },
        { id: 12, name: 'MacBook Air 13" M2', price: 1099, category: 'Mac', image: 'https://cdn.dummyjson.com/product-images/6/4.jpg', description: 'Самый популярный ноутбук в мире.', stock: 70, featured: false },

        // iPad
        { id: 13, name: 'iPad Pro 13" M4', price: 1299, category: 'iPad', image: 'https://fdn2.gsmarena.com/vv/pics/apple/apple-ipad-pro-13-2024-1.jpg', description: 'Ultra Retina XDR OLED. Невозможно тонкий.', stock: 45, featured: true },
        { id: 14, name: 'iPad Pro 11" M4', price: 999, category: 'iPad', image: 'https://fdn2.gsmarena.com/vv/pics/apple/apple-ipad-pro-11-2024-1.jpg', description: 'M4 чип. Liquid Retina XDR дисплей.', stock: 60, featured: false },
        { id: 15, name: 'iPad Air 13" M2', price: 799, category: 'iPad', image: 'https://fdn2.gsmarena.com/vv/pics/apple/apple-ipad-air-13-2024-1.jpg', description: 'Большой экран. Чип M2. Apple Pencil Pro.', stock: 50, featured: false },
        { id: 16, name: 'iPad Air 11" M2', price: 599, category: 'iPad', image: 'https://fdn2.gsmarena.com/vv/pics/apple/apple-ipad-air-11-2024-1.jpg', description: 'Производительность M2 в тонком корпусе.', stock: 75, featured: false },
        { id: 17, name: 'iPad mini 7', price: 499, category: 'iPad', image: 'https://fdn2.gsmarena.com/vv/pics/apple/apple-ipad-mini-7-2024-1.jpg', description: 'Компактный. Мощный. Везде с вами.', stock: 80, featured: false },
        { id: 18, name: 'iPad 10', price: 349, category: 'iPad', image: 'https://fdn2.gsmarena.com/vv/pics/apple/apple-ipad-10-2022-1.jpg', description: 'Ваш первый iPad. Доступно и мощно.', stock: 100, featured: false },

        // Watch
        { id: 19, name: 'Apple Watch Ultra 2', price: 799, category: 'Watch', image: 'https://fdn2.gsmarena.com/vv/pics/apple/apple-watch-ultra-2-1.jpg', description: 'Titanium. GPS + Cellular. 60 ч автономности.', stock: 30, featured: true },
        { id: 20, name: 'Apple Watch Series 10', price: 399, category: 'Watch', image: 'https://fdn2.gsmarena.com/vv/pics/apple/apple-watch-series-10-3.jpg', description: 'Самые тонкие часы Apple. Always-On.', stock: 60, featured: true },
        { id: 21, name: 'Apple Watch Series 9', price: 299, category: 'Watch', image: 'https://fdn2.gsmarena.com/vv/pics/apple/apple-watch-series-9-1.jpg', description: 'Double Tap. Bright Always-On Retina.', stock: 70, featured: false },
        { id: 22, name: 'Apple Watch SE 2', price: 249, category: 'Watch', image: 'https://fdn2.gsmarena.com/vv/pics/apple/apple-watch-se-2022-1.jpg', description: 'Мощные. Доступные. Для всей семьи.', stock: 80, featured: false },

        // AirPods
        { id: 23, name: 'AirPods Pro 2', price: 249, category: 'AirPods', image: 'https://fdn2.gsmarena.com/vv/pics/apple/apple-airpods-pro-2-1.jpg', description: 'ANC. Адаптивный звук. Чип H2.', stock: 150, featured: true },
        { id: 24, name: 'AirPods 4', price: 129, category: 'AirPods', image: 'https://fdn2.gsmarena.com/vv/pics/apple/apple-airpods-4-1.jpg', description: 'Персонализированный звук. USB-C.', stock: 200, featured: false },
        { id: 25, name: 'AirPods Max', price: 549, category: 'AirPods', image: 'https://fdn2.gsmarena.com/vv/pics/apple/apple-airpods-max-usbc-1.jpg', description: 'Накладные. Hi-Fi звук. ANC мирового класса.', stock: 40, featured: false },

        // Accessories
        { id: 26, name: 'Apple Pencil Pro', price: 129, category: 'Аксессуары', image: 'https://fdn2.gsmarena.com/vv/pics/apple/apple-pencil-pro-1.jpg', description: 'Сжатие. Вращение. Hover. Поиск инструмента.', stock: 100, featured: false },
        { id: 27, name: 'Magic Keyboard', price: 99, category: 'Аксессуары', image: 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/MK2C3?wid=400&hei=400&fmt=jpeg', description: 'Беспроводная. Touch ID. Ножничный механизм.', stock: 80, featured: false },
        { id: 28, name: 'MagSafe Charger', price: 39, category: 'Аксессуары', image: 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/MHXH3?wid=400&hei=400&fmt=jpeg', description: 'Быстрая зарядка 15W. Магнитное крепление.', stock: 300, featured: false },
        { id: 29, name: 'Apple TV 4K', price: 129, category: 'TV', image: 'https://fdn2.gsmarena.com/vv/pics/apple/apple-tv-4k-2022-01.jpg', description: '4K HDR. Dolby Atmos. tvOS 17.', stock: 60, featured: false },
        { id: 30, name: 'HomePod mini', price: 99, category: 'Аксессуары', image: 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/MY5G2?wid=400&hei=400&fmt=jpeg', description: 'Умная колонка. Siri. 360° звук.', stock: 70, featured: false },
      ],
      addProduct: (p) => set({ products: [...get().products, { ...p, id: Date.now(), gallery: p.gallery || [] }] }),
      updateProduct: (id, data) => set({ products: get().products.map(p => p.id === id ? { ...p, ...data } : p) }),
      deleteProduct: (id) => set({ products: get().products.filter(p => p.id !== id) }),

      // Orders
      orders: [],
      addOrder: (order) => set({ orders: [{ ...order, id: Date.now(), createdAt: new Date().toISOString() }, ...get().orders] }),
      updateOrder: (id, data) => set({ orders: get().orders.map(o => o.id === id ? { ...o, ...data } : o) }),
      deleteOrder: (id) => set({ orders: get().orders.filter(o => o.id !== id) }),

      // Carousel slides
      slides: [
        { id: 1, title: 'iPhone 16 Pro', subtitle: 'Привет, Apple Intelligence.', image: 'https://images.unsplash.com/photo-1678685888221-cda773a3dcdb?w=1600&q=85', link: '/store?cat=iPhone' },
        { id: 2, title: 'MacBook Pro M3', subtitle: 'Монстр производительности.', image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=1600&q=85', link: '/store?cat=Mac' },
        { id: 3, title: 'iPad Pro M4', subtitle: 'Невозможно тонкий. Невозможно мощный.', image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=1600&q=85', link: '/store?cat=iPad' },
        { id: 4, title: 'Apple Watch Ultra 2', subtitle: 'Предел возможностей.', image: 'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=1600&q=85', link: '/store?cat=Watch' },
        { id: 5, title: 'AirPods Pro 2', subtitle: 'Звук, который чувствуешь.', image: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=1600&q=85', link: '/store?cat=AirPods' },
      ],
      addSlide: (slide) => set({ slides: [...get().slides, { ...slide, id: Date.now() }] }),
      updateSlide: (id, data) => set({ slides: get().slides.map(s => s.id === id ? { ...s, ...data } : s) }),
      deleteSlide: (id) => set({ slides: get().slides.filter(s => s.id !== id) }),
    }),
    { name: 'apple-store' }
  )
);
