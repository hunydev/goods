import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  Check,
  Copy,
  ExternalLink,
  Flame,
  Gift,
  Heart,
  Layers,
  Play,
  Receipt,
  Search,
  ShoppingBag,
  Sparkles,
  Tag,
  Truck,
  Wand2,
  X,
} from 'lucide-react';
import type {
  BadgeType,
  CartItem,
  CategoryId,
  CollectionId,
  Product,
  ProductColor,
  VirtualOrder,
} from './types';
import {
  formatKRW,
  PRODUCTS,
  STORE_CATEGORIES,
  STORE_COLLECTIONS,
  STORE_COUPONS,
} from './data/products';
import { GoodsMockup } from './components/GoodsMockup';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CustomStudioSection } from './components/CustomStudioSection';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { SearchModal } from './components/SearchModal';
import { WishlistOrdersDrawer } from './components/WishlistOrdersDrawer';

const HERO_SHOWCASE_IDS = ['p-01', 'p-02', 'p-08', 'p-40', 'p-22'];

const CURATED_BUNDLES = [
  {
    id: 'bundle-morning',
    badge: 'BUNDLE 01',
    title: '모닝 커밋 스타터 키트',
    subtitle: '출근 후 노트북을 여는 순간 완성되는 오리진 풀세트',
    productIds: ['p-01', 'p-08', 'p-28'],
    accent: '#F25427',
    bg: 'from-[#FFF4EC] to-[#FDE8D8]',
  },
  {
    id: 'bundle-cyborg',
    badge: 'BUNDLE 02',
    title: '사이보그 에이전트 셋업',
    subtitle: '메카 감성 데스크테리어 + 맥세이프 + LED 무드등',
    productIds: ['p-03', 'p-16', 'p-40'],
    accent: '#2A9D9F',
    bg: 'from-[#E9F6F6] to-[#D9EFEF]',
  },
  {
    id: 'bundle-night',
    badge: 'BUNDLE 03',
    title: '금요일 새벽 배포 생존 팩',
    subtitle: '야근 후디 · 핫픽스 보틀 · 기도 메모패드로 무사 배포',
    productIds: ['p-02', 'p-11', 'p-33'],
    accent: '#D94118',
    bg: 'from-[#F6EFE8] to-[#ECE2D4]',
  },
];

type SortOption = 'featured' | 'popular' | 'rating' | 'price-asc' | 'price-desc' | 'newest';

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  // Storefront filters
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [activeCollection, setActiveCollection] = useState<CollectionId>('all');
  const [activeBadgeFilter, setActiveBadgeFilter] = useState<BadgeType | 'UNDER20K' | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [inlineQuery, setInlineQuery] = useState('');

  // Hero showcase rotation
  const heroProducts = useMemo(
    () => HERO_SHOWCASE_IDS.map((id) => PRODUCTS.find((p) => p.id === id)!).filter(Boolean),
    []
  );
  const [heroIdx, setHeroIdx] = useState(0);
  const [heroColorIdx, setHeroColorIdx] = useState(0);

  // Persisted cart, wishlist, orders
  const [cart, setCart] = useState<CartItem[]>(() => loadStorage<CartItem[]>('huny_goods_cart_v1', []));
  const [wishlist, setWishlist] = useState<string[]>(() => loadStorage<string[]>('huny_goods_wish_v1', ['p-01', 'p-08', 'p-40']));
  const [orders, setOrders] = useState<VirtualOrder[]>(() => loadStorage<VirtualOrder[]>('huny_goods_orders_v1', []));
  const [couponCode, setCouponCode] = useState<string | null>('HUNYBIRD20');

  // Modals / drawers
  const [selectedProductState, setSelectedProductState] = useState<{
    product: Product;
    color?: ProductColor;
  } | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'wishlist' | 'orders' | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<VirtualOrder | null>(null);
  const [showPromoBar, setShowPromoBar] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [copiedCoupon, setCopiedCoupon] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('huny_goods_cart_v1', JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('huny_goods_wish_v1', JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem('huny_goods_orders_v1', JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  // URL deep-linking (/product/:slug)
  useEffect(() => {
    const syncFromPath = () => {
      const m = window.location.pathname.match(/^\/product\/([^/]+)\/?$/);
      if (m) {
        const found = PRODUCTS.find((p) => p.slug === decodeURIComponent(m[1]));
        if (found) {
          setSelectedProductState({ product: found });
        }
      } else {
        setSelectedProductState(null);
      }
    };
    syncFromPath();
    window.addEventListener('popstate', syncFromPath);
    return () => window.removeEventListener('popstate', syncFromPath);
  }, []);

  // Keyboard shortcuts (Cmd+K / Ctrl+K / '/')
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Auto-advance hero showcase gently
  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIdx((i) => (i + 1) % heroProducts.length);
      setHeroColorIdx(0);
    }, 6500);
    return () => clearInterval(timer);
  }, [heroProducts.length]);

  const openProductDetail = (product: Product, color?: ProductColor) => {
    setSelectedProductState({ product, color });
    if (window.location.pathname !== `/product/${product.slug}`) {
      window.history.pushState({ slug: product.slug }, '', `/product/${product.slug}`);
    }
  };

  const closeProductDetail = () => {
    setSelectedProductState(null);
    if (window.location.pathname.startsWith('/product/')) {
      window.history.pushState({}, '', '/');
    }
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      showToast(exists ? '위시리스트에서 제거했습니다.' : '위시리스트에 찜했습니다 ♥');
      return exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
    });
  };

  const addProductToCart = (
    product: Product,
    color: ProductColor,
    option: string,
    quantity = 1,
    openDrawer = false
  ) => {
    const cartKey = `${product.id}-${color.id}-${option}`;
    setCart((prev) => {
      const idx = prev.findIndex((item) => item.cartKey === cartKey);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: Math.min(20, next[idx].quantity + quantity) };
        return next;
      }
      return [
        {
          cartKey,
          productId: product.id,
          slug: product.slug,
          name: product.name,
          sku: product.sku,
          mockupType: product.mockupType,
          mascotId: product.mascotId,
          secondaryMascotIds: product.secondaryMascotIds,
          isMotion: product.isMotion,
          motionGifUrl: product.motionGifUrl,
          color,
          option,
          unitPrice: product.price,
          quantity,
        },
        ...prev,
      ];
    });
    showToast(`장바구니에 "${product.name}" 담았습니다!`);
    if (openDrawer) setCartOpen(true);
  };

  const addCustomToCart = (item: CartItem) => {
    setCart((prev) => {
      const idx = prev.findIndex((x) => x.cartKey === item.cartKey);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: Math.min(20, next[idx].quantity + 1) };
        return next;
      }
      return [item, ...prev];
    });
    showToast('나만의 커스텀 굿즈를 장바구니에 담았습니다!');
    setCartOpen(true);
  };

  const addBundleToCart = (productIds: string[], title: string) => {
    productIds.forEach((id) => {
      const p = PRODUCTS.find((item) => item.id === id);
      if (p) addProductToCart(p, p.colors[0], p.options[0], 1, false);
    });
    showToast(`"${title}" 3종 세트를 장바구니에 한 번에 담았습니다!`);
    setCartOpen(true);
  };

  const updateCartQty = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (cartKey: string) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const handleCompleteOrder = (order: VirtualOrder) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    setCompletedOrder(order);
    showToast(`가상 주문 ${order.orderNo} 영수증이 발급되었습니다!`);
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: PRODUCTS.length };
    PRODUCTS.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, []);

  const filteredProducts = useMemo(() => {
    const q = inlineQuery.trim().toLowerCase();
    let list = PRODUCTS.filter((p) => {
      if (activeCategory !== 'all' && p.category !== activeCategory) return false;
      if (activeCollection !== 'all' && p.collection !== activeCollection) return false;
      if (activeBadgeFilter === 'UNDER20K' && p.price > 20000) return false;
      if (
        activeBadgeFilter &&
        activeBadgeFilter !== 'UNDER20K' &&
        !p.badges.includes(activeBadgeFilter)
      ) {
        return false;
      }
      if (q) {
        const hit =
          p.name.toLowerCase().includes(q) ||
          p.nameEn.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.mascotName.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });

    list = [...list];
    if (sortBy === 'popular') list.sort((a, b) => b.reviewCount - a.reviewCount);
    else if (sortBy === 'rating') list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    else if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (sortBy === 'newest') {
      list.sort((a, b) => Number(b.badges.includes('NEW')) - Number(a.badges.includes('NEW')));
    }
    return list;
  }, [activeCategory, activeCollection, activeBadgeFilter, inlineQuery, sortBy]);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const activeHero = heroProducts[heroIdx] ?? PRODUCTS[0];
  const activeHeroColor = activeHero.colors[heroColorIdx] ?? activeHero.colors[0];

  const jumpToShopWith = (opts: {
    category?: CategoryId;
    collection?: CollectionId;
    badge?: BadgeType | 'UNDER20K' | null;
  }) => {
    if (opts.category !== undefined) setActiveCategory(opts.category);
    if (opts.collection !== undefined) setActiveCollection(opts.collection);
    if (opts.badge !== undefined) setActiveBadgeFilter(opts.badge);
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCopyPromoCoupon = async () => {
    try {
      await navigator.clipboard.writeText('HUNYBIRD20');
      setCopiedCoupon(true);
      setCouponCode('HUNYBIRD20');
      showToast('쿠폰 HUNYBIRD20 복사 & 장바구니 자동 적용 완료!');
      setTimeout(() => setCopiedCoupon(false), 2000);
    } catch {
      setCouponCode('HUNYBIRD20');
      showToast('쿠폰 HUNYBIRD20이 장바구니에 적용되었습니다!');
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#FAF7F2] text-[#1A1715]">
      {/* Top Promo Ticker Bar */}
      {showPromoBar && (
        <div className="bg-[#1A1715] text-[#FAF7F2] text-[11px] sm:text-xs py-2 px-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="shrink-0 px-2 py-0.5 rounded-full bg-[#F25427] font-mono text-[10px] font-bold">
                VIRTUAL OPEN
              </span>
              <p className="truncate">
                가상 쿠폰{' '}
                <button
                  type="button"
                  onClick={handleCopyPromoCoupon}
                  className="inline-flex items-center gap-1 font-mono font-bold text-[#F5B727] underline underline-offset-2 hover:text-white cursor-pointer"
                >
                  HUNYBIRD20
                  {copiedCoupon ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                </button>{' '}
                20% 할인 · ₩50,000 이상 무료 가상 배송 · mascot.huny.dev 223종 새 아트워크 공식 굿즈샵
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPromoBar(false)}
              aria-label="상단 배너 닫기"
              className="shrink-0 text-[#9A9086] hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Sticky Storefront Header */}
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/90 backdrop-blur-md border-b border-[#E6DFD5]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-[70px] flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand Logo */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              closeProductDetail();
              setActiveCategory('all');
              setActiveCollection('all');
              setActiveBadgeFilter(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2 sm:gap-2.5 group shrink-0 min-w-0"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl sm:rounded-2xl bg-[#1A1715] group-hover:bg-[#F25427] transition-colors p-1 flex items-center justify-center shadow-xs shrink-0">
              <img
                src="https://mascot.huny.dev/i/origin_genesis.webp?w=128"
                alt="후니 마스코트"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="font-display font-extrabold text-[15px] sm:text-lg tracking-tight leading-none text-[#1A1715] truncate">
                GOODS<span className="text-[#F25427]">.HUNY.DEV</span>
              </div>
              <div className="font-mono text-[8.5px] sm:text-[9.5px] tracking-[0.12em] sm:tracking-[0.16em] text-[#8B8278] uppercase mt-0.5 truncate">
                HUNY BIRD MERCH
              </div>
            </div>
          </a>

          {/* Primary Navigation */}
          <nav aria-label="메인 카테고리" className="hidden lg:flex items-center gap-1">
            {[
              { label: '전체 굿즈', onClick: () => jumpToShopWith({ category: 'all', collection: 'all', badge: null }) },
              { label: '베스트셀러', onClick: () => jumpToShopWith({ category: 'all', collection: 'all', badge: 'BEST' }) },
              { label: '모션 에디션', onClick: () => jumpToShopWith({ category: 'all', collection: 'all', badge: 'MOTION' }) },
              { label: '캡슐 컬렉션', href: '#collections' },
              { label: '커스텀 스튜디오', href: '#custom-studio', highlight: true },
              { label: '데스크 번들', href: '#lookbook' },
            ].map((nav) =>
              nav.href ? (
                <a
                  key={nav.label}
                  href={nav.href}
                  className={`px-3.5 py-2 rounded-full text-xs font-bold transition-colors ${
                    nav.highlight
                      ? 'text-[#F25427] bg-[#FFF1EC] hover:bg-[#F25427] hover:text-white'
                      : 'text-[#3D3732] hover:bg-[#F2ECE2] hover:text-[#1A1715]'
                  }`}
                >
                  {nav.label}
                </a>
              ) : (
                <button
                  key={nav.label}
                  type="button"
                  onClick={nav.onClick}
                  className="px-3.5 py-2 rounded-full text-xs font-bold text-[#3D3732] hover:bg-[#F2ECE2] hover:text-[#1A1715] transition-colors cursor-pointer"
                >
                  {nav.label}
                </button>
              )
            )}
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="굿즈 검색 열기"
              className="h-9 w-9 sm:h-10 sm:w-auto sm:px-3.5 rounded-full bg-white hover:bg-[#F2ECE2] border border-[#E6DFD5] flex items-center justify-center gap-2 text-xs font-semibold text-[#5C554E] cursor-pointer"
            >
              <Search className="w-4 h-4 text-[#1A1715]" />
              <span className="hidden md:inline">굿즈 검색</span>
              <kbd className="hidden xl:inline-block px-1.5 py-0.5 rounded bg-[#FAF7F2] border border-[#E6DFD5] font-mono text-[10px] text-[#8B8278]">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setDrawerMode('wishlist')}
              aria-label={`위시리스트 (${wishlist.length})`}
              className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white hover:bg-[#F2ECE2] border border-[#E6DFD5] flex items-center justify-center text-[#1A1715] cursor-pointer"
            >
              <Heart className="w-4 h-4" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#1A1715] text-white font-mono text-[9.5px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setDrawerMode('orders')}
              aria-label={`가상 주문 영수증 (${orders.length})`}
              className="relative hidden sm:flex w-10 h-10 rounded-full bg-white hover:bg-[#F2ECE2] border border-[#E6DFD5] items-center justify-center text-[#1A1715] cursor-pointer"
            >
              <Receipt className="w-4 h-4" />
              {orders.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#2A9D9F] text-white font-mono text-[10px] font-bold flex items-center justify-center">
                  {orders.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`장바구니 열기 (${totalCartCount}개)`}
              className="relative h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-full bg-[#1A1715] hover:bg-[#F25427] text-white flex items-center gap-1.5 sm:gap-2 text-xs font-bold transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">장바구니</span>
              <span className="min-w-[18px] sm:min-w-[20px] h-[18px] sm:h-5 px-1 sm:px-1.5 rounded-full bg-[#F25427] text-white font-mono text-[10.5px] sm:text-[11px] font-extrabold flex items-center justify-center">
                {totalCartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ==================== HERO FLAGSHIP SECTION ==================== */}
        <section className="hero-section-shell relative overflow-hidden pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-16 lg:pb-20">
          <div className="absolute inset-0 bg-studio-dots opacity-45 pointer-events-none" />
          <div className="absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full bg-[#F25427]/10 blur-[100px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-[340px] h-[340px] rounded-full bg-[#2A9D9F]/10 blur-[100px] pointer-events-none" />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Left Editorial Copy */}
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E6DFD5] text-xs font-bold text-[#1A1715] shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-[#F25427] animate-badge-pulse" />
                    SEASON 2026 DROP · VIRTUAL FLAGSHIP
                  </span>
                  <a
                    href="https://mascot.huny.dev"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFF1EC] text-[#D94118] font-mono text-[11px] font-bold hover:bg-[#F25427] hover:text-white transition-colors"
                  >
                    <span>mascot.huny.dev</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <h1 className="font-display text-hero-fluid font-extrabold text-[#1A1715]">
                  후니 새가 깃든
                  <br />
                  개발자의 <span className="text-[#F25427]">공식 굿즈샵</span>
                </h1>

                <p className="text-sm sm:text-base lg:text-lg text-[#5C554E] leading-relaxed max-w-xl">
                  노트북 코딩 오리진부터 하프 메카 사이보그 봇, 500 에러 부상 후니까지 —{' '}
                  <strong className="text-[#1A1715]">mascot.huny.dev</strong>의 223종 새 아트워크로 완성한{' '}
                  <strong className="text-[#1A1715]">44종 가상 굿즈</strong>와 실시간 커스텀 스튜디오를 마음껏 둘러보세요.
                </p>

                {/* Primary Hero CTAs */}
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="#shop"
                    className="min-h-[50px] px-6 py-3 rounded-full bg-[#1A1715] hover:bg-[#F25427] text-white text-sm font-extrabold inline-flex items-center gap-2 shadow-[0_12px_26px_rgba(26,23,21,0.18)] transition-all"
                  >
                    <span>44종 굿즈 둘러보기</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href="#custom-studio"
                    className="min-h-[50px] px-6 py-3 rounded-full bg-white hover:bg-[#F2ECE2] border-2 border-[#1A1715] text-[#1A1715] text-sm font-extrabold inline-flex items-center gap-2 transition-colors"
                  >
                    <Wand2 className="w-4 h-4 text-[#F25427]" />
                    <span>나만의 굿즈 커스텀</span>
                  </a>
                </div>

                {/* Store Metrics Strip */}
                <div className="grid grid-cols-3 gap-2.5 sm:gap-3 pt-3 max-w-lg">
                  <div className="p-3 sm:p-3.5 rounded-2xl bg-white/85 border border-[#E6DFD5]">
                    <div className="font-mono text-lg sm:text-2xl font-extrabold text-[#1A1715]">44+</div>
                    <div className="text-[10.5px] sm:text-[11px] font-medium text-[#5C554E] mt-0.5 break-keep">큐레이션 굿즈</div>
                  </div>
                  <div className="p-3 sm:p-3.5 rounded-2xl bg-white/85 border border-[#E6DFD5]">
                    <div className="font-mono text-lg sm:text-2xl font-extrabold text-[#F25427]">223</div>
                    <div className="text-[10.5px] sm:text-[11px] font-medium text-[#5C554E] mt-0.5 break-keep">연동 마스코트</div>
                  </div>
                  <div className="p-3 sm:p-3.5 rounded-2xl bg-white/85 border border-[#E6DFD5]">
                    <div className="font-mono text-lg sm:text-2xl font-extrabold text-[#2A9D9F]">₩0</div>
                    <div className="text-[10.5px] sm:text-[11px] font-medium text-[#5C554E] mt-0.5 break-keep">무료 가상 쇼핑</div>
                  </div>
                </div>
              </div>

              {/* Right: Interactive Flagship Mockup Showcase */}
              <div className="lg:col-span-6">
                <div className="relative rounded-[36px] bg-white border border-[#E6DFD5] p-5 sm:p-6 shadow-[0_24px_60px_rgba(26,23,21,0.09)]">
                  {/* Top Bar of Showcase */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-[#1A1715] text-white font-mono text-[10px] font-bold">
                        FEATURED #{heroIdx + 1}/{heroProducts.length}
                      </span>
                      {activeHero.isMotion && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF1EC] text-[#F25427] font-mono text-[10px] font-bold">
                          <Play className="w-2.5 h-2.5 fill-current" />
                          LIVE MOTION
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-xs font-bold text-[#8B8278]">{activeHero.sku}</span>
                  </div>

                  {/* Main Visual Stage */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => openProductDetail(activeHero, activeHeroColor)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openProductDetail(activeHero, activeHeroColor);
                      }
                    }}
                    className="relative aspect-[16/13] sm:aspect-[16/12] rounded-[28px] bg-gradient-to-br from-[#FAF7F2] via-[#F6EFE4] to-[#EDE3D5] overflow-hidden flex items-center justify-center p-5 cursor-pointer group"
                  >
                    <div className="w-full h-full max-w-[330px] animate-gentle-float">
                      <GoodsMockup
                        mockupType={activeHero.mockupType}
                        mascotId={activeHero.mascotId}
                        secondaryMascotIds={activeHero.secondaryMascotIds}
                        color={activeHeroColor}
                        isMotion={activeHero.isMotion}
                        motionGifUrl={activeHero.motionGifUrl}
                        playMotion={Boolean(activeHero.isMotion)}
                        caption={activeHero.printCaption}
                        size="hero"
                        eager
                      />
                    </div>

                    {/* Floating Quick Inspect Pill */}
                    <div className="absolute bottom-3.5 right-3.5 px-3.5 py-2 rounded-full bg-white/95 border border-[#E6DFD5] shadow-md text-xs font-bold text-[#1A1715] group-hover:bg-[#F25427] group-hover:text-white group-hover:border-[#F25427] transition-colors inline-flex items-center gap-1.5">
                      <span>상세 보기</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  {/* Showcase Info + Color Switcher + Quick Add */}
                  <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-bold text-base text-[#1A1715] truncate">{activeHero.name}</div>
                      <div className="flex items-center gap-2.5 mt-1">
                        <span className="font-mono text-base font-extrabold text-[#F25427] tabular-nums">
                          {formatKRW(activeHero.price)}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {activeHero.colors.map((c, idx) => (
                            <button
                              key={c.id}
                              type="button"
                              aria-label={`${c.name} 색상 보기`}
                              onClick={() => setHeroColorIdx(idx)}
                              className={`w-4.5 h-4.5 rounded-full border cursor-pointer transition-transform ${
                                idx === heroColorIdx
                                  ? 'ring-2 ring-offset-1 ring-[#1A1715] scale-110 border-[#1A1715]/40'
                                  : 'border-black/20'
                              }`}
                              style={{ backgroundColor: c.hex }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        addProductToCart(activeHero, activeHeroColor, activeHero.options[0], 1, true)
                      }
                      className="shrink-0 px-4 py-2.5 rounded-2xl bg-[#1A1715] hover:bg-[#F25427] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>바로 담기</span>
                    </button>
                  </div>

                  {/* Thumbnail Selector Strip */}
                  <div className="mt-4 pt-4 border-t border-[#F2ECE2] grid grid-cols-5 gap-2">
                    {heroProducts.map((hp, idx) => {
                      const active = idx === heroIdx;
                      return (
                        <button
                          key={hp.id}
                          type="button"
                          onClick={() => {
                            setHeroIdx(idx);
                            setHeroColorIdx(0);
                          }}
                          className={`p-1.5 rounded-2xl border transition-all cursor-pointer flex flex-col items-center ${
                            active
                              ? 'bg-[#FFF5EF] border-[#F25427] ring-1 ring-[#F25427]'
                              : 'bg-[#FAF7F2] border-transparent hover:border-[#E6DFD5]'
                          }`}
                        >
                          <div className="w-11 h-11 sm:w-12 sm:h-12 overflow-hidden flex items-center justify-center">
                            <GoodsMockup
                              mockupType={hp.mockupType}
                              mascotId={hp.mascotId}
                              color={hp.colors[0]}
                              size="sm"
                              eager
                            />
                          </div>
                          <span className="mt-1 text-[10px] font-bold text-[#1A1715] truncate w-full text-center">
                            {hp.name.split(' ')[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== MARQUEE STRIP ==================== */}
        <div className="border-y border-[#E6DFD5] bg-[#1A1715] text-[#FAF7F2] py-3 overflow-hidden select-none">
          <div className="flex w-max animate-marquee">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-8 px-4 font-mono text-xs font-bold tracking-[0.16em] uppercase">
                <span className="text-[#F25427]">★ ORIGIN #00 SIGNATURE</span>
                <span>•</span>
                <span>CYBORG BOT TECHWEAR</span>
                <span>•</span>
                <span className="text-[#F5B727]">COUPON: HUNYBIRD20 (-20%)</span>
                <span>•</span>
                <span>NIGHT DEPLOY SURVIVAL KIT</span>
                <span>•</span>
                <span className="text-[#2A9D9F]">223+ MASCOT.HUNY.DEV ASSETS</span>
                <span>•</span>
                <span>HERITAGE 500 ERROR ARCHIVE</span>
                <span>•</span>
              </div>
            ))}
          </div>
        </div>

        {/* ==================== 4 CAPSULE COLLECTIONS ==================== */}
        <section id="collections" className="py-14 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <span className="font-mono text-xs font-bold tracking-[0.18em] text-[#F25427] uppercase">
                CAPSULE COLLECTIONS
              </span>
              <h2 className="mt-1 text-section-fluid font-extrabold text-[#1A1715]">
                테마별 4대 시그니처 라인업
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#5C554E]">
              원하는 컬렉션을 클릭하면 해당 세계관의 굿즈만 모아볼 수 있습니다.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {STORE_COLLECTIONS.map((col) => {
              const count = PRODUCTS.filter((p) => p.collection === col.id).length;
              const isSelected = activeCollection === col.id;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() =>
                    jumpToShopWith({
                      category: 'all',
                      collection: isSelected ? 'all' : col.id,
                      badge: null,
                    })
                  }
                  className={`group relative text-left rounded-[28px] p-5 bg-gradient-to-br ${col.bgClass} border transition-all duration-300 overflow-hidden cursor-pointer hover:-translate-y-1 hover:shadow-xl ${
                    isSelected
                      ? 'ring-2 ring-[#F25427] border-[#F25427]'
                      : col.dark
                      ? 'border-white/10 text-white'
                      : 'border-[#E6DFD5] text-[#1A1715]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className="px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold tracking-wider"
                      style={{
                        backgroundColor: col.dark ? 'rgba(255,255,255,0.12)' : 'rgba(26,23,21,0.08)',
                        color: col.dark ? '#F5B727' : col.accent,
                      }}
                    >
                      {col.code}
                    </span>
                    <span className={`font-mono text-xs font-bold ${col.dark ? 'text-white/65' : 'text-[#5C554E]'}`}>
                      {count}종
                    </span>
                  </div>

                  <div className="relative h-32 flex items-center justify-center my-2">
                    <img
                      src={`https://mascot.huny.dev/i/${col.mascotId}.webp?w=320`}
                      alt={col.title}
                      loading="lazy"
                      decoding="async"
                      className="h-28 w-28 object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.2)] group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>

                  <h3 className={`text-base font-extrabold ${col.dark ? 'text-white' : 'text-[#1A1715]'}`}>
                    {col.title}
                  </h3>
                  <p className={`mt-1 text-xs leading-relaxed line-clamp-2 ${col.dark ? 'text-[#B6BDC9]' : 'text-[#5C554E]'}`}>
                    {col.description}
                  </p>
                  <div
                    className={`mt-3 inline-flex items-center gap-1 text-xs font-bold ${
                      col.dark ? 'text-[#2A9D9F]' : 'text-[#F25427]'
                    }`}
                  >
                    <span>컬렉션 보기</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ==================== FULL PRODUCT CATALOG (#shop) ==================== */}
        <section id="shop" className="py-10 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <span className="font-mono text-xs font-bold tracking-[0.18em] text-[#2A9D9F] uppercase">
                OFFICIAL MERCH CATALOG
              </span>
              <h2 className="mt-1 text-section-fluid font-extrabold text-[#1A1715]">
                전체 후니 굿즈 스토어
              </h2>
            </div>

            {/* Search + Sort Controls */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:flex-none sm:w-64">
                <Search className="w-4 h-4 text-[#8B8278] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={inlineQuery}
                  onChange={(e) => setInlineQuery(e.target.value)}
                  placeholder="상품명·포즈·태그 필터..."
                  aria-label="카탈로그 내 필터 검색"
                  className="w-full pl-9 pr-3 py-2.5 rounded-full bg-white border border-[#E6DFD5] text-xs font-medium focus:outline-none focus:border-[#1A1715]"
                />
              </div>

              <div className="relative inline-flex items-center">
                <ArrowUpDown className="w-3.5 h-3.5 text-[#5C554E] absolute left-3.5 pointer-events-none" />
                <select
                  aria-label="상품 정렬"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="pl-9 pr-8 py-2.5 rounded-full bg-white border border-[#E6DFD5] text-xs font-bold text-[#1A1715] focus:outline-none focus:border-[#1A1715] cursor-pointer"
                >
                  <option value="featured">추천 큐레이션순</option>
                  <option value="popular">리뷰 많은 인기순</option>
                  <option value="rating">별점 높은순</option>
                  <option value="newest">신상품순</option>
                  <option value="price-asc">낮은 가격순</option>
                  <option value="price-desc">높은 가격순</option>
                </select>
              </div>
            </div>
          </div>

          {/* Category Horizontal Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-3">
            {STORE_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`shrink-0 min-h-[42px] px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-2 border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#1A1715] text-white border-[#1A1715] shadow-md'
                      : 'bg-white text-[#3D3732] border-[#E6DFD5] hover:border-[#1A1715]'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`font-mono text-[10px] px-1.5 py-0.5 rounded-full ${
                      active ? 'bg-white/20 text-white' : 'bg-[#FAF7F2] text-[#8B8278]'
                    }`}
                  >
                    {categoryCounts[cat.id] || 0}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Secondary Quick Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-7 pb-4 border-b border-[#E6DFD5]">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: null, label: '전체 보기' },
                { id: 'BEST', label: '🔥 베스트' },
                { id: 'NEW', label: '✨ 신상' },
                { id: 'LIMITED', label: '⚡ 한정판' },
                { id: 'MOTION', label: '🎬 모션 GIF' },
                { id: 'SALE', label: '🏷️ 세일' },
                { id: 'UNDER20K', label: '₩20,000 이하' },
              ].map((chip) => {
                const active = activeBadgeFilter === chip.id;
                return (
                  <button
                    key={String(chip.id)}
                    type="button"
                    onClick={() => setActiveBadgeFilter(chip.id as BadgeType | 'UNDER20K' | null)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#F25427] text-white'
                        : 'bg-[#F2ECE2]/85 text-[#5C554E] hover:bg-[#E6DFD5] hover:text-[#1A1715]'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}

              {activeCollection !== 'all' && (
                <button
                  type="button"
                  onClick={() => setActiveCollection('all')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#1A1715] text-white text-xs font-bold cursor-pointer"
                >
                  <Layers className="w-3 h-3 text-[#F5B727]" />
                  <span>
                    컬렉션: {STORE_COLLECTIONS.find((c) => c.id === activeCollection)?.code}
                  </span>
                  <X className="w-3 h-3 ml-0.5" />
                </button>
              )}
            </div>

            <div className="font-mono text-xs text-[#5C554E]">
              총 <strong className="text-[#1A1715]">{filteredProducts.length}</strong>개 상품
            </div>
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="py-16 px-6 rounded-[32px] bg-white border border-[#E6DFD5] text-center">
              <img
                src="https://mascot.huny.dev/i/confused.webp?w=256"
                alt="조건에 맞는 상품 없음"
                className="w-24 h-24 mx-auto object-contain mb-3"
              />
              <h3 className="text-lg font-extrabold text-[#1A1715]">조건에 맞는 굿즈가 없어요</h3>
              <p className="mt-1 text-sm text-[#5C554E]">필터를 초기화하거나 커스텀 스튜디오에서 직접 만들어 보세요!</p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setActiveCollection('all');
                  setActiveBadgeFilter(null);
                  setInlineQuery('');
                }}
                className="mt-5 px-5 py-2.5 rounded-full bg-[#1A1715] text-white text-xs font-bold hover:bg-[#F25427] transition-colors cursor-pointer"
              >
                모든 필터 초기화
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlist.includes(product.id)}
                  onToggleWishlist={toggleWishlist}
                  onSelect={(p, color) => openProductDetail(p, color)}
                  onQuickAdd={(p, color, opt) => addProductToCart(p, color, opt, 1, false)}
                />
              ))}
            </div>
          )}
        </section>

        {/* ==================== INTERACTIVE CUSTOM GOODS STUDIO ==================== */}
        <CustomStudioSection onAddCustomToCart={addCustomToCart} />

        {/* ==================== CURATED DESK BUNDLES & LOOKBOOK ==================== */}
        <section id="lookbook" className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="font-mono text-xs font-bold tracking-[0.18em] text-[#F25427] uppercase">
                CURATED DESK BUNDLES
              </span>
              <h2 className="mt-1 text-section-fluid font-extrabold text-[#1A1715]">
                개발자 데스크테리어 번들 추천
              </h2>
            </div>
            <p className="text-sm text-[#5C554E] max-w-md">
              어떤 조합으로 담을지 고민된다면? 에디터가 엄선한 3종 세트를 원클릭으로 장바구니에 담아보세요.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {CURATED_BUNDLES.map((bundle) => {
              const bundleItems = bundle.productIds
                .map((id) => PRODUCTS.find((p) => p.id === id)!)
                .filter(Boolean);
              const bundleTotal = bundleItems.reduce((s, p) => s + p.price, 0);

              return (
                <div
                  key={bundle.id}
                  className={`rounded-[32px] p-6 bg-gradient-to-br ${bundle.bg} border border-[#E6DFD5] flex flex-col`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className="px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold text-white"
                      style={{ backgroundColor: bundle.accent }}
                    >
                      {bundle.badge}
                    </span>
                    <span className="font-mono text-xs font-extrabold text-[#1A1715] tabular-nums">
                      3종 합계 {formatKRW(bundleTotal)}
                    </span>
                  </div>

                  <h3 className="text-xl font-extrabold text-[#1A1715]">{bundle.title}</h3>
                  <p className="mt-1 text-xs text-[#5C554E]">{bundle.subtitle}</p>

                  <div className="grid grid-cols-3 gap-2 my-5">
                    {bundleItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => openProductDetail(item)}
                        className="rounded-2xl bg-white/90 hover:bg-white border border-[#E6DFD5] p-2 flex flex-col items-center transition-transform hover:-translate-y-0.5 cursor-pointer"
                      >
                        <div className="w-full aspect-square overflow-hidden flex items-center justify-center">
                          <GoodsMockup
                            mockupType={item.mockupType}
                            mascotId={item.mascotId}
                            secondaryMascotIds={item.secondaryMascotIds}
                            color={item.colors[0]}
                            size="sm"
                          />
                        </div>
                        <span className="mt-1 text-[10px] font-bold text-[#1A1715] line-clamp-1 w-full text-center">
                          {item.name}
                        </span>
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => addBundleToCart(bundle.productIds, bundle.title)}
                    className="mt-auto w-full min-h-[46px] rounded-2xl bg-[#1A1715] hover:bg-[#F25427] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Gift className="w-4 h-4" />
                    <span>3종 번들 한 번에 담기</span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Mascot Archive Cross-Promo Banner */}
          <div className="mt-14 rounded-[34px] bg-white border border-[#E6DFD5] p-6 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-8 shadow-xs">
            <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
              <div className="flex -space-x-4 shrink-0">
                {['origin_genesis', 'signature_cyborg_bot', 'origin_coffee_mug', 'wink_heart'].map((id) => (
                  <div
                    key={id}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#FAF7F2] border-2 border-white shadow-md p-1.5 flex items-center justify-center"
                  >
                    <img
                      src={`https://mascot.huny.dev/i/${id}.webp?w=256`}
                      alt={id}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain"
                    />
                  </div>
                ))}
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#2A9D9F]">
                  <Flame className="w-3.5 h-3.5 text-[#F25427]" />
                  <span>POWERED BY MASCOT.HUNY.DEV</span>
                </div>
                <h3 className="mt-1 text-xl sm:text-2xl font-extrabold text-[#1A1715]">
                  굿즈 속 후니 새 원본 PNG · GIF가 필요하다면?
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#5C554E] max-w-xl">
                  190+ 투명 PNG 포즈와 32종 움직이는 GIF 모션 에셋을 Cloudflare Images &amp; Stream CDN URL로 바로 꺼내 쓸 수 있습니다.
                </p>
              </div>
            </div>

            <a
              href="https://mascot.huny.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 min-h-[50px] px-6 py-3 rounded-full bg-[#F25427] hover:bg-[#D94118] text-white text-sm font-extrabold inline-flex items-center gap-2 shadow-[0_12px_24px_rgba(242,84,39,0.28)] transition-colors"
            >
              <span>mascot.huny.dev 열기</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </section>
      </main>

      {/* ==================== FOOTER ==================== */}
      <footer className="bg-[#1A1715] text-[#FAF7F2] pt-14 pb-10 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <img
                  src="https://mascot.huny.dev/i/origin_genesis.webp?w=128"
                  alt="후니 마스코트"
                  className="w-9 h-9 rounded-xl bg-white/10 p-1 object-contain"
                />
                <span className="font-display font-extrabold text-xl tracking-tight">
                  GOODS<span className="text-[#F25427]">.HUNY.DEV</span>
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#B6AEA4] leading-relaxed max-w-md">
                HunyDev 공식 마스코트 &lsquo;후니(Huny Bird)&rsquo; 아트워크를 활용한 가상 라이프스타일 굿즈 플래그십 스토어입니다.
                실제 금전 결제 없이 장바구니·쿠폰·커스텀 제작·가상 영수증 발급까지 실제 쇼핑몰처럼 체험할 수 있습니다.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {STORE_COUPONS.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => {
                      setCouponCode(c.code);
                      showToast(`가상 쿠폰 ${c.code} (${c.label}) 적용!`);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/8 hover:bg-[#F25427] font-mono text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    <Tag className="w-3 h-3" />
                    <span>{c.code}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <div className="font-mono text-xs font-bold text-[#F5B727] uppercase tracking-wider">
                STORE CATEGORIES
              </div>
              <ul className="space-y-2 text-xs text-[#C7BFB5]">
                {STORE_CATEGORIES.slice(1).map((cat) => (
                  <li key={cat.id}>
                    <button
                      type="button"
                      onClick={() => jumpToShopWith({ category: cat.id, collection: 'all', badge: null })}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      {cat.label} · {cat.desc}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4 space-y-2.5">
              <div className="font-mono text-xs font-bold text-[#2A9D9F] uppercase tracking-wider">
                HUNY.DEV ECOSYSTEM
              </div>
              <ul className="grid grid-cols-2 gap-2 text-xs text-[#C7BFB5]">
                {[
                  { label: 'mascot.huny.dev', href: 'https://mascot.huny.dev' },
                  { label: 'huny.dev', href: 'https://huny.dev' },
                  { label: 'design.huny.dev', href: 'https://design.huny.dev' },
                  { label: 'og.huny.dev', href: 'https://og.huny.dev' },
                  { label: 'inspect.huny.dev', href: 'https://inspect.huny.dev' },
                  { label: 'GitHub Repo', href: 'https://github.com/hunydev/goods' },
                ].map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-white transition-colors"
                    >
                      <span>{link.label}</span>
                      <ExternalLink className="w-3 h-3 opacity-60" />
                    </a>
                  </li>
                ))}
              </ul>
              <div className="pt-3 flex items-center gap-2 text-[11px] text-[#9A9086]">
                <Truck className="w-4 h-4 text-[#F25427]" />
                <span>Hosted on Cloudflare Workers · 100% Virtual Demo Store</span>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#8B8278] font-mono">
            <span>© 2026 HUNY.DEV · GOODS.HUNY.DEV VIRTUAL MERCH STORE</span>
            <span>ALL BIRD ARTWORKS FROM MASCOT.HUNY.DEV</span>
          </div>
        </div>
      </footer>

      {/* ==================== MODALS & DRAWERS ==================== */}
      {selectedProductState && (
        <ProductDetailModal
          product={selectedProductState.product}
          initialColor={selectedProductState.color}
          isWishlisted={wishlist.includes(selectedProductState.product.id)}
          onClose={closeProductDetail}
          onToggleWishlist={toggleWishlist}
          onAddToCart={(p, c, o, q) => addProductToCart(p, c, o, q, true)}
          onBuyNow={(p, c, o, q) => {
            addProductToCart(p, c, o, q, false);
            closeProductDetail();
            setCompletedOrder(null);
            setCheckoutOpen(true);
          }}
          onSelectRelated={(p) => openProductDetail(p)}
          onShowToast={showToast}
        />
      )}

      <CartDrawer
        open={cartOpen}
        items={cart}
        appliedCouponCode={couponCode}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemove={removeFromCart}
        onApplyCoupon={setCouponCode}
        onOpenCheckout={() => {
          setCartOpen(false);
          setCompletedOrder(null);
          setCheckoutOpen(true);
        }}
        onShowToast={showToast}
      />

      <CheckoutModal
        open={checkoutOpen}
        items={cart}
        couponCode={couponCode}
        completedOrder={completedOrder}
        onClose={() => {
          setCheckoutOpen(false);
          setCompletedOrder(null);
        }}
        onCompleteOrder={handleCompleteOrder}
        onShowToast={showToast}
      />

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(p) => openProductDetail(p)}
      />

      <WishlistOrdersDrawer
        mode={drawerMode}
        wishlistIds={wishlist}
        orders={orders}
        onClose={() => setDrawerMode(null)}
        onToggleWishlist={toggleWishlist}
        onSelectProduct={(p) => openProductDetail(p)}
        onQuickAdd={(p) => addProductToCart(p, p.colors[0], p.options[0], 1, false)}
        onViewReceipt={(order) => {
          setCompletedOrder(order);
          setCheckoutOpen(true);
        }}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-full bg-[#1A1715] text-white text-xs font-bold shadow-2xl border border-white/15 inline-flex items-center gap-2 max-w-[92vw]"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#F5B727] shrink-0" />
          <span className="truncate">{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
