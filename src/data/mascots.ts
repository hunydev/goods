import type { MascotAsset } from '../types';

export const MASCOT_CDN_BASE = 'https://mascot.huny.dev';

export function getMascotImageUrl(id: string, width = 512): string {
  if (id.startsWith('anim_')) {
    return `${MASCOT_CDN_BASE}/gif/${id}.gif`;
  }
  return `${MASCOT_CDN_BASE}/i/${id}.webp?w=${width}`;
}

export function getMascotPngUrl(id: string): string {
  if (id.startsWith('anim_')) {
    return `${MASCOT_CDN_BASE}/gif/${id}.gif`;
  }
  return `${MASCOT_CDN_BASE}/i/${id}.png`;
}

export function getMascotDetailUrl(id: string): string {
  return `${MASCOT_CDN_BASE}/?q=${encodeURIComponent(id)}`;
}

// Curated offline-safe seed list for the Custom Goods Studio (expanded dynamically from mascot.huny.dev/api/catalog)
export const SEED_MASCOTS: MascotAsset[] = [
  { id: 'origin_genesis', nameKo: '오리진 #00 노트북 후니', nameEn: 'Origin Genesis', category: 'origin_lineage', mediaType: 'image', imageUrl: getMascotImageUrl('origin_genesis'), tags: ['오리진', '노트북', '코딩', '시그니처'] },
  { id: 'origin_coffee_laptop', nameKo: '모닝커피 & 노트북', nameEn: 'Coffee & Laptop', category: 'origin_lineage', mediaType: 'image', imageUrl: getMascotImageUrl('origin_coffee_laptop'), tags: ['커피', '노트북', '모닝'] },
  { id: 'origin_hoodie_coder', nameKo: '다크 후드티 개발자', nameEn: 'Hoodie Coder', category: 'origin_lineage', mediaType: 'image', imageUrl: getMascotImageUrl('origin_hoodie_coder'), tags: ['후드티', '개발자', '다크'] },
  { id: 'origin_night_owl', nameKo: '새벽 야근 몰입 코딩', nameEn: 'Night Owl Coder', category: 'origin_lineage', mediaType: 'image', imageUrl: getMascotImageUrl('origin_night_owl'), tags: ['야근', '새벽', '몰입'] },
  { id: 'origin_coffee_mug', nameKo: '빅 머그잔 티타임', nameEn: 'Big Coffee Mug', category: 'origin_lineage', mediaType: 'image', imageUrl: getMascotImageUrl('origin_coffee_mug'), tags: ['머그컵', '커피', '티타임'] },
  { id: 'origin_deploy_rocket', nameKo: '배포 대성공 만세', nameEn: 'Deploy Rocket', category: 'origin_lineage', mediaType: 'image', imageUrl: getMascotImageUrl('origin_deploy_rocket'), tags: ['배포', '로켓', '성공'] },
  { id: 'origin_bug_panic', nameKo: '노트북 버그 출몰 깜짝', nameEn: 'Bug Panic', category: 'origin_lineage', mediaType: 'image', imageUrl: getMascotImageUrl('origin_bug_panic'), tags: ['버그', '패닉', '에러'] },
  { id: 'origin_mechanical_kb', nameKo: '기계식 키보드 폭풍 타건', nameEn: 'Mechanical Keyboard', category: 'origin_lineage', mediaType: 'image', imageUrl: getMascotImageUrl('origin_mechanical_kb'), tags: ['키보드', '타건', '기계식'] },
  { id: 'origin_headphones_music', nameKo: '로파이 헤드폰 코딩', nameEn: 'Lofi Headphones', category: 'origin_lineage', mediaType: 'image', imageUrl: getMascotImageUrl('origin_headphones_music'), tags: ['헤드폰', '음악', '로파이'] },
  { id: 'origin_superhero_cape', nameKo: '슈퍼히어로 해결사', nameEn: 'Superhero Cape', category: 'origin_lineage', mediaType: 'image', imageUrl: getMascotImageUrl('origin_superhero_cape'), tags: ['히어로', '망토', '해결사'] },
  { id: 'origin_moon_dream', nameKo: '초승달 다크모드 요정', nameEn: 'Moon Dream', category: 'origin_lineage', mediaType: 'image', imageUrl: getMascotImageUrl('origin_moon_dream'), tags: ['다크모드', '달', '꿈'] },
  { id: 'origin_blanket_cozy', nameKo: '별무늬 담요 돌돌 휴식', nameEn: 'Cozy Blanket', category: 'origin_lineage', mediaType: 'image', imageUrl: getMascotImageUrl('origin_blanket_cozy'), tags: ['담요', '휴식', '포근'] },
  { id: 'origin_backpack_go', nameKo: '백팩 메고 출발', nameEn: 'Backpack Go', category: 'origin_lineage', mediaType: 'image', imageUrl: getMascotImageUrl('origin_backpack_go'), tags: ['백팩', '출근', '여행'] },
  { id: 'origin_glasses_book', nameKo: '안경 & 기술서적 탐독', nameEn: 'Glasses & Book', category: 'origin_lineage', mediaType: 'image', imageUrl: getMascotImageUrl('origin_glasses_book'), tags: ['안경', '독서', '공부'] },
  { id: 'origin_thumbs_wink', nameKo: '윙크 따봉 추천', nameEn: 'Thumbs Wink', category: 'origin_lineage', mediaType: 'image', imageUrl: getMascotImageUrl('origin_thumbs_wink'), tags: ['따봉', '추천', 'LGTM'] },
  { id: 'signature_cyborg_bot', nameKo: '시그니처 사이보그 봇', nameEn: 'Signature Cyborg Bot', category: 'cyborg_bot', mediaType: 'image', imageUrl: getMascotImageUrl('signature_cyborg_bot'), tags: ['사이보그', '봇', '메카'] },
  { id: 'bot_cyborg_laptop', nameKo: '사이보그 초고속 코딩 봇', nameEn: 'Cyborg Laptop Agent', category: 'cyborg_bot', mediaType: 'image', imageUrl: getMascotImageUrl('bot_cyborg_laptop'), tags: ['사이보그', '에이전트', '코딩'] },
  { id: 'bot_cyborg_teal_friendly', nameKo: '사이보그 친근 모드 (틸)', nameEn: 'Cyborg Teal Friendly', category: 'cyborg_bot', mediaType: 'image', imageUrl: getMascotImageUrl('bot_cyborg_teal_friendly'), tags: ['사이보그', '틸', '친근'] },
  { id: 'bot_cyborg_jetpack', nameKo: '사이보그 부스터 출동', nameEn: 'Cyborg Jetpack', category: 'cyborg_bot', mediaType: 'image', imageUrl: getMascotImageUrl('bot_cyborg_jetpack'), tags: ['제트팩', '부스터', '출동'] },
  { id: 'bot_full_mecha', nameKo: '풀 메카 티타늄 Mk.II', nameEn: 'Full Mecha Mk.II', category: 'cyborg_bot', mediaType: 'image', imageUrl: getMascotImageUrl('bot_full_mecha'), tags: ['메카', '티타늄', '로봇'] },
  { id: 'bot_pixel_retro', nameKo: '16비트 픽셀 레트로 봇', nameEn: '16-bit Pixel Retro', category: 'cyborg_bot', mediaType: 'image', imageUrl: getMascotImageUrl('bot_pixel_retro'), tags: ['픽셀', '레트로', '게임'] },
  { id: 'bot_hologram_ai', nameKo: '홀로그램 프로젝션 봇', nameEn: 'Hologram AI Bot', category: 'cyborg_bot', mediaType: 'image', imageUrl: getMascotImageUrl('bot_hologram_ai'), tags: ['홀로그램', 'AI', '사이버'] },
  { id: 'heritage_front', nameKo: '헤리티지 정면 원형', nameEn: 'Heritage Front', category: 'heritage', mediaType: 'image', imageUrl: getMascotImageUrl('heritage_front'), tags: ['헤리티지', '원형', '클래식'] },
  { id: 'heritage_auth_deny', nameKo: '인증 거부 X배 단호한 후니', nameEn: 'Auth Deny X', category: 'heritage', mediaType: 'image', imageUrl: getMascotImageUrl('heritage_auth_deny'), tags: ['인증거부', '보안', '403'] },
  { id: 'heritage_injury', nameKo: '붕대 감은 부상 후니 (500)', nameEn: '500 Error Injury', category: 'heritage', mediaType: 'image', imageUrl: getMascotImageUrl('heritage_injury'), tags: ['500', '점검', '붕대'] },
  { id: 'heritage_jiny_happy', nameKo: '파트너 지니 눈웃음', nameEn: 'Partner Jiny Happy', category: 'heritage', mediaType: 'image', imageUrl: getMascotImageUrl('heritage_jiny_happy'), tags: ['지니', '파트너', '스페셜'] },
  { id: 'cool_sunglasses', nameKo: '선글라스 프로의 여유', nameEn: 'Cool Sunglasses', category: 'expression', mediaType: 'image', imageUrl: getMascotImageUrl('cool_sunglasses'), tags: ['선글라스', '쿨', '여유'] },
  { id: 'starry', nameKo: '반짝이는 별눈 후니', nameEn: 'Starry Eyes', category: 'expression', mediaType: 'image', imageUrl: getMascotImageUrl('starry'), tags: ['별눈', '감탄', '반짝'] },
  { id: 'sweat_exhausted', nameKo: '기진맥진 야근 방전', nameEn: 'Sweat Exhausted', category: 'expression', mediaType: 'image', imageUrl: getMascotImageUrl('sweat_exhausted'), tags: ['방전', '야근', '피곤'] },
  { id: 'wink_heart', nameKo: '윙크 하트 감사 인사', nameEn: 'Wink Heart', category: 'gesture', mediaType: 'image', imageUrl: getMascotImageUrl('wink_heart'), tags: ['하트', '윙크', '감사'] },
  { id: 'pray_please', nameKo: '간절한 기도 제발 통과', nameEn: 'Pray Please', category: 'gesture', mediaType: 'image', imageUrl: getMascotImageUrl('pray_please'), tags: ['기도', '빌드통과', '제발'] },
  { id: 'bug_net', nameKo: '잠자리채 버그 사냥', nameEn: 'Bug Hunter Net', category: 'dev_prop', mediaType: 'image', imageUrl: getMascotImageUrl('bug_net'), tags: ['버그헌터', '디버깅', '잠자리채'] },
  { id: 'fire_extinguisher', nameKo: '장애 진화 핫픽스', nameEn: 'Hotfix Fire Extinguisher', category: 'ai_cloud', mediaType: 'image', imageUrl: getMascotImageUrl('fire_extinguisher'), tags: ['핫픽스', '소화기', '장애'] },
  { id: 'rocket_ride', nameKo: '로켓 발사 배포', nameEn: 'Rocket Launch', category: 'ai_cloud', mediaType: 'image', imageUrl: getMascotImageUrl('rocket_ride'), tags: ['로켓', '배포', '부스트'] },
  { id: 'ai_chip', nameKo: 'AI 반도체 프로세서', nameEn: 'AI Chip Processor', category: 'ai_cloud', mediaType: 'image', imageUrl: getMascotImageUrl('ai_chip'), tags: ['AI', '반도체', '칩'] },
  { id: 'sleep', nameKo: '새근새근 꿀잠 후니', nameEn: 'Sleeping Huny', category: 'action', mediaType: 'image', imageUrl: getMascotImageUrl('sleep'), tags: ['꿀잠', '수면', '휴식'] },
  { id: 'peek', nameKo: '하단 빼꼼 리액션', nameEn: 'Peek Reaction', category: 'special', mediaType: 'image', imageUrl: getMascotImageUrl('peek'), tags: ['빼꼼', '귀여움', '리액션'] },
  { id: 'confetti_party', nameKo: '파티 모자 릴리스 축하', nameEn: 'Confetti Party', category: 'creator', mediaType: 'image', imageUrl: getMascotImageUrl('confetti_party'), tags: ['파티', '릴리스', '축하'] },
  { id: 'gamepad', nameKo: '게임패드 플레이', nameEn: 'Gamepad Play', category: 'creator', mediaType: 'image', imageUrl: getMascotImageUrl('gamepad'), tags: ['게임', '패드', '플레이'] },
  { id: 'chef_cook', nameKo: '셰프 요리사 빌드 레시피', nameEn: 'Chef Cook', category: 'creator', mediaType: 'image', imageUrl: getMascotImageUrl('chef_cook'), tags: ['셰프', '요리', '레시피'] },
];

export const MASCOT_CATEGORY_LABELS: Record<string, string> = {
  all: '전체 포즈',
  origin_lineage: '오리진 라인',
  cyborg_bot: '사이보그 봇',
  heritage: '헤리티지',
  expression: '표정',
  gesture: '제스처',
  dev_prop: '개발 소품',
  ai_cloud: 'AI · 클라우드',
  analytics: '애널리틱스',
  creator: '크리에이터',
  action: '액션',
  special: '스페셜',
};
