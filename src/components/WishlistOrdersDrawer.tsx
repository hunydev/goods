import React, { useEffect } from 'react';
import { Heart, Receipt, ShoppingBag, Trash2, X } from 'lucide-react';
import type { Product, VirtualOrder } from '../types';
import { formatKRW, PRODUCTS } from '../data/products';
import { GoodsMockup } from './GoodsMockup';

interface WishlistOrdersDrawerProps {
  mode: 'wishlist' | 'orders' | null;
  wishlistIds: string[];
  orders: VirtualOrder[];
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onViewReceipt: (order: VirtualOrder) => void;
}

export const WishlistOrdersDrawer: React.FC<WishlistOrdersDrawerProps> = ({
  mode,
  wishlistIds,
  orders,
  onClose,
  onToggleWishlist,
  onSelectProduct,
  onQuickAdd,
  onViewReceipt,
}) => {
  useEffect(() => {
    if (!mode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, onClose]);

  if (!mode) return null;

  const wishProducts = PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1A1715]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'wishlist' ? '위시리스트' : '가상 주문 내역'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-[100dvh] bg-[#FAF7F2] border-l border-[#E6DFD5] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 bg-white border-b border-[#E6DFD5]">
          <div className="flex items-center gap-2">
            {mode === 'wishlist' ? (
              <Heart className="w-5 h-5 text-[#F25427] fill-current" />
            ) : (
              <Receipt className="w-5 h-5 text-[#2A9D9F]" />
            )}
            <h2 className="text-base font-extrabold text-[#1A1715]">
              {mode === 'wishlist' ? `위시리스트 (${wishProducts.length})` : `가상 주문 영수증 (${orders.length})`}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="w-9 h-9 rounded-full hover:bg-[#FAF7F2] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {mode === 'wishlist' ? (
            wishProducts.length === 0 ? (
              <div className="py-16 text-center">
                <img
                  src="https://mascot.huny.dev/i/wink_heart.webp?w=256"
                  alt="위시리스트 비어있음"
                  className="w-24 h-24 mx-auto object-contain mb-3"
                />
                <p className="text-sm font-bold text-[#1A1715]">찜해둔 후니 굿즈가 아직 없어요</p>
                <p className="mt-1 text-xs text-[#5C554E]">마음에 드는 상품의 하트를 눌러 모아보세요.</p>
              </div>
            ) : (
              wishProducts.map((p) => (
                <div key={p.id} className="flex gap-3 p-3 rounded-2xl bg-white border border-[#E6DFD5]">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectProduct(p);
                      onClose();
                    }}
                    className="w-20 h-20 shrink-0 rounded-xl bg-[#FAF7F2] p-1 flex items-center justify-center cursor-pointer"
                  >
                    <GoodsMockup mockupType={p.mockupType} mascotId={p.mascotId} color={p.colors[0]} size="sm" />
                  </button>
                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectProduct(p);
                          onClose();
                        }}
                        className="text-left text-xs font-bold text-[#1A1715] hover:text-[#F25427] line-clamp-2 cursor-pointer"
                      >
                        {p.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(p.id)}
                        aria-label="위시리스트 제거"
                        className="text-[#9A9086] hover:text-[#D94118] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="font-mono text-sm font-extrabold text-[#1A1715] mt-1">
                      {formatKRW(p.price)}
                    </div>
                    <button
                      type="button"
                      onClick={() => onQuickAdd(p)}
                      className="mt-auto self-start px-3 py-1 rounded-lg bg-[#1A1715] hover:bg-[#F25427] text-white text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="w-3 h-3" />
                      <span>장바구니 담기</span>
                    </button>
                  </div>
                </div>
              ))
            )
          ) : orders.length === 0 ? (
            <div className="py-16 text-center">
              <img
                src="https://mascot.huny.dev/i/document.webp?w=256"
                alt="주문 내역 없음"
                className="w-24 h-24 mx-auto object-contain mb-3"
              />
              <p className="text-sm font-bold text-[#1A1715]">아직 발급된 가상 영수증이 없어요</p>
              <p className="mt-1 text-xs text-[#5C554E]">장바구니에서 가상 주문을 완료하면 여기에 기록됩니다.</p>
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.orderNo} className="p-4 rounded-2xl bg-white border border-[#E6DFD5] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-extrabold text-[#1A1715]">{order.orderNo}</span>
                  <span className="font-mono text-[11px] text-[#8B8278]">{order.createdAt}</span>
                </div>
                <div className="text-xs text-[#5C554E] line-clamp-2">
                  {order.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#F2ECE2]">
                  <span className="font-mono text-sm font-extrabold text-[#F25427]">
                    {formatKRW(order.total)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onViewReceipt(order);
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#FAF7F2] hover:bg-[#1A1715] hover:text-white border border-[#E6DFD5] text-xs font-bold transition-colors cursor-pointer"
                  >
                    영수증 다시 보기
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
