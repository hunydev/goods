# goods.huny.dev — 후니(Huny Bird) 공식 가상 굿즈샵

> **[https://goods.huny.dev](https://goods.huny.dev)**  
> [`mascot.huny.dev`](https://mascot.huny.dev)의 223종 후니(Huny Bird) 투명 PNG & 모션 GIF 마스코트 아트워크를 활용한 가상 라이프스타일 굿즈 플래그십 스토어입니다.

## 주요 기능

- **44종 큐레이션 굿즈 카탈로그 (7개 카테고리 · 4대 캡슐 컬렉션)**
  - 어패럴 (티셔츠·후디·맨투맨·볼캡·삭스), 드링크웨어 (머그·텀블러·글라스·코스터), 데스크 & 테크 (XL 장패드·PBT 키캡·맥세이프 케이스·노트북 슬리브·무선충전기·웹캠커버), 키링 & 핀, 스티커 & 문구, 백 & 패브릭, 모션/LED 컬렉터블
- **리얼 굿즈 목업 엔진 (`GoodsMockup`)**
  - 22가지 오브젝트 실루엣/질감 위에 `mascot.huny.dev` 투명 PNG·GIF를 합성하고, 컬러 스와치 클릭 시 실시간 색상 변경 및 홀로그램·키링 스윙·모션 GIF 인터랙션 제공
- **나만의 후니 커스텀 스튜디오 (`#custom-studio`)**
  - `mascot.huny.dev/api/catalog`와 실시간 연동되어 190+ 투명 PNG 포즈를 검색·선택하고, 8종 굿즈 베이스·7종 컬러·크기·개발자 문구를 조합해 장바구니에 바로 추가
- **완전한 가상 쇼핑몰 경험**
  - `⌘K` 빠른 검색, 다중 필터·정렬, 위시리스트, 데스크 번들 원클릭 담기, 무료배송 게이지 장바구니, 가상 쿠폰(`HUNYBIRD20`, `DEPLOYFRIDAY`, `CYBORG`, `LGTM10`), 감열지 스타일 디지털 영수증 발급 및 주문 내역 보관
- **Cloudflare Workers 엣지 서빙**
  - 상품별 딥링크(`/product/:slug`) 동적 OG 메타 주입, `/api/products`, `/api/health`, `/sitemap.xml`, `/llms.txt`, A+ HTTP 보안 헤더(HSTS·CSP·XFO·XCTO·COOP·Permissions-Policy) 기본 탑재

## 로컬 개발 & 빌드

```bash
npm install
npm run dev
npm run typecheck
npm run build
```

OG 커버 및 아이콘 재생성:

```bash
npm run build:og
```

## 배포

Cloudflare Workers (`goods-huny-dev` -> Custom Domain `goods.huny.dev`):

```bash
npm run deploy
```

## 관련 서비스

- [mascot.huny.dev](https://mascot.huny.dev) — 후니 마스코트 아카이브 & CDN
- [huny.dev](https://huny.dev) — HunyDev 메인
- [og.huny.dev](https://og.huny.dev) — Open Graph 메타데이터 검사기
- [inspect.huny.dev](https://inspect.huny.dev) — URL 보안·모바일·기술스택 심층 리포트
