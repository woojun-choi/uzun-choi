# Works 콘텐츠 가이드

작업 하나 = 폴더 하나. 폴더를 추가하면 Works 그리드와 상세 페이지(`/works/<slug>`)가 자동으로 생긴다.

```
content/works/<slug>/
  meta.json        작업명, 연도, 분류, 대표 이미지, 정렬 순서 등
  content.ko.md    국문 설명 (마크다운 본문)
  content.en.md    영문 설명 (마크다운 본문)
  media/           이미지 (파일명 순서 = 표시 순서)
    thumb/         그리드용 커버 썸네일 (스크립트로 생성)
    detail/        상세 페이지용 리사이즈본 (스크립트로 생성)
```

## 새 작업 추가

1. `_template` 폴더를 복사해 `content/works/<slug>`로 이름을 바꾼다.
2. `meta.json`을 채운다 (아래 필드 표).
3. `content.ko.md` / `content.en.md`에 설명을 쓴다.
4. `media/`에 이미지를 넣는다. 파일명에 `01_`, `02_` 번호를 붙여 순서를 정한다 (`.jpg` `.jpeg` `.png` `.gif` `.webp`).
5. 이미지 생성 스크립트 두 개를 실행한다.

   ```bash
   node scripts/generate-thumbnails.mjs     # media/thumb/  짧은 변 720px 커버 썸네일
   node scripts/generate-detail-images.mjs  # media/detail/ 긴 변 2400px 이하 상세용
   ```

   상세 페이지는 `media/detail/`을 먼저 찾고, 없으면 원본을 내보낸다. 라이트박스에서 확대할 때만 원본을 쓴다. 두 스크립트 모두 macOS `sips`를 쓴다.

## slug (폴더명)

`연도-번호-이름` (예: `2026-19-cheonjiin`). 번호가 클수록 최신이다. `_`로 시작하는 폴더는 무시된다.

## meta.json 필드

경로는 모두 작업 폴더 기준이며 **`media/` 접두사를 포함**한다 (예: `media/01_cover.jpg`).

| 필드 | 타입 | 설명 |
|---|---|---|
| `slug` | string | 폴더명과 같게 유지 |
| `title.ko` / `title.en` | string | 작업명. 영문이 정해지지 않았으면 국문과 같은 값 |
| `year` | number | 작업 연도 |
| `category` | string[] | `photo` `film` `design` `editorial` `display` `dev` 중 1~2개 |
| `cover` | string | Works 그리드 대표 이미지 |
| `order` | number | Works 그리드 정렬 (낮을수록 앞) |
| `credit` | `{role, name}[]` | 상세 CREDIT 섹션. 비어 있으면 섹션을 숨김 (혼자 한 작업이면 생략) |
| `videoUrl` | string | YouTube 링크. 상세 페이지에 임베드 |
| `videoFiles` | string[] | 직접 재생할 mp4 경로. 파일은 `public/works-video/<slug>/`에 두고 `/works-video/<slug>/01.mp4`처럼 쓴다 |
| `videoSlides` | `{이미지: mp4}` | 사진 자리에 넣는 짧은 무음 반복 영상. 예: `{ "media/11.jpg": "/works-video/<slug>/11.mp4" }`. 이미지는 영상 첫 프레임을 뽑아 `media/`에 두면 그 순서에 영상이 나온다 |
| `graphicSlides` | `{이미지: 장면}` | 사진 자리를 영상 파일 대신 코드로 그린다 (`lib/redSheep.ts`의 `folded`, `alive`). 이미지는 완성된 한 장면을 `media/`에 둔다 |
| `heroGraphic` | string | 홈 히어로와 Works 그리드 호버에서 `cover` 대신 그릴 장면. 배경이 밝아 홈의 헤더와 넘김 버튼이 어둡게 바뀐다 |
| `titleBlend` | boolean | 상세 제목을 배경과 반대 밝기로 표시. 밝은 이미지에 흰 제목이 묻힐 때 쓴다 |
| `siteUrl` | string | 상세 설명 아래 "Play" 링크 |
| `appStoreUrl` | string | 상세 설명 아래 "App Store" 링크 |
| `featured` | boolean | 홈 히어로 캐러셀(데스크톱)에 노출 |
| `featuredMobile` / `mobileOrder` | boolean / number | 홈 히어로 캐러셀(모바일) 노출과 순서 |
| `heroCover` | string | 홈 히어로에서 `cover` 대신 쓸 이미지 |
| `heroMedia` | string[] | 상세 상단 히어로 캐러셀 이미지 목록. 없으면 `media/` 전체 |
| `heroPortrait` | boolean | 히어로를 잘라내지 않고 맞춤(`object-contain`)으로 표시. 없으면 이미지 비율로 자동 판별 (아래 주의 참고) |
| `stackedMedia` | string[] | 상세 하단 스택 갤러리에 고정으로 보일 이미지 |
| `stackedPinned` + `stackedRandomPool` / `stackedRandomCount` | string[] / number | 스택 갤러리를 "고정 몇 장 + 풀에서 무작위 몇 장"으로 구성. `stackedMedia`보다 우선 |

Works 그리드에서 마우스를 올리면 영상이 소리 없이 재생된다. `videoSlides`는 `cover` 이미지에 걸린 영상만 해당하고, 없으면 `videoFiles`의 첫 영상이 재생된다.

스택 갤러리는 `media/` 이미지가 8장을 넘거나 `stackedMedia`를 지정했을 때 나온다. 아무 필드도 없으면 슬러그 기준 고정 랜덤으로 최대 7장을 고른다. 전체 타입은 [`lib/works.ts`](../../lib/works.ts)의 `WorkMeta`.

## 주의할 점

- **맨 앞에 넣을 때는 `order`를 전부 민다.** 새 작업을 `order: 1`로 넣으면 기존 작업의 `order`를 모두 +1 해야 그리드 순서가 맞는다.
- **`meta.json`을 스크립트로 일괄 수정할 때** `JSON.stringify(obj, null, 2)`를 그대로 쓰면 `credit` 배열의 한 줄 포맷이 깨진다. 커밋 전에 `git diff`로 확인한다.
- **원본 파일명을 바꾸면** `cover`·`heroMedia` 등의 참조와 `media/thumb/`·`media/detail/`도 같이 맞춘다. 생성본을 지우고 스크립트를 다시 돌리면 된다.
- **같은 파일명으로 이미지를 교체하면** dev 서버에서 옛 이미지가 계속 보인다. `.next/dev/cache/images`를 지우고 확인한다.
- **세로·가로 이미지가 섞인 작업**은 첫 히어로 이미지가 하이드레이션 전에 로드되면 비율 자동 판별이 안 돌아 세로 이미지가 잘릴 수 있다. `heroPortrait: true`를 쓰거나 `heroMedia`로 가로 이미지부터 시작하게 한다.
