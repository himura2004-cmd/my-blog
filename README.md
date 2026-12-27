# 1인 경제·절세 블로그

Astro 7 + Tailwind CSS 4로 만든 정적 블로그입니다.

## 명령어

| 명령 | 하는 일 |
| --- | --- |
| `npm run dev` | 개발 서버 (http://localhost:4321), 저장하면 바로 반영 |
| `npm run build` | `dist/`에 배포용 파일 생성 |
| `npm run preview` | 빌드 결과 미리보기 |
| `npm run check` | 타입과 글 정보(frontmatter) 검사 |

## 글 쓰기

1. `src/content/posts/_template.md`를 같은 폴더에 복사하고 이름을 영문으로 바꿉니다. 파일 이름이 주소가 됩니다. (`my-post.md` → `/posts/my-post`)
2. 제목, 요약, 카테고리, 날짜를 채우고 `draft: true`를 지웁니다.
3. 목차, 읽는 시간, 표 스타일, 광고 자리는 자동으로 들어갑니다. 목차에는 `##`와 `###` 제목이 나옵니다.
4. `authorComment`에 적은 문장이 글 하단의 작성자 코멘트 박스에 나옵니다. 지우면 박스도 사라집니다.

## 자주 바꾸는 곳

- 블로그 이름, 주소, 작성자, 카테고리, 계산기 목록: `src/config.ts`
- 광고: `src/components/AdSlot.astro`와 `src/layouts/BaseLayout.astro`의 주석
- 공유 이미지: `public/og-default.png` (1200×630)

## Cloudflare Pages 배포

GitHub 저장소를 연결하고 다음과 같이 설정합니다.

- 빌드 명령: `npm run build`
- 출력 폴더: `dist`
- Node 버전: `.node-version` 파일에서 자동으로 읽습니다.

첫 배포 전에 `src/config.ts`의 `url`을 실제 주소로 바꾸세요.
