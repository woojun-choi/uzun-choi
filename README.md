# uzun-choi

최우준(uzun choi)의 웹 포트폴리오 — [uzun-choi.com](https://www.uzun-choi.com)

사진·영상·디자인·에디토리얼·개발 작업을 한곳에 모은 사이트. 작업 하나가 `content/works/` 아래 폴더 하나이고, 폴더를 추가하면 Works 그리드와 상세 페이지가 자동으로 생긴다. 별도 CMS나 DB 없이 파일만으로 운영한다.

## 스택

- [Next.js](https://nextjs.org) 16 (App Router) · React 19 · TypeScript
- Tailwind CSS 4 · [Pretendard](https://github.com/orioncactus/pretendard)
- Vercel 배포 (`main` 푸시 시 자동)

> Next.js 16은 이전 버전과 API·규칙이 다른 부분이 있다. 코드를 고치기 전에 `node_modules/next/dist/docs/`의 해당 문서를 먼저 볼 것 ([AGENTS.md](AGENTS.md)).

## 실행

```bash
npm install
npm run dev -- -p 3100   # http://localhost:3100
npm run build            # 프로덕션 빌드
npm run lint
```

이미지 스크립트는 macOS 내장 `sips`를 쓰므로 macOS에서만 동작한다.

## 구조

```
app/
  page.tsx               홈 (히어로 캐러셀)
  works/page.tsx         Works 그리드
  works/[slug]/page.tsx  작업 상세
  works-media/[...path]  content/works의 이미지를 서빙하는 라우트
  about/, contact/
components/              Header, HeroSection, WorksGrid, WorkDetail …
lib/works.ts             content/works를 읽는 로더와 WorkMeta 타입
content/works/<slug>/    작업 콘텐츠 (아래 참고)
scripts/                 썸네일·상세 이미지 생성, 사이트 투어 녹화
public/                  ads.txt, app-ads.txt, 폰트, 정적 에셋
```

## 작업 추가하기

### 1. 폴더 만들기

```
content/works/2026-21-example/
  meta.json
  content.ko.md      국문 설명
  content.en.md      영문 설명
  media/             이미지 (파일명 순서 = 표시 순서)
    00_cover.jpg
    01_….jpg
```

- 슬러그는 `연도-번호-이름`. 번호가 클수록 최신이다.
- `_`로 시작하는 폴더는 무시된다 (초안 보관용).
- `media/`의 이미지(`.jpg` `.jpeg` `.png` `.gif` `.webp`)는 **파일명 정렬 순서**대로 보이므로 `01_`, `02_`처럼 번호를 붙인다.

### 2. `meta.json`

```json
{
  "slug": "2026-21-example",
  "title": { "ko": "예시", "en": "Example" },
  "year": 2026,
  "category": ["design"],
  "cover": "media/00_cover.jpg",
  "order": 1
}
```

| 필드 | 설명 |
| --- | --- |
| `title` | `{ ko, en }`. 영문이 정해지지 않았으면 국문과 같은 값으로 둔다 |
| `category` | `photo` `film` `design` `editorial` `dev` 중 하나 이상 |
| `cover` | 그리드 카드·히어로 대표 이미지 (`media/` 접두사 포함) |
| `order` | Works 그리드 정렬 순서 (작을수록 앞) |
| `credit` | `[{ "role": "…", "name": "…" }]` 협업 크레딧. 혼자 한 작업이면 생략 |
| `videoUrl` | YouTube 링크. 상세 페이지에 임베드 |
| `siteUrl` | 상세 설명 아래 "Play" 링크 |
| `appStoreUrl` | 상세 설명 아래 "App Store" 링크 |
| `featured` / `featuredMobile`, `mobileOrder` | 홈 히어로 캐러셀에 노출 (데스크톱 / 모바일) |
| `heroCover` | 홈 히어로에서 `cover` 대신 쓸 이미지 |
| `heroMedia` | 상세 히어로에 쓸 이미지 목록 (`media/` 접두사 필수). 없으면 `media/` 전체 |
| `heroPortrait` | 상세 히어로를 잘라내지 않고 맞춤(`contain`)으로 표시. 세로 이미지가 섞인 작업에 사용 |
| `stackedMedia`, `stackedPinned`, `stackedRandomPool`, `stackedRandomCount` | 상세 하단 스택 갤러리 구성 (고정 + 무작위 일부) |

전체 타입은 [`lib/works.ts`](lib/works.ts)의 `WorkMeta`.

### 3. 이미지 생성

```bash
node scripts/generate-thumbnails.mjs     # media/thumb/  그리드용 커버 썸네일
node scripts/generate-detail-images.mjs  # media/detail/ 긴 변 2400px 이하 상세용
```

새 작업을 넣거나 이미지를 바꾸면 **두 스크립트 모두** 실행한다. 상세 페이지는 `media/detail/`을 먼저 찾고 없으면 원본을 내보낸다. 라이트박스에서 확대할 때만 원본을 쓴다.

## 주의할 점

- **맨 앞에 넣을 때는 `order`를 전부 민다.** 새 작업을 `order: 1`로 넣으면 기존 작업의 `order`를 모두 +1 해야 그리드 순서가 맞는다.
- **`meta.json`을 스크립트로 일괄 수정할 때** `JSON.stringify(obj, null, 2)`를 그대로 쓰면 `credit` 배열의 한 줄 포맷이 깨진다. 커밋 전에 `git diff`로 확인한다.
- **원본 파일명을 바꾸면** `cover`·`heroMedia` 등의 참조와 `media/detail/`·`media/thumb/`도 같이 맞춰야 한다. 생성본을 지우고 스크립트를 다시 돌리면 된다.
- **같은 파일명으로 이미지를 교체하면** dev 서버에서 옛 이미지가 계속 보인다. `.next/dev/cache/images`를 지우고 확인한다.

## 기타

- `scripts/site-tour.mjs` — Playwright로 사이트 전체를 데스크톱·모바일로 녹화하고 스크린샷을 남기는 일회성 스크립트. dev 서버를 띄운 뒤 실행 (`BASE_URL` 기본값 `http://localhost:3200`), 결과는 `tour-output/`.
- [`HANDOFF.md`](HANDOFF.md) — 작업 세션별 인수인계 기록.
