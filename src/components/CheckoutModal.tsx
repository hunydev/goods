import React, { useState } from 'react';
import { Check, Copy, CreditCard, PackageCheck, Sparkles, X } from 'lucide-react';
import type { CartItem, VirtualOrder } from '../types';
import { formatKRW } from '../data/products';
import { calculateCartTotals } from './CartDrawer';

interface CheckoutModalProps {
  open: boolean;
  items: CartItem[];
  couponCode: string | null;
  completedOrder: VirtualOrder | null;
  onClose: () => void;
  onCompleteOrder: (order: VirtualOrder) => void;
  onShowToast: (msg: string) => void;
}

const MEMO_PRESETS = [
  '문 앞에 조용히 200 OK 배포해 주세요.',
  '부재 시 CI/CD 파이프라인에 맡겨주세요.',
  '배송 전 슬랙 웹훅 한 번만 날려주세요!',
  '조심조심 500 에러 안 나게 배달 부탁드려요.',
];

const PAYMENT_METHODS = [
  { id: 'hunypay', label: '후니페이 (가상 포인트)', badge: '추천 · 즉시승인' },
  { id: 'commit-pt', label: 'GitHub 커밋 포인트 결제', badge: '잔디 100% 적립' },
  { id: 'mock-card', label: '가상 개발자 법인카드', badge: '청구 ₩0' },
];

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  open,
  items,
  couponCode,
  completedOrder,
  onClose,
  onCompleteOrder,
  onShowToast,
}) => {
  const [recipient, setRecipient] = useState('개발자 후니');
  const [memo, setMemo] = useState(MEMO_PRESETS[0]);
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0].label);
  const [copiedReceipt, setCopiedReceipt] = useState(false);

  if (!open) return null;

  const { subtotal, discount, shipping, total } = calculateCartTotals(items, couponCode);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rand = Math.floor(1000 + Math.random() * 9000);
    const now = new Date();
    const order: VirtualOrder = {
      orderNo: `HN-${now.getFullYear()}-${rand}`,
      createdAt: now.toLocaleString('ko-KR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
      recipient: recipient.trim() || '개발자 후니',
      memo: memo.trim() || MEMO_PRESETS[0],
      paymentMethod,
      couponCode,
      subtotal,
      discount,
      shipping,
      total,
      items: items.map((i) => ({ ...i })),
    };
    onCompleteOrder(order);
  };

  const handleCopyReceipt = async (order: VirtualOrder) => {
    const lines = [
      '====================================',
      '   GOODS.HUNY.DEV VIRTUAL RECEIPT   ',
      '====================================',
      `주문번호: ${order.orderNo}`,
      `발급일시: ${order.createdAt}`,
      `수령인  : ${order.recipient}`,
      `결제수단: ${order.paymentMethod}`,
      '------------------------------------',
      ...order.items.map(
        (i) => `${i.name} (${i.color.name}/${i.option}) x${i.quantity}  ${formatKRW(i.unitPrice * i.quantity)}`
      ),
      '------------------------------------',
      `상품합계: ${formatKRW(order.subtotal)}`,
      `할인금액: -${formatKRW(order.discount)}`,
      `배송비  : ${order.shipping === 0 ? '무료' : formatKRW(order.shipping)}`,
      `최종결제: ${formatKRW(order.total)} (가상 결제 ₩0)`,
      `배송메모: ${order.memo}`,
      '====================================',
      'https://goods.huny.dev · mascot.huny.dev',
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopiedReceipt(true);
      onShowToast('가상 영수증 텍스트가 복사되었습니다!');
      setTimeout(() => setCopiedReceipt(false), 2000);
    } catch {
      onShowToast('영수증 복사에 실패했습니다.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1715]/65 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={completedOrder ? '가상 주문 영수증' : '가상 주문서'}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg max-h-[92dvh] flex flex-col overflow-hidden rounded-[30px] bg-[#FAF7F2] border border-[#E6DFD5] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 z-20 flex items-center justify-between px-6 py-4 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E6DFD5]">
          <div className="flex items-center gap-2">
            {completedOrder ? (
              <PackageCheck className="w-5 h-5 text-[#2A9D9F]" />
            ) : (
              <CreditCard className="w-5 h-5 text-[#F25427]" />
            )}
            <h2 className="text-base font-extrabold text-[#1A1715]">
              {completedOrder ? '가상 주문 완료 · 디지털 영수증' : '가상 주문서 (실제 결제 없음)'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="w-8 h-8 rounded-full bg-white border border-[#E6DFD5] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
        {completedOrder ? (
          <div className="p-6 space-y-5">
            {/* Celebration Header */}
            <div className="text-center">
              <img
                src="https://mascot.huny.dev/gif/anim_cheer_jump.gif"
                alt="주문 완료 만세 후니"
                className="w-28 h-28 mx-auto object-contain"
              />
              <h3 className="mt-2 text-xl font-extrabold text-[#1A1715]">
                200 OK · 가상 주문이 배포되었습니다!
              </h3>
              <p className="mt-1 text-xs text-[#5C554E]">
                실제 결제는 이루어지지 않으며, 아래 영수증은 브라우저 주문 내역에 저장됩니다.
              </p>
            </div>

            {/* Thermal Receipt Card */}
            <div className="relative bg-white border border-[#E6DFD5] rounded-2xl shadow-md overflow-hidden font-mono text-xs text-[#1A1715]">
              <div className="px-5 py-4 border-b border-dashed border-[#D6CEC2] text-center">
                <div className="text-sm font-extrabold tracking-[0.2em]">GOODS.HUNY.DEV</div>
                <div className="text-[10px] text-[#8B8278] mt-0.5">VIRTUAL MERCH FLAGSHIP RECEIPT</div>
                <div className="mt-2 inline-block px-2.5 py-0.5 rounded bg-[#FAF7F2] text-[11px] font-bold">
                  ORDER #{completedOrder.orderNo}
                </div>
              </div>

              <div className="px-5 py-3.5 space-y-1 border-b border-dashed border-[#D6CEC2] text-[11px]">
                <div className="flex justify-between">
                  <span className="text-[#8B8278]">일시</span>
                  <span>{completedOrder.createdAt}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8B8278]">수령인</span>
                  <span>{completedOrder.recipient}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8B8278]">결제수단</span>
                  <span>{completedOrder.paymentMethod}</span>
                </div>
              </div>

              <div className="px-5 py-3.5 space-y-2 border-b border-dashed border-[#D6CEC2]">
                {completedOrder.items.map((item) => (
                  <div key={item.cartKey} className="flex justify-between gap-2 text-[11px]">
                    <div className="min-w-0">
                      <div className="font-sans font-bold text-[#1A1715] truncate">{item.name}</div>
                      <div className="text-[10px] text-[#8B8278]">
                        {item.color.name} · {item.option} × {item.quantity}
                      </div>
                    </div>
                    <span className="shrink-0 font-bold tabular-nums">
                      {formatKRW(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="px-5 py-3.5 space-y-1 text-[11px]">
                <div className="flex justify-between text-[#5C554E]">
                  <span>SUBTOTAL</span>
                  <span>{formatKRW(completedOrder.subtotal)}</span>
                </div>
                {completedOrder.discount > 0 && (
                  <div className="flex justify-between text-[#F25427]">
                    <span>COUPON ({completedOrder.couponCode})</span>
                    <span>-{formatKRW(completedOrder.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#5C554E]">
                  <span>SHIPPING</span>
                  <span>{completedOrder.shipping === 0 ? 'FREE' : formatKRW(completedOrder.shipping)}</span>
                </div>
                <div className="flex justify-between text-sm font-extrabold pt-2 border-t border-dashed border-[#D6CEC2]">
                  <span>TOTAL (VIRTUAL)</span>
                  <span className="text-[#F25427]">{formatKRW(completedOrder.total)}</span>
                </div>
              </div>

              <div className="px-5 py-3 bg-[#FAF7F2] text-[10px] text-[#5C554E] border-t border-dashed border-[#D6CEC2]">
                <div>MEMO: {completedOrder.memo}</div>
                {/* Barcode visual */}
                <div className="mt-3 flex items-center justify-center gap-[2px] h-8 opacity-75" aria-hidden="true">
                  {Array.from({ length: 36 }).map((_, i) => (
                    <span
                      key={i}
                      className="h-full bg-[#1A1715]"
                      style={{ width: i % 5 === 0 ? '3px' : i % 2 === 0 ? '2px' : '1px' }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleCopyReceipt(completedOrder)}
                className="min-h-[46px] rounded-2xl bg-white hover:bg-[#F2ECE2] border border-[#E6DFD5] text-xs font-bold text-[#1A1715] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copiedReceipt ? <Check className="w-4 h-4 text-[#2A9D9F]" /> : <Copy className="w-4 h-4" />}
                <span>{copiedReceipt ? '영수증 복사됨' : '영수증 텍스트 복사'}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[46px] rounded-2xl bg-[#1A1715] hover:bg-[#F25427] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                쇼핑 계속하기
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="p-3.5 rounded-2xl bg-[#FFF4EC] border border-[#F25427]/25 text-xs text-[#7D2B14] leading-relaxed">
              <strong>가상 굿즈 스토어 안내:</strong> 개인정보 수집이나 실제 카드 결제가 전혀 발생하지 않는
              쇼케이스 체크아웃입니다. 마음껏 주문하고 디지털 영수증을 발급받아 보세요!
            </div>

            <div>
              <label htmlFor="checkout-recipient" className="block text-xs font-bold text-[#1A1715] mb-1.5">
                수령인 닉네임
              </label>
              <input
                id="checkout-recipient"
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                maxLength={24}
                required
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#E6DFD5] text-sm font-medium focus:outline-none focus:border-[#1A1715]"
              />
            </div>

            <div>
              <label htmlFor="checkout-memo" className="block text-xs font-bold text-[#1A1715] mb-1.5">
                가상 배송 요청사항
              </label>
              <input
                id="checkout-memo"
                type="text"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                maxLength={60}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#E6DFD5] text-sm focus:outline-none focus:border-[#1A1715]"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {MEMO_PRESETS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setMemo(p)}
                    className="px-2.5 py-1 rounded-full bg-white border border-[#E6DFD5] hover:border-[#F25427] text-[11px] text-[#5C554E] cursor-pointer"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-[#1A1715] mb-2">가상 결제 수단</div>
              <div className="space-y-2">
                {PAYMENT_METHODS.map((pm) => {
                  const active = paymentMethod === pm.label;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.label)}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-white border-[#1A1715] ring-2 ring-[#1A1715]/10'
                          : 'bg-white/60 border-[#E6DFD5] hover:bg-white'
                      }`}
                    >
                      <span className="text-xs font-bold text-[#1A1715]">{pm.label}</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#FAF7F2] font-mono text-[10px] font-bold text-[#2A9D9F]">
                        {pm.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#E6DFD5] space-y-1.5 text-xs">
              <div className="flex justify-between text-[#5C554E]">
                <span>주문 상품 ({items.reduce((s, i) => s + i.quantity, 0)}개)</span>
                <span className="font-mono font-bold text-[#1A1715]">{formatKRW(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#F25427]">
                  <span>쿠폰 할인 ({couponCode})</span>
                  <span className="font-mono font-bold">-{formatKRW(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5C554E]">
                <span>가상 배송비</span>
                <span className="font-mono font-bold text-[#2A9D9F]">{shipping === 0 ? '무료' : formatKRW(shipping)}</span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-[#F2ECE2]">
                <span className="font-extrabold text-[#1A1715]">최종 가상 결제액</span>
                <span className="font-mono text-xl font-extrabold text-[#F25427]">{formatKRW(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full min-h-[52px] rounded-2xl bg-[#F25427] hover:bg-[#D94118] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-[0_12px_24px_rgba(242,84,39,0.28)] transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{formatKRW(total)} 가상 결제 및 영수증 발급</span>
            </button>
          </form>
        )}
        </div>
      </div>
    </div>
  );
};
