import React, { useEffect, useState } from 'react';
import {
  Check,
  ExternalLink,
  Heart,
  Minus,
  Play,
  Plus,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  ThumbsUp,
  Truck,
  X,
} from 'lucide-react';
import type { Product, ProductColor } from '../types';
import { formatKRW, getDiscountPercent, getProductPhotoUrl, PRODUCTS } from '../data/products';
import { getMascotDetailUrl, getMascotImageUrl, getMascotPngUrl } from '../data/mascots';

interface ProductDetailModalProps {
  product: Product;
  initialColor?: ProductColor;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, color: ProductColor, option: string, quantity: number) => void;
  onBuyNow: (product: Product, color: ProductColor, option: string, quantity: number) => void;
  onSelectRelated: (product: Product) => void;
  onShowToast: (msg: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  initialColor,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
  onSelectRelated,
  onShowToast,
}) => {
  const [selectedColor, setSelectedColor] = useState<ProductColor>(initialColor ?? product.colors[0]);
  const [selectedOption, setSelectedOption] = useState<string>(product.options[0]);
  const [quantity, setQuantity] = useState<number>(1);
  const [viewMode, setViewMode] = useState<'photo' | 'artwork' | 'motion'>('photo');
  const [activeTab, setActiveTab] = useState<'story' | 'specs' | 'reviews'>('story');
  const [helpfulMap, setHelpfulMap] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setSelectedColor(initialColor ?? product.colors[0]);
    setSelectedOption(product.options[0]);
    setQuantity(1);
    setViewMode('photo');
    setActiveTab('story');
  }, [product, initialColor]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const discountPct = getDiscountPercent(product.price, product.originalPrice);

  const related = PRODUCTS.filter(
    (p) => p.id !== product.id && (p.category === product.category || p.collection === product.collection)
  ).slice(0, 4);

  const handleShare = async () => {
    const url = `${window.location.origin}/product/${product.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      onShowToast('상품 공유 링크가 클립보드에 복사되었습니다!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onShowToast(url);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1A1715]/60 backdrop-blur-xs p-0 sm:p-4 md:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[94dvh] sm:max-h-[90dvh] flex flex-col overflow-hidden rounded-t-[28px] sm:rounded-[32px] bg-[#FAF7F2] border border-[#E6DFD5] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Top Bar */}
        <div className="shrink-0 z-30 flex items-center justify-between px-5 sm:px-7 py-3.5 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E6DFD5]">
          <div className="flex items-center gap-2 text-xs font-mono text-[#5C554E]">
            <span className="px-2 py-0.5 rounded-md bg-white border border-[#E6DFD5] font-bold text-[#1A1715]">
              {product.sku}
            </span>
            <span className="hidden sm:inline">/</span>
            <span className="hidden sm:inline uppercase">{product.collection}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="h-9 px-3 rounded-full bg-white hover:bg-[#F2ECE2] border border-[#E6DFD5] text-xs font-semibold text-[#1A1715] inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#2A9D9F]" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copied ? '복사됨' : '링크 공유'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="상품 상세 닫기"
              className="w-9 h-9 rounded-full bg-white hover:bg-[#1A1715] hover:text-white border border-[#E6DFD5] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
        {/* Main 2-Column Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 p-5 sm:p-7">
          {/* Left: Photorealistic Product Studio View */}
          <div className="lg:col-span-6 flex flex-col gap-3">
            <div className="relative aspect-square w-full rounded-3xl bg-[#F4EFE7] border border-[#E6DFD5] overflow-hidden flex items-center justify-center">
              {viewMode === 'artwork' ? (
                <div className="relative z-10 flex flex-col items-center justify-center w-full h-full p-8 bg-studio-dots">
                  <img
                    src={getMascotPngUrl(product.mascotId)}
                    alt={`${product.mascotName} 원본 투명 PNG`}
                    className="w-[74%] h-[74%] object-contain drop-shadow-[0_14px_24px_rgba(26,23,21,0.16)]"
                  />
                  <span className="mt-3 px-3 py-1 rounded-full bg-white/95 border border-[#E6DFD5] font-mono text-[11px] text-[#5C554E]">
                    원본 에셋 · {product.mascotId}.png (1024×1024)
                  </span>
                </div>
              ) : viewMode === 'motion' && product.motionGifUrl ? (
                <div className="relative z-10 flex flex-col items-center justify-center w-full h-full p-8 bg-[#14171D]">
                  <img
                    src={product.motionGifUrl}
                    alt={`${product.name} 모션 에디션 GIF`}
                    className="w-[72%] h-[72%] object-contain drop-shadow-[0_16px_30px_rgba(242,84,39,0.3)]"
                  />
                  <span className="mt-3 px-3 py-1 rounded-full bg-[#F25427] text-white font-mono text-[11px] font-bold">
                    LIVE MOTION GIF PREVIEW
                  </span>
                </div>
              ) : (
                <img
                  src={getProductPhotoUrl(product.slug)}
                  alt={`${product.name} 스튜디오 제품 사진`}
                  className="w-full h-full object-cover"
                />
              )}

              {/* View Mode Switcher */}
              <div className="absolute bottom-3.5 inset-x-3.5 z-20 flex items-center justify-between gap-2">
                <div className="inline-flex rounded-full bg-white/94 backdrop-blur-md border border-[#E6DFD5] p-1 shadow-md">
                  <button
                    type="button"
                    onClick={() => setViewMode('photo')}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      viewMode === 'photo' ? 'bg-[#1A1715] text-white' : 'text-[#5C554E] hover:text-[#1A1715]'
                    }`}
                  >
                    스튜디오 사진
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('artwork')}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      viewMode === 'artwork' ? 'bg-[#1A1715] text-white' : 'text-[#5C554E] hover:text-[#1A1715]'
                    }`}
                  >
                    원본 마스코트
                  </button>
                  {product.isMotion && (
                    <button
                      type="button"
                      onClick={() => setViewMode('motion')}
                      className={`px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                        viewMode === 'motion' ? 'bg-[#F25427] text-white' : 'text-[#F25427]'
                      }`}
                    >
                      <Play className="w-3 h-3 fill-current" />
                      모션
                    </button>
                  )}
                </div>

                <a
                  href={getMascotDetailUrl(product.mascotId)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/94 hover:bg-white border border-[#E6DFD5] text-[11px] font-semibold text-[#5C554E] hover:text-[#F25427] shadow-md transition-colors"
                >
                  <span>mascot.huny.dev</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Mascot Credit Banner */}
            <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-white border border-[#E6DFD5]">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={getMascotImageUrl(product.mascotId, 128)}
                  alt={product.mascotName}
                  className="w-10 h-10 rounded-xl bg-[#FAF7F2] p-1 object-contain border border-[#E6DFD5]"
                />
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-[#8B8278]">FEATURED MASCOT ASSET</div>
                  <div className="text-xs font-bold text-[#1A1715] truncate">{product.mascotName}</div>
                </div>
              </div>
              <a
                href={getMascotDetailUrl(product.mascotId)}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 text-xs font-semibold text-[#2A9D9F] hover:underline inline-flex items-center gap-1"
              >
                아카이브 보기
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Right: Purchase & Options Panel */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="flex flex-wrap items-center gap-1.5 mb-2">
              {product.badges.map((b) => (
                <span key={b} className="px-2.5 py-0.5 rounded-full bg-[#1A1715] text-white font-mono text-[10px] font-bold">
                  {b}
                </span>
              ))}
              {product.stockLeft <= 12 && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#FFF1EC] text-[#D94118] text-[11px] font-semibold">
                  재고 {product.stockLeft}개 남음
                </span>
              )}
            </div>

            <h2 id="pdp-title" className="text-2xl sm:text-3xl font-extrabold text-[#1A1715] leading-tight">
              {product.name}
            </h2>
            <p className="mt-1 text-sm text-[#5C554E]">{product.subtitle}</p>

            {/* Rating & Price */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E6DFD5]">
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-2xl sm:text-3xl font-extrabold text-[#1A1715] tabular-nums">
                  {formatKRW(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="font-mono text-sm text-[#9A9086] line-through tabular-nums">
                    {formatKRW(product.originalPrice)}
                  </span>
                )}
                {discountPct && (
                  <span className="font-mono text-sm font-bold text-[#F25427]">{discountPct}% OFF</span>
                )}
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('reviews')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1A1715] hover:text-[#F25427] cursor-pointer"
              >
                <Star className="w-4 h-4 fill-[#F5B727] text-[#F5B727]" />
                <span className="font-mono">{product.rating.toFixed(1)}</span>
                <span className="text-[#5C554E] underline underline-offset-4">리뷰 {product.reviewCount}개</span>
              </button>
            </div>

            {/* Color Selection */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="font-bold text-[#1A1715]">컬러 선택</span>
                <span className="font-medium text-[#5C554E]">{selectedColor.name}</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((c) => {
                  const active = c.id === selectedColor.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-white border-[#1A1715] ring-2 ring-[#1A1715]/15 text-[#1A1715]'
                          : 'bg-white/60 border-[#E6DFD5] text-[#5C554E] hover:bg-white'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-black/15"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Option Selection */}
            <div className="mt-5">
              <div className="text-xs font-bold text-[#1A1715] mb-2.5">{product.optionLabel}</div>
              <div className="flex flex-wrap gap-2">
                {product.options.map((opt) => {
                  const active = opt === selectedOption;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSelectedOption(opt)}
                      className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#1A1715] text-white border-[#1A1715]'
                          : 'bg-white text-[#1A1715] border-[#E6DFD5] hover:border-[#1A1715]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & Subtotal */}
            <div className="mt-5 flex items-center justify-between p-3.5 rounded-2xl bg-white border border-[#E6DFD5]">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-[#1A1715]">수량</span>
                <div className="inline-flex items-center rounded-xl border border-[#E6DFD5] bg-[#FAF7F2]">
                  <button
                    type="button"
                    aria-label="수량 줄이기"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-9 h-9 flex items-center justify-center text-[#1A1715] hover:text-[#F25427] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-9 text-center font-mono text-sm font-bold tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    aria-label="수량 늘리기"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    className="w-9 h-9 flex items-center justify-center text-[#1A1715] hover:text-[#F25427] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-[#5C554E]">총 상품 금액</div>
                <div className="font-mono text-lg font-extrabold text-[#F25427] tabular-nums">
                  {formatKRW(product.price * quantity)}
                </div>
              </div>
            </div>

            {/* Primary CTA Buttons */}
            <div className="mt-5 grid grid-cols-12 gap-2.5">
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label="위시리스트 토글"
                className={`col-span-2 min-h-[50px] rounded-2xl border flex items-center justify-center transition-colors cursor-pointer ${
                  isWishlisted
                    ? 'bg-[#FFF1EC] border-[#F25427] text-[#F25427]'
                    : 'bg-white border-[#E6DFD5] text-[#1A1715] hover:border-[#1A1715]'
                }`}
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => onAddToCart(product, selectedColor, selectedOption, quantity)}
                className="col-span-5 min-h-[50px] rounded-2xl bg-white hover:bg-[#F2ECE2] border-2 border-[#1A1715] text-[#1A1715] font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>장바구니 담기</span>
              </button>
              <button
                type="button"
                onClick={() => onBuyNow(product, selectedColor, selectedOption, quantity)}
                className="col-span-5 min-h-[50px] rounded-2xl bg-[#F25427] hover:bg-[#D94118] text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-[0_10px_22px_rgba(242,84,39,0.28)] transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>바로 가상주문</span>
              </button>
            </div>

            {/* Trust Micro-Badges */}
            <div className="mt-4 grid grid-cols-2 gap-2 text-[11px] text-[#5C554E]">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/80 border border-[#E6DFD5]">
                <Truck className="w-4 h-4 text-[#2A9D9F] shrink-0" />
                <span>₩50,000 이상 무료 가상 로켓배송</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/80 border border-[#E6DFD5]">
                <ShieldCheck className="w-4 h-4 text-[#F25427] shrink-0" />
                <span>실제 결제 없는 100% 가상 스토어 체험</span>
              </div>
            </div>

            {/* Details Tabs */}
            <div className="mt-6 pt-5 border-t border-[#E6DFD5]">
              <div className="flex gap-2 mb-4">
                {[
                  { id: 'story', label: '디자인 스토리' },
                  { id: 'specs', label: '소재 · 규격' },
                  { id: 'reviews', label: `리뷰 (${product.reviews.length})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id as 'story' | 'specs' | 'reviews')}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-[#1A1715] text-white'
                        : 'bg-white border border-[#E6DFD5] text-[#5C554E] hover:text-[#1A1715]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {activeTab === 'story' && (
                <div className="space-y-3 text-sm leading-relaxed text-[#3D3732]">
                  <p>{product.story}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {product.tags.map((tag) => (
                      <span key={tag} className="px-2.5 py-1 rounded-full bg-white border border-[#E6DFD5] text-xs text-[#5C554E]">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'specs' && (
                <dl className="divide-y divide-[#E6DFD5] rounded-2xl bg-white border border-[#E6DFD5] overflow-hidden">
                  {product.specs.map((s) => (
                    <div key={s.label} className="grid grid-cols-3 gap-2 px-4 py-2.5 text-xs">
                      <dt className="font-bold text-[#5C554E]">{s.label}</dt>
                      <dd className="col-span-2 text-[#1A1715] font-medium">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-3">
                  {product.reviews.map((rev) => {
                    const voted = Boolean(helpfulMap[rev.id]);
                    return (
                      <div key={rev.id} className="p-3.5 rounded-2xl bg-white border border-[#E6DFD5]">
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#1A1715]">{rev.author}</span>
                            <span className="px-2 py-0.5 rounded-full bg-[#FAF7F2] text-[10px] text-[#5C554E]">
                              {rev.role}
                            </span>
                          </div>
                          <span className="font-mono text-[10px] text-[#8B8278]">{rev.date}</span>
                        </div>
                        <div className="flex items-center gap-2 mb-2">
                          <div className="flex items-center">
                            {Array.from({ length: rev.rating }).map((_, idx) => (
                              <Star key={idx} className="w-3 h-3 fill-[#F5B727] text-[#F5B727]" />
                            ))}
                          </div>
                          <span className="text-[11px] text-[#8B8278]">옵션: {rev.option}</span>
                        </div>
                        <p className="text-xs leading-relaxed text-[#3D3732]">{rev.comment}</p>
                        <button
                          type="button"
                          onClick={() => setHelpfulMap((m) => ({ ...m, [rev.id]: !m[rev.id] }))}
                          className={`mt-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                            voted
                              ? 'bg-[#FFF1EC] border-[#F25427] text-[#F25427]'
                              : 'bg-[#FAF7F2] border-[#E6DFD5] text-[#5C554E] hover:text-[#1A1715]'
                          }`}
                        >
                          <ThumbsUp className="w-3 h-3" />
                          <span>도움돼요 {rev.helpful + (voted ? 1 : 0)}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="px-5 sm:px-7 pb-7 pt-5 border-t border-[#E6DFD5]">
            <h3 className="text-sm font-extrabold text-[#1A1715] mb-3.5">함께 코디하면 좋은 후니 굿즈</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {related.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectRelated(item)}
                  className="text-left rounded-2xl bg-white border border-[#E6DFD5] hover:border-[#F25427] p-2.5 transition-all cursor-pointer group"
                >
                  <div className="aspect-square rounded-xl bg-[#F4EFE7] overflow-hidden mb-2">
                    <img
                      src={getProductPhotoUrl(item.slug)}
                      alt={item.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="text-xs font-bold text-[#1A1715] line-clamp-1 group-hover:text-[#F25427]">
                    {item.name}
                  </div>
                  <div className="font-mono text-xs font-bold text-[#5C554E] mt-0.5 tabular-nums">
                    {formatKRW(item.price)}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
        </div>
      </div>
    </div>
  );
};
