import React, { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Sparkles, Tag, Trash2, Truck, X } from 'lucide-react';
import type { CartItem } from '../types';
import { formatKRW, getProductPhotoUrl, STORE_COUPONS } from '../data/products';
import { GoodsMockup } from './GoodsMockup';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  appliedCouponCode: string | null;
  onClose: () => void;
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemove: (cartKey: string) => void;
  onApplyCoupon: (code: string | null) => void;
  onOpenCheckout: () => void;
  onShowToast: (msg: string) => void;
}

export const FREE_SHIPPING_THRESHOLD = 50000;
export const BASE_SHIPPING_FEE = 3000;

export function calculateCartTotals(items: CartItem[], couponCode: string | null) {
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const coupon = couponCode ? STORE_COUPONS.find((c) => c.code === couponCode) : undefined;
  let discount = 0;
  let freeShippingByCoupon = false;

  if (coupon && subtotal > 0) {
    if (!coupon.minSubtotal || subtotal >= coupon.minSubtotal) {
      if (coupon.type === 'percent') {
        discount = Math.round((subtotal * coupon.value) / 100);
      } else if (coupon.type === 'fixed') {
        discount = Math.min(subtotal, coupon.value);
      } else if (coupon.type === 'free-shipping') {
        freeShippingByCoupon = true;
      }
    }
  }

  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD || freeShippingByCoupon
      ? 0
      : BASE_SHIPPING_FEE;

  const total = Math.max(0, subtotal - discount + shipping);
  return { subtotal, discount, shipping, total, coupon };
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  appliedCouponCode,
  onClose,
  onUpdateQty,
  onRemove,
  onApplyCoupon,
  onOpenCheckout,
  onShowToast,
}) => {
  const [couponInput, setCouponInput] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const { subtotal, discount, shipping, total, coupon } = calculateCartTotals(items, appliedCouponCode);
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const handleApplyInput = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    const found = STORE_COUPONS.find((c) => c.code === code);
    if (!found) {
      onShowToast('유효하지 않은 가상 쿠폰입니다. HUNYBIRD20 을 입력해보세요!');
      return;
    }
    if (found.minSubtotal && subtotal < found.minSubtotal) {
      onShowToast(`${found.code} 쿠폰은 ${formatKRW(found.minSubtotal)} 이상 주문 시 적용됩니다.`);
      return;
    }
    onApplyCoupon(found.code);
    setCouponInput('');
    onShowToast(`쿠폰 ${found.code} 적용 완료!`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1A1715]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="장바구니"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-[100dvh] bg-[#FAF7F2] border-l border-[#E6DFD5] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-white border-b border-[#E6DFD5]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#F25427]" />
            <h2 className="text-base font-extrabold text-[#1A1715]">장바구니</h2>
            <span className="px-2 py-0.5 rounded-full bg-[#1A1715] text-white font-mono text-xs font-bold">
              {items.reduce((s, i) => s + i.quantity, 0)}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="장바구니 닫기"
            className="w-9 h-9 rounded-full hover:bg-[#FAF7F2] flex items-center justify-center text-[#5C554E] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Gauge */}
        <div className="px-5 py-3 bg-[#FFF8F3] border-b border-[#F2E3D7]">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#1A1715]">
              <Truck className="w-3.5 h-3.5 text-[#F25427]" />
              {remainingForFree === 0 ? (
                <span className="text-[#2A9D9F]">무료 가상 로켓배송 조건 달성!</span>
              ) : (
                <span>
                  <strong className="font-mono text-[#F25427]">{formatKRW(remainingForFree)}</strong> 더 담으면 무료배송
                </span>
              )}
            </span>
            <span className="font-mono text-[11px] font-bold text-[#5C554E]">{progressPct}%</span>
          </div>
          <div className="h-2 rounded-full bg-[#EAE0D5] overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${progressPct}%`,
                backgroundColor: remainingForFree === 0 ? '#2A9D9F' : '#F25427',
              }}
            />
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <img
                src="https://mascot.huny.dev/i/box_carry.webp?w=256"
                alt="빈 장바구니 후니"
                className="w-28 h-28 object-contain mb-4 opacity-90"
              />
              <p className="text-base font-bold text-[#1A1715]">아직 장바구니가 비어 있어요</p>
              <p className="mt-1 text-xs text-[#5C554E]">
                귀여운 후니 굿즈나 커스텀 스튜디오 작품을 담아보세요!
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 px-5 py-2.5 rounded-full bg-[#1A1715] text-white text-xs font-bold hover:bg-[#F25427] transition-colors cursor-pointer"
              >
                굿즈 둘러보기
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.cartKey}
                className="flex gap-3.5 p-3 rounded-2xl bg-white border border-[#E6DFD5]"
              >
                <div className="w-20 h-20 shrink-0 rounded-xl bg-[#F4EFE7] border border-[#F2ECE2] overflow-hidden flex items-center justify-center">
                  {item.isCustom ? (
                    <div className="w-full h-full p-1">
                      <GoodsMockup
                        mockupType={item.mockupType}
                        mascotId={item.mascotId}
                        secondaryMascotIds={item.secondaryMascotIds}
                        color={item.color}
                        caption={item.customText}
                        size="sm"
                      />
                    </div>
                  ) : (
                    <img
                      src={getProductPhotoUrl(item.slug)}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xs font-bold text-[#1A1715] line-clamp-2 leading-snug">
                      {item.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onRemove(item.cartKey)}
                      aria-label={`${item.name} 삭제`}
                      className="text-[#9A9086] hover:text-[#D94118] p-0.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[#5C554E]">
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-black/20"
                      style={{ backgroundColor: item.color.hex }}
                    />
                    <span>{item.color.name}</span>
                    <span>·</span>
                    <span>{item.option}</span>
                  </div>
                  {item.customText && (
                    <div className="mt-0.5 font-mono text-[10px] text-[#2A9D9F] truncate">
                      각인: &ldquo;{item.customText}&rdquo;
                    </div>
                  )}

                  <div className="mt-auto pt-2 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-lg border border-[#E6DFD5] bg-[#FAF7F2]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartKey, -1)}
                        aria-label="수량 감소"
                        className="w-7 h-7 flex items-center justify-center hover:text-[#F25427] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center font-mono text-xs font-bold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartKey, 1)}
                        aria-label="수량 증가"
                        className="w-7 h-7 flex items-center justify-center hover:text-[#F25427] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="font-mono text-sm font-extrabold text-[#1A1715] tabular-nums">
                      {formatKRW(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer: Coupons + Summary + Checkout CTA */}
        {items.length > 0 && (
          <div className="border-t border-[#E6DFD5] bg-white px-5 pt-4 pb-safe space-y-3.5">
            {/* Coupon Form */}
            <div>
              <form onSubmit={handleApplyInput} className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-[#8B8278] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="가상 쿠폰 코드 (예: HUNYBIRD20)"
                    className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#E6DFD5] text-xs font-mono uppercase focus:outline-none focus:border-[#1A1715]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-xl bg-[#1A1715] hover:bg-[#F25427] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  적용
                </button>
              </form>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {STORE_COUPONS.map((c) => {
                  const active = appliedCouponCode === c.code;
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => onApplyCoupon(active ? null : c.code)}
                      className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-bold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#FFF1EC] border-[#F25427] text-[#D94118]'
                          : 'bg-[#FAF7F2] border-[#E6DFD5] text-[#5C554E] hover:border-[#1A1715]'
                      }`}
                    >
                      {c.code} {active ? '✕' : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="space-y-1.5 text-xs pt-1 border-t border-[#F2ECE2]">
              <div className="flex justify-between text-[#5C554E]">
                <span>상품 합계</span>
                <span className="font-mono font-semibold text-[#1A1715] tabular-nums">{formatKRW(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#F25427] font-semibold">
                  <span>쿠폰 할인 ({coupon?.code})</span>
                  <span className="font-mono tabular-nums">-{formatKRW(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5C554E]">
                <span>가상 배송비</span>
                <span className="font-mono font-semibold text-[#2A9D9F] tabular-nums">
                  {shipping === 0 ? '무료' : formatKRW(shipping)}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-[#E6DFD5]">
                <span className="text-sm font-extrabold text-[#1A1715]">총 가상 결제금액</span>
                <span className="font-mono text-xl font-extrabold text-[#F25427] tabular-nums">
                  {formatKRW(total)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenCheckout}
              className="w-full min-h-[50px] rounded-2xl bg-[#F25427] hover:bg-[#D94118] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-[0_12px_24px_rgba(242,84,39,0.28)] transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>가상 주문서 작성하기</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
