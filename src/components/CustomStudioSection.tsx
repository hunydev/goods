import React, { useEffect, useMemo, useState } from 'react';
import { Palette, RefreshCw, Search, ShoppingBag, Sparkles, Wand2 } from 'lucide-react';
import type { CartItem, MascotAsset, MockupType, ProductColor } from '../types';
import { getMascotImageUrl, MASCOT_CATEGORY_LABELS, SEED_MASCOTS } from '../data/mascots';
import { formatKRW } from '../data/products';
import { GoodsMockup } from './GoodsMockup';

interface CustomStudioSectionProps {
  onAddCustomToCart: (item: CartItem) => void;
}

const STUDIO_BASES: { id: MockupType; label: string; price: number; defaultOption: string }[] = [
  { id: 'tshirt', label: '오버핏 티셔츠', price: 39000, defaultOption: 'L (커스텀)' },
  { id: 'hoodie', label: '헤비 후디', price: 75000, defaultOption: 'L (커스텀)' },
  { id: 'mug', label: '세라믹 머그', price: 23000, defaultOption: '380ml (커스텀)' },
  { id: 'tumbler', label: '더블월 텀블러', price: 37000, defaultOption: '500ml (커스텀)' },
  { id: 'tote', label: '캔버스 토트백', price: 31000, defaultOption: '스탠다드 (커스텀)' },
  { id: 'phonecase', label: '맥세이프 케이스', price: 30000, defaultOption: 'iPhone 16 Pro' },
  { id: 'keyring', label: '에폭시 키링', price: 14000, defaultOption: 'D링 (커스텀)' },
  { id: 'deskmat', label: 'XL 장패드', price: 34000, defaultOption: '900×400mm' },
];

const STUDIO_COLORS: ProductColor[] = [
  { id: 'cream', name: '웜 크림', hex: '#F7F3EA', textHex: '#1A1715' },
  { id: 'charcoal', name: '딥 차콜', hex: '#23262B', textHex: '#FAF7F2' },
  { id: 'huny', name: '후니 오렌지', hex: '#F25427', textHex: '#FFFFFF' },
  { id: 'teal', name: '시그니처 틸', hex: '#2A9D9F', textHex: '#FFFFFF' },
  { id: 'navy', name: '미드나잇 네이비', hex: '#1F2C45', textHex: '#FAF7F2' },
  { id: 'forest', name: '파인 포레스트', hex: '#254438', textHex: '#FAF7F2' },
  { id: 'sand', name: '오트밀 샌드', hex: '#E4DACB', textHex: '#1A1715' },
];

const CAPTION_PRESETS = [
  'SHIP IT // 200 OK',
  'LGTM! APPROVED',
  'DEPLOY ON FRIDAY',
  '404 SLEEP NOT FOUND',
  'CAFFEINE.INIT()',
  'HUNY.DEV STUDIO',
];

export const CustomStudioSection: React.FC<CustomStudioSectionProps> = ({ onAddCustomToCart }) => {
  const [mascots, setMascots] = useState<MascotAsset[]>(SEED_MASCOTS);
  const [catalogLoadedCount, setCatalogLoadedCount] = useState<number>(SEED_MASCOTS.length);
  const [selectedMascot, setSelectedMascot] = useState<MascotAsset>(SEED_MASCOTS[0]);
  const [selectedBase, setSelectedBase] = useState(STUDIO_BASES[0]);
  const [selectedColor, setSelectedColor] = useState<ProductColor>(STUDIO_COLORS[0]);
  const [caption, setCaption] = useState<string>('SHIP IT // 200 OK');
  const [artScale, setArtScale] = useState<number>(1);
  const [mascotQuery, setMascotQuery] = useState<string>('');
  const [mascotCat, setMascotCat] = useState<string>('all');

  useEffect(() => {
    let cancelled = false;
    fetch('https://mascot.huny.dev/api/catalog')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data || !Array.isArray(data.items)) return;
        const parsed: MascotAsset[] = data.items
          .filter((x: { mediaType?: string; id?: string }) => x.mediaType === 'image' && x.id)
          .map((x: { id: string; nameKo?: string; nameEn?: string; category?: string; tags?: string[] }) => ({
            id: x.id,
            nameKo: x.nameKo || x.id,
            nameEn: x.nameEn || x.id,
            category: x.category || 'origin_lineage',
            mediaType: 'image' as const,
            imageUrl: getMascotImageUrl(x.id, 256),
            tags: Array.isArray(x.tags) ? x.tags : [],
          }));
        if (parsed.length > 0) {
          setMascots(parsed);
          setCatalogLoadedCount(parsed.length);
        }
      })
      .catch(() => {
        // Fallback silently to curated SEED_MASCOTS
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredMascots = useMemo(() => {
    const q = mascotQuery.trim().toLowerCase();
    return mascots.filter((m) => {
      if (mascotCat !== 'all' && m.category !== mascotCat) return false;
      if (!q) return true;
      return (
        m.nameKo.toLowerCase().includes(q) ||
        m.nameEn.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [mascots, mascotCat, mascotQuery]);

  const handleRandomize = () => {
    const randMascot = mascots[Math.floor(Math.random() * mascots.length)];
    const randBase = STUDIO_BASES[Math.floor(Math.random() * STUDIO_BASES.length)];
    const randColor = STUDIO_COLORS[Math.floor(Math.random() * STUDIO_COLORS.length)];
    const randCaption = CAPTION_PRESETS[Math.floor(Math.random() * CAPTION_PRESETS.length)];
    setSelectedMascot(randMascot);
    setSelectedBase(randBase);
    setSelectedColor(randColor);
    setCaption(randCaption);
  };

  const handleAdd = () => {
    const cleanCaption = caption.trim().slice(0, 28);
    const cartItem: CartItem = {
      cartKey: `custom-${selectedBase.id}-${selectedMascot.id}-${selectedColor.id}-${cleanCaption}`,
      productId: `custom-${selectedBase.id}`,
      slug: 'custom-studio',
      name: `[커스텀] ${selectedMascot.nameKo} ${selectedBase.label}`,
      sku: `HN-CU-${selectedMascot.id.slice(0, 4).toUpperCase()}`,
      mockupType: selectedBase.id,
      mascotId: selectedMascot.id,
      color: selectedColor,
      option: selectedBase.defaultOption,
      unitPrice: selectedBase.price,
      quantity: 1,
      customText: cleanCaption || undefined,
      isCustom: true,
    };
    onAddCustomToCart(cartItem);
  };

  return (
    <section id="custom-studio" className="relative py-16 sm:py-24 bg-[#14171D] text-[#FAF7F2] overflow-hidden">
      <div className="absolute inset-0 bg-cyborg-grid opacity-55 pointer-events-none" />
      <div className="absolute -top-32 right-0 w-96 h-96 rounded-full bg-[#F25427]/15 blur-[110px] pointer-events-none" />
      <div className="absolute -bottom-32 left-0 w-96 h-96 rounded-full bg-[#2A9D9F]/15 blur-[110px] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 font-mono text-xs text-[#F5B727] mb-3">
              <Wand2 className="w-3.5 h-3.5" />
              <span>LIVE CUSTOM MERCH LAB · 정적 포즈 {catalogLoadedCount}종 연동</span>
            </div>
            <h2 className="text-section-fluid font-extrabold tracking-tight text-white">
              나만의 후니 커스텀 스튜디오
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#B6BDC9] max-w-2xl">
              <code className="font-mono text-[#2A9D9F]">mascot.huny.dev</code>의 모든 투명 PNG 새 포즈를 실시간으로 골라
              원하는 굿즈·컬러·개발자 문구와 조합해 장바구니에 바로 담아보세요.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRandomize}
            className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>랜덤 조합 뽑기</span>
          </button>
        </div>

        {/* Studio Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Left: Live Preview Stage */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="relative aspect-square rounded-[32px] bg-gradient-to-br from-[#202530] to-[#171B22] border border-white/12 flex items-center justify-center p-6 overflow-hidden shadow-2xl">
              <div className="absolute top-4 left-4 z-20 px-3 py-1 rounded-full bg-black/55 border border-white/15 font-mono text-[11px] text-[#FAF7F2]">
                {selectedBase.label} · {selectedColor.name}
              </div>
              <div className="absolute top-4 right-4 z-20 px-3 py-1 rounded-full bg-[#F25427] font-mono text-xs font-bold text-white tabular-nums">
                {formatKRW(selectedBase.price)}
              </div>

              <div className="w-full h-full flex items-center justify-center">
                <GoodsMockup
                  mockupType={selectedBase.id}
                  mascotId={selectedMascot.id}
                  color={selectedColor}
                  caption={caption}
                  customScale={artScale}
                  size="lg"
                />
              </div>

              <div className="absolute bottom-4 inset-x-4 z-20 flex items-center justify-between gap-2 px-3.5 py-2 rounded-2xl bg-black/55 backdrop-blur-md border border-white/10 text-xs">
                <span className="truncate font-semibold text-white">{selectedMascot.nameKo}</span>
                <span className="font-mono text-[10px] text-[#2A9D9F] shrink-0">{selectedMascot.id}</span>
              </div>
            </div>

            {/* Add to Cart Button */}
            <button
              type="button"
              onClick={handleAdd}
              className="w-full min-h-[54px] rounded-2xl bg-[#F25427] hover:bg-[#D94118] text-white font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2.5 shadow-[0_14px_30px_rgba(242,84,39,0.34)] transition-all cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5" />
              <span>이 커스텀 굿즈 장바구니 담기 ({formatKRW(selectedBase.price)})</span>
            </button>
          </div>

          {/* Right: Controls */}
          <div className="lg:col-span-7 flex flex-col gap-5 rounded-[32px] bg-[#1B202A]/90 border border-white/10 p-5 sm:p-6">
            {/* Step 1: Base Product */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-mono uppercase tracking-wider text-[#F5B727] font-bold">
                  01 · 굿즈 베이스 선택
                </span>
                <span className="text-xs text-[#9AA3B2]">{selectedBase.label}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {STUDIO_BASES.map((base) => {
                  const active = base.id === selectedBase.id;
                  return (
                    <button
                      key={base.id}
                      type="button"
                      onClick={() => setSelectedBase(base)}
                      className={`px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-[#F25427] border-[#F25427] text-white shadow-md'
                          : 'bg-white/5 border-white/10 text-[#D4DAE4] hover:bg-white/10'
                      }`}
                    >
                      <div className="text-xs font-bold truncate">{base.label}</div>
                      <div className={`font-mono text-[10px] mt-0.5 ${active ? 'text-white/90' : 'text-[#8F98A8]'}`}>
                        {formatKRW(base.price)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Color & Scale & Text */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#F5B727] font-bold mb-2.5">
                  <Palette className="w-3.5 h-3.5" />
                  <span>02 · 바디 컬러</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {STUDIO_COLORS.map((c) => {
                    const active = c.id === selectedColor.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        title={c.name}
                        onClick={() => setSelectedColor(c)}
                        className={`w-8 h-8 rounded-full border-2 transition-transform cursor-pointer ${
                          active ? 'border-white scale-115 ring-2 ring-[#F25427]' : 'border-white/25 hover:scale-110'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    );
                  })}
                </div>
                <div className="mt-3">
                  <div className="flex items-center justify-between text-[11px] text-[#9AA3B2] mb-1">
                    <span>아트워크 크기</span>
                    <span className="font-mono">{Math.round(artScale * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.78"
                    max="1.18"
                    step="0.02"
                    value={artScale}
                    onChange={(e) => setArtScale(parseFloat(e.target.value))}
                    aria-label="아트워크 크기 조절"
                    className="w-full accent-[#F25427] cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#F5B727] font-bold mb-2.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>03 · 프린트 문구 (선택)</span>
                </div>
                <input
                  type="text"
                  value={caption}
                  maxLength={28}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="예: SHIP IT // 200 OK"
                  className="w-full px-3.5 py-2 rounded-xl bg-black/35 border border-white/15 text-sm font-mono text-white placeholder:text-[#6E7787] focus:outline-none focus:border-[#2A9D9F]"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {CAPTION_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setCaption(preset)}
                      className="px-2 py-1 rounded-lg bg-white/8 hover:bg-white/18 text-[10px] font-mono text-[#D4DAE4] transition-colors cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Step 3: Mascot Picker from mascot.huny.dev */}
            <div className="flex-1 flex flex-col min-h-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
                <span className="text-xs font-mono uppercase tracking-wider text-[#F5B727] font-bold">
                  04 · 후니 새 포즈 고르기 ({filteredMascots.length}종)
                </span>
                <div className="relative w-full sm:w-56">
                  <Search className="w-3.5 h-3.5 text-[#8F98A8] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={mascotQuery}
                    onChange={(e) => setMascotQuery(e.target.value)}
                    placeholder="커피, 사이보그, 버그, 잠..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-full bg-black/35 border border-white/15 text-xs text-white placeholder:text-[#788294] focus:outline-none focus:border-[#2A9D9F]"
                  />
                </div>
              </div>

              {/* Mascot Category Filter Pills */}
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-2">
                {Object.entries(MASCOT_CATEGORY_LABELS).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setMascotCat(key)}
                    className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                      mascotCat === key
                        ? 'bg-[#2A9D9F] text-white'
                        : 'bg-white/8 text-[#B6BDC9] hover:bg-white/15'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Scrollable Mascot Grid */}
              <div className="custom-dark-scroll grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-[215px] overflow-y-auto pr-1.5">
                {filteredMascots.slice(0, 60).map((m) => {
                  const active = m.id === selectedMascot.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      title={m.nameKo}
                      onClick={() => setSelectedMascot(m)}
                      className={`group/m relative aspect-square rounded-xl p-1.5 border transition-all cursor-pointer flex items-center justify-center ${
                        active
                          ? 'bg-[#FAF7F2] border-[#F25427] ring-2 ring-[#F25427]'
                          : 'bg-white/8 border-white/10 hover:bg-white/18'
                      }`}
                    >
                      <img
                        src={m.imageUrl}
                        alt={m.nameKo}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-contain group-hover/m:scale-110 transition-transform"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
