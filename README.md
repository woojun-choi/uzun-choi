# UZUN CHOI — Portfolio

**[uzun-choi.com](https://www.uzun-choi.com)**

![uzun-choi.com 홈](docs/images/home.jpg)

촬영, 영상, 디자인, 개발을 넘나드는 크리에이터 UZUN(최우준)의 포트폴리오 사이트입니다. 매체보다 본질에 집중하고, 정해진 스타일보다 매 프로젝트에 맞는 표현을 찾습니다.

사진 시리즈와 브랜드 촬영, 단편영화와 AI 영상, 브랜드 아이덴티티와 매거진, 직접 기획하고 개발한 한글 웹게임과 iOS 앱, 전시까지 40여 개의 작업을 담았습니다. 사이트 역시 그 작업 중 하나로, Figma에서 디자인하고 Next.js로 직접 구현했습니다.

UZUN is a creator working across photography, film, design, and development — focusing on essence over medium, and seeking the right expression for each project rather than a fixed style. This repository is the source of that portfolio, designed in Figma and built by hand.

| Works | Mobile |
| --- | --- |
| ![Works 그리드](docs/images/works.jpg) | <img src="docs/images/mobile.jpg" alt="모바일 홈" width="260" /> |

## 사이트 구성

- **Home** — 대표 작업을 풀스크린으로 넘겨 보는 히어로 캐러셀
- **Works** — PHOTO · FILM · DESIGN · EDITORIAL · DISPLAY · DEV 분류로 거르는 작업 그리드
- **Work 상세** — 이미지 캐러셀, 확대 라이트박스, 국문·영문 설명, 크레딧, 영상 임베드, 플레이·App Store 링크
- **About / Contact** — 소개와 이력, 연락처

## 디자인과 구현

- 데스크톱은 1920px, 모바일은 390px Figma 화면을 기준으로 모든 치수를 `vw`로 옮겨, 어떤 화면 폭에서도 디자인 비율을 그대로 유지합니다.
- 작품이 주인공이 되도록 어두운 배경과 절제된 타이포그래피(Pretendard)를 쓰고, 손글씨 로고로 개인의 흔적을 남겼습니다.
- CMS나 DB 없이 `content/works/`의 폴더 하나가 작업 하나입니다. 폴더를 추가하면 그리드와 상세 페이지가 자동으로 생깁니다.
- 수십 MB짜리 원본 사진은 스크립트로 미리 썸네일과 상세용 리사이즈본을 만들어 두고, 확대할 때만 원본을 불러옵니다.

## 스택

- **Framework**: [Next.js](https://nextjs.org) 16 (App Router) · React 19 · TypeScript
- **Styling**: [Tailwind CSS](https://tailwindcss.com) 4 · [Pretendard](https://github.com/orioncactus/pretendard)
- **Design**: Figma
- **Deployment**: [Vercel](https://vercel.com) (`main` 푸시 시 자동 배포)

## 로컬 실행

Node.js 20.9 이상이 필요합니다.

```bash
npm install
npm run dev -- -p 3100   # http://localhost:3100
npm run build
```

작업 추가 방법, `meta.json` 필드, 이미지 생성 스크립트는 [content/works/README.md](content/works/README.md)에 정리했습니다. 작업 세션별 기록은 [HANDOFF.md](HANDOFF.md)에 있습니다.

## 저작권

© 2026 UZUN CHOI. All rights reserved.

이 저장소의 사진, 영상, 디자인, 글 등 모든 작업물은 저작권으로 보호되며, 허락 없이 복제·배포·수정하거나 다른 곳에 사용할 수 없습니다. 코드는 구현 방식을 참고하는 용도로 공개되어 있으며, 사이트를 그대로 복제해 자신의 포트폴리오로 쓰는 것은 허용하지 않습니다.

All works in this repository — photographs, films, designs, and writing — are copyrighted and may not be reproduced or reused without permission. The code is public for reference only; please don't redeploy this site as your own.
