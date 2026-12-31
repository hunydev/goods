import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, Sparkles, X } from 'lucide-react';
import type { Product } from '../types';
import { formatKRW, PRODUCTS } from '../data/products';
import { GoodsMockup } from './GoodsMockup';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

const POPULAR_KEYWORDS = ['사이보그', '후디', '머그컵', '스티커', '키캡', '모션', '500 에러', '키링', '장패드', '지니'];

export const SearchModal: React.FC<SearchModalProps> = ({ open, onClose, onSelectProduct }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.filter((p) => p.badges.includes('BEST')).slice(0, 8);
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.nameEn.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.mascotName.toLowerCase().includes(q) ||
        p.mascotId.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[8dvh] px-4 bg-[#1A1715]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="굿즈 검색"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-[28px] bg-[#FAF7F2] border border-[#E6DFD5] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-5 py-4 bg-white border-b border-[#E6DFD5]">
          <Search className="w-5 h-5 text-[#F25427] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="굿즈 이름, 마스코트 포즈, 태그 검색 (예: 사이보그, 머그, 500에러, 키캡...)"
            className="flex-1 bg-transparent text-sm sm:text-base font-medium text-[#1A1715] placeholder:text-[#9A9086] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="검색 닫기"
            className="w-8 h-8 rounded-full hover:bg-[#FAF7F2] flex items-center justify-center text-[#5C554E] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Popular Keywords */}
        <div className="px-5 py-3 border-b border-[#E6DFD5] flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="shrink-0 inline-flex items-center gap-1 text-[11px] font-bold text-[#5C554E]">
            <Sparkles className="w-3 h-3 text-[#F25427]" />
            인기 검색어
          </span>
          {POPULAR_KEYWORDS.map((kw) => (
            <button
              key={kw}
              type="button"
              onClick={() => setQuery(kw)}
              className="shrink-0 px-2.5 py-1 rounded-full bg-white hover:bg-[#1A1715] hover:text-white border border-[#E6DFD5] text-xs font-semibold text-[#1A1715] transition-colors cursor-pointer"
            >
              {kw}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="max-h-[58dvh] overflow-y-auto p-4">
          <div className="text-[11px] font-mono text-[#8B8278] px-1 mb-2.5">
            {query.trim() ? `검색 결과 ${matches.length}건` : '지금 인기 있는 베스트 후니 굿즈'}
          </div>
          {matches.length === 0 ? (
            <div className="py-12 text-center">
              <img
                src="https://mascot.huny.dev/i/magnifier.webp?w=256"
                alt="검색 결과 없음"
                className="w-20 h-20 mx-auto object-contain mb-3"
              />
              <p className="text-sm font-bold text-[#1A1715]">&ldquo;{query}&rdquo;에 맞는 굿즈를 찾지 못했어요</p>
              <p className="mt-1 text-xs text-[#5C554E]">
                커스텀 스튜디오에서 200+ 마스코트 중 원하는 새를 골라 직접 만들 수도 있어요!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {matches.slice(0, 12).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    onSelectProduct(p);
                    onClose();
                  }}
                  className="flex items-center gap-3 p-2.5 rounded-2xl bg-white hover:border-[#F25427] border border-[#E6DFD5] text-left transition-all cursor-pointer group"
                >
                  <div className="w-16 h-16 shrink-0 rounded-xl bg-[#FAF7F2] p-1 flex items-center justify-center">
                    <GoodsMockup
                      mockupType={p.mockupType}
                      mascotId={p.mascotId}
                      secondaryMascotIds={p.secondaryMascotIds}
                      color={p.colors[0]}
                      size="sm"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-[#1A1715] line-clamp-1 group-hover:text-[#F25427]">
                      {p.name}
                    </div>
                    <div className="text-[11px] text-[#5C554E] line-clamp-1 mt-0.5">{p.mascotName}</div>
                    <div className="font-mono text-xs font-extrabold text-[#1A1715] mt-1 tabular-nums">
                      {formatKRW(p.price)}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#9A9086] group-hover:text-[#F25427] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
