import React, { useState } from 'react';
import { Heart, ShoppingBag, Sparkles, Star, Play } from 'lucide-react';
import type { BadgeType, Product, ProductColor } from '../types';
import { formatKRW, getDiscountPercent } from '../data/products';
import { GoodsMockup } from './GoodsMockup';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onSelect: (product: Product, color: ProductColor) => void;
  onQuickAdd: (product: Product, color: ProductColor, option: string) => void;
}

const BADGE_STYLE: Record<BadgeType, string> = {
  BEST: 'bg-[#1A1715] text-[#FAF7F2]',
  NEW: 'bg-[#2A9D9F] text-white',
  LIMITED: 'bg-[#F25427] text-white',
  MOTION: 'bg-gradient-to-r from-[#F25427] to-[#F5B727] text-white',
  SALE: 'bg-[#D94118] text-white',
  COLLAB: 'bg-[#1F2C45] text-[#FAF7F2]',
};

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onSelect,
  onQuickAdd,
}) => {
  const [selectedColor, setSelectedColor] = useState<ProductColor>(product.colors[0]);
  const [hovered, setHovered] = useState(false);
  const [showQuickOptions, setShowQuickOptions] = useState(false);

  const discountPct = getDiscountPercent(product.price, product.originalPrice);

  return (
    <article
      className="goods-card product-card-container group relative flex flex-col rounded-3xl bg-white border border-[#E6DFD5]/90 overflow-hidden transition-all duration-300 hover:border-[#1A1715]/30 hover:shadow-[0_18px_40px_rgba(26,23,21,0.09)]"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setShowQuickOptions(false);
      }}
    >
      {/* Product Visual Stage */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(product, selectedColor)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(product, selectedColor);
          }
        }}
        aria-label={`${product.name} 상세 보기`}
        className="relative aspect-[4/4.2] w-full bg-gradient-to-b from-[#FAF7F2] to-[#F2ECE2]/75 cursor-pointer overflow-hidden flex items-center justify-center p-4"
      >
        {/* Subtle studio radial light */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(255,255,255,0.85),transparent_70%)] pointer-events-none" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 z-20 flex flex-wrap gap-1.5 max-w-[75%]">
          {product.badges.slice(0, 2).map((badge) => (
            <span
              key={badge}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-[10px] font-bold tracking-wider uppercase shadow-xs ${BADGE_STYLE[badge]}`}
            >
              {badge === 'MOTION' && <Play className="w-2.5 h-2.5 fill-current" />}
              {badge === 'LIMITED' && <Sparkles className="w-2.5 h-2.5" />}
              {badge}
            </span>
          ))}
          {discountPct && (
            <span className="px-2 py-0.5 rounded-full font-mono text-[10px] font-bold bg-[#FFF1EC] text-[#D94118] border border-[#F25427]/25">
              -{discountPct}%
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? `${product.name} 위시리스트에서 제거` : `${product.name} 위시리스트에 추가`}
          className={`absolute top-3 right-3 z-20 w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer ${
            isWishlisted
              ? 'bg-[#F25427] text-white shadow-md scale-105'
              : 'bg-white/85 text-[#5C554E] hover:bg-white hover:text-[#F25427] border border-[#E6DFD5]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Live Goods Mockup */}
        <div className="relative z-10 w-full h-full flex items-center justify-center">
          <GoodsMockup
            mockupType={product.mockupType}
            mascotId={product.mascotId}
            secondaryMascotIds={product.secondaryMascotIds}
            color={selectedColor}
            isMotion={product.isMotion}
            motionGifUrl={product.motionGifUrl}
            playMotion={hovered}
            caption={product.printCaption}
          />
        </div>

        {/* Motion hint pill */}
        {product.isMotion && (
          <div className="absolute bottom-3 left-3 z-20 px-2 py-0.5 rounded-full bg-black/70 text-white font-mono text-[9.5px] backdrop-blur-xs">
            {hovered ? 'LIVE GIF 재생 중' : '마우스 올려 모션 보기'}
          </div>
        )}

        {/* Quick Add Overlay */}
        <div
          className={`absolute inset-x-3 bottom-3 z-20 transition-all duration-200 ${
            hovered || showQuickOptions ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {showQuickOptions ? (
            <div className="rounded-2xl bg-white/95 backdrop-blur-md border border-[#E6DFD5] p-2.5 shadow-lg">
              <div className="flex items-center justify-between mb-1.5 px-1">
                <span className="text-[11px] font-semibold text-[#1A1715]">{product.optionLabel} 선택</span>
                <button
                  type="button"
                  onClick={() => setShowQuickOptions(false)}
                  className="text-[11px] text-[#5C554E] hover:text-[#1A1715] cursor-pointer"
                >
                  닫기
                </button>
              </div>
              <div className="flex flex-wrap gap-1">
                {product.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      onQuickAdd(product, selectedColor, opt);
                      setShowQuickOptions(false);
                    }}
                    className="flex-1 min-w-[42px] px-2 py-1.5 rounded-lg bg-[#FAF7F2] hover:bg-[#1A1715] hover:text-white text-[11px] font-semibold text-[#1A1715] transition-colors cursor-pointer truncate"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (product.options.length === 1) {
                  onQuickAdd(product, selectedColor, product.options[0]);
                } else {
                  setShowQuickOptions(true);
                }
              }}
              className="w-full py-2.5 px-3 rounded-xl bg-[#1A1715]/92 hover:bg-[#F25427] text-white text-xs font-semibold flex items-center justify-center gap-1.5 backdrop-blur-xs shadow-md transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{product.options.length === 1 ? '바로 장바구니 담기' : '빠른 옵션 담기'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Product Info Body */}
      <div className="flex-1 flex flex-col p-3 sm:p-4">
        {/* Swatches & SKU */}
        <div className="flex items-center justify-between gap-2 mb-2 min-w-0">
          <div className="flex items-center gap-1.5 min-w-0" role="radiogroup" aria-label={`${product.name} 컬러 선택`}>
            {product.colors.map((c) => {
              const active = c.id === selectedColor.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  title={c.name}
                  aria-label={c.name}
                  aria-checked={active}
                  role="radio"
                  onClick={() => setSelectedColor(c)}
                  className={`shrink-0 w-4 h-4 sm:w-4.5 sm:h-4.5 rounded-full transition-all cursor-pointer border ${
                    active
                      ? 'ring-2 ring-offset-1 ring-[#1A1715] border-[#1A1715]/40 scale-110'
                      : 'border-[#1A1715]/20 hover:scale-110'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              );
            })}
            <span className="hidden sm:inline ml-1 text-[11px] text-[#5C554E] truncate max-w-[78px]">{selectedColor.name}</span>
          </div>
          <span className="hidden sm:inline shrink-0 whitespace-nowrap font-mono text-[10px] text-[#8B8278]">{product.sku}</span>
        </div>

        {/* Title & Subtitle */}
        <button
          type="button"
          onClick={() => onSelect(product, selectedColor)}
          className="text-left group/title cursor-pointer"
        >
          <h3 className="card-title-responsive font-bold text-[#1A1715] leading-snug line-clamp-2 group-hover/title:text-[#F25427] transition-colors">
            {product.name}
          </h3>
        </button>
        <p className="mt-1 text-xs text-[#5C554E] line-clamp-1">{product.subtitle}</p>

        {/* Bottom Price & Rating */}
        <div className="mt-auto pt-3.5 flex items-end justify-between gap-2 border-t border-[#F2ECE2]">
          <div>
            {product.originalPrice && (
              <div className="font-mono text-[11px] text-[#9A9086] line-through tabular-nums">
                {formatKRW(product.originalPrice)}
              </div>
            )}
            <div className="font-mono text-base font-bold text-[#1A1715] tabular-nums">
              {formatKRW(product.price)}
            </div>
          </div>

          <div className="flex flex-col items-end">
            <div className="flex items-center gap-1 text-xs font-semibold text-[#1A1715]">
              <Star className="w-3.5 h-3.5 fill-[#F5B727] text-[#F5B727]" />
              <span className="font-mono tabular-nums">{product.rating.toFixed(1)}</span>
              <span className="text-[#8B8278] font-normal">({product.reviewCount})</span>
            </div>
            {product.stockLeft <= 10 && (
              <span className="mt-0.5 text-[10px] font-semibold text-[#D94118]">
                품절 임박 · {product.stockLeft}개 남음
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
