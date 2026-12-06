<div align="center">
  <img src="public/media/deployment-workflow.webp" alt="Next.js·React 개발부터 GitHub Actions 자동 배포, OCI 인스턴스와 Cloudflare를 거쳐 jihyuk.tech로 제공되는 배포 구조" width="1200" />

# Jihyuk Portfolio

**웹·모바일·백엔드·Cloud를 연결해 실제 사용자가 있는 서비스를 만듭니다.**

직접 기획하고 개발·운영한 서비스와 기술적 경험을 한 페이지에 담은 정지혁의 포트폴리오 웹 애플리케이션입니다.

`Next.js 16` · `React 19` · `TypeScript 7` · `Tailwind CSS 4` · `Drizzle ORM` · `MySQL`

**[포트폴리오 방문하기 (jihyuk.tech)](https://jihyuk.tech)**

[화면 미리보기](#화면-미리보기) · [아키텍처 및 주요 설계](#아키텍처-및-주요-설계) · [프로젝트 구조](#프로젝트-구조) · [로컬 실행 가이드](#로컬-실행-가이드)
</div>

---

## 소개

이 저장소는 개인 포트폴리오 웹사이트 **[jihyuk.tech](https://jihyuk.tech)**의 프로덕션 소스 코드입니다. 단일 데이터 소스를 기반으로 한 SEO·구조화 데이터 설계, 트랜잭션 기반 토큰 예산을 갖춘 무로그인 AI 어시스턴트, 그리고 자동 롤백을 지원하는 배포 파이프라인을 하나의 풀스택 웹 서비스로 구현했습니다.

- **프로필과 역량 (About & Skills)** — 개발자의 배경, 학력·교육 이력, 분야별 기술 스택을 정돈된 레이아웃으로 소개합니다.
- **프로덕트 아카이브 (Projects)** — 임고봇, 쉬었음닷컴, 살래말래 등 직접 구축·운영한 서비스의 문제 정의, 역할, 기여 내역을 정리하고 웹 및 앱 스토어 링크를 연결합니다. 임고봇 누적 사용자 수는 API로 조회하며 60초마다 재검증합니다. 외부 요청이 실패하면 기본값(3,430명)을 표시합니다.
- **자격 및 어학 (Certifications & Languages)** — 발급 기관, 취득·응시일, 등록번호와 어학 성적을 카드 형태로 제공합니다.
- **몰입형 탐색 경험 (Navigation UX)** — 스크롤 위치를 추적하는 고정 헤더, 페이지 스크롤 진행 표시기, 반투명 프로젝트 아이콘 독(Dock)을 통해 긴 단일 페이지에서도 원하는 섹션으로 즉시 이동할 수 있습니다.

---

## 화면 미리보기

[![소개와 프로필, 기술을 보여 주는 데스크톱 포트폴리오](public/media/desktop.webp)](https://jihyuk.tech)

| 프로젝트 탐색                                                                                                       | 모바일 반응형                                                                                                |
| ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| <img src="public/media/projects.webp" alt="프로젝트 아이콘 독과 기여 내용을 보여 주는 프로젝트 섹션" width="720" /> | <img src="public/media/mobile.webp" alt="모바일 화면에 맞춰 세로로 배치된 프로필과 기술 섹션" width="280" /> |
| 프로젝트별 역할·기여·기술 스택을 확인하고 실제 서비스와 앱으로 바로 이동합니다.                                     | 뷰포트 너비에 맞춰 프로필, 내비게이션, 콘텐츠 레이아웃이 유연하게 재배치됩니다.                              |

---

## 아키텍처 및 주요 설계

### 1. Server-First 렌더링과 초기 로딩 최적화

- **최소 클라이언트 경계** — 페이지, 레이아웃, 본문, JSON-LD, 내비게이션 링크는 React Server Components(RSC)로 렌더링하고, 스크롤 위치 추적·모바일 메뉴 토글·채팅 UI 등 상호작용이 필요한 영역만 작은 Client Component로 분리했습니다.
- **빌드 타임 격리** — 포트폴리오 원본 데이터와 DB·OpenAI 접근 모듈에는 `server-only`를 적용해 서버 전용 코드가 클라이언트 번들로 유입되는 것을 빌드 시점에 차단합니다.
- **리소스 경량화** — 시스템 기본 폰트(`system-ui`)를 사용해 웹폰트 요청을 없애고, 채팅 답변이 표시되는 시점에 Markdown 렌더러와 전용 CSS를 동적으로 로드합니다. Google Analytics는 `lazyOnload` 전략으로 페이지 로드 이후 유휴 시간에 초기화합니다.

### 2. 단일 진실 공급원(SSOT) 기반 SEO 및 LLM 대응

- **일관된 메타데이터 생성** — [src/lib/portfolio.ts](src/lib/portfolio.ts)의 데이터를 본문과 Open Graph·Twitter 카드에 사용하고, [src/lib/site.ts](src/lib/site.ts)의 사이트 주소를 Canonical URL, `sitemap.xml`, `robots.txt`에서 공유합니다.
- **검색 엔진 및 AI 에이전트 친화적 구조** — `ProfilePage`, `Person`, 프로젝트 목록 스키마를 담은 JSON-LD와 함께 정적 요약 문서([public/llms.txt](public/llms.txt))를 제공해 검색 엔진과 LLM이 포트폴리오 정보를 해석할 수 있도록 설계했습니다.

### 3. 무로그인 익명 AI 채팅과 토큰 예산 보호

방문자와 채용 담당자가 프로젝트의 구체적인 기여와 직무 관련성을 대화형으로 탐색할 수 있도록 익명 AI 채팅 기능을 제공합니다.

- **프라이버시 중심 세션 관리** — 별도의 회원가입 없이 브라우저 `localStorage`(`portfolio.chat.visitor`)에 발급된 UUID를 서버에서 SHA-256으로 해싱해 방문자를 식별하며, 식별자를 URL에 노출하지 않습니다.
- **UTC 일일 대화 체이닝** — OpenAI Responses API(`gpt-5.6-luna`)의 `previous_response_id`를 활용해 당일 대화 맥락을 이어가며, UTC 00:00(한국 시각 오전 9시) 기준으로 새로운 대화 체인을 시작합니다. 지난 대화는 MySQL에 보존됩니다.
- **트랜잭션 기반 전역 토큰 가드** — 서비스 전체 일일 무료 한도(5,000,000 토큰)를 초과하지 않도록 요청 전에 예상 입력 토큰과 최대 출력 토큰(10,000 토큰)을 MySQL 트랜잭션으로 선예약하고, 응답 완료 후 실제 `usage.total_tokens` 기준으로 정산합니다. 동일 방문자의 동시 요청은 직렬화하며, 네트워크 단절 등으로 중단된 요청은 보수적으로 정산·복구합니다.

### 4. CI 검증과 자동 복구를 갖춘 OCI 운영 배포

```text
main 대상 PR / main push → GitHub Actions (Oxlint · Prettier · Unit Test · Typecheck · Build)
main 검증 통과 → OCI standalone 릴리스 배포 → systemd 재시작 및 헬스 체크
               → 실패 시 이전 릴리스로 롤백 / 성공 시 Cloudflare 캐시 갱신
```

- **엄격한 정적 분석 및 테스트** — Oxlint(`oxlint-tsgolint`), Prettier, Node 내장 테스트 러너, TypeScript 타입 검사를 통과한 변경 사항만 배포 파이프라인으로 전달됩니다.
- **안전한 릴리스 교체** — Oracle Cloud Infrastructure(OCI) 서버(`127.0.0.1:3010`)에서 릴리스 디렉터리 단위로 빌드 산출물을 배포하고 `systemd` 재시작 후 헬스 체크를 수행합니다. 검증에 실패하면 이전 릴리스 링크로 자동 복구하며, 성공 시 Cloudflare 엣지 캐시를 갱신합니다.

---

## 기술 스택

| 구분               | 기술                                                                                          |
| ------------------ | --------------------------------------------------------------------------------------------- |
| **Frontend**       | Next.js 16 (`16.5.0`), React 19, TypeScript (`7.0.2`), Tailwind CSS 4, SWR                    |
| **Backend & AI**   | Next.js Route Handlers, OpenAI Responses API (`gpt-5.6-luna`), `react-markdown`, `remark-gfm` |
| **Database**       | MySQL, Drizzle ORM (`mysql2`)                                                                 |
| **Quality & Test** | Oxlint (`oxlint-tsgolint`), Prettier, Node Test Runner, Playwright                            |
| **Infra & CI/CD**  | GitHub Actions, Oracle Cloud Infrastructure (OCI), `systemd`, Cloudflare                      |

---

## 프로젝트 구조

```text
src/
├── app/
│   ├── (root)/                 # 홈 포트폴리오 페이지, 레이아웃, 메타데이터 및 익명 채팅 UI
│   ├── (introduce)/            # 개별 서비스 소개 페이지 (super-docs, maybe-tomorrow)
│   └── api/chat/route.ts       # 익명 대화 조회 및 질문 처리를 위한 Route Handler
├── components/
│   ├── layout/                 # 공통 헤더, 모바일 메뉴 인터랙션, 스크롤 진행 표시기
│   └── portfolio/              # 포트폴리오 섹션 컴포넌트, 프로젝트 독, JSON-LD 생성기
├── content/projects/           # 프로젝트별 상세 회고 Markdown (story.md)
├── db/                         # MySQL 커넥션 풀, Drizzle 스키마 및 마이그레이션 실행기
└── lib/
    ├── chat/                   # 채팅 계약 타입, 서버 전용 DB·OpenAI 연동 및 토큰 예산 로직
    ├── portfolio.ts            # 포트폴리오 콘텐츠, 프로젝트 정렬, 메타데이터 단일 데이터 소스
    ├── site.ts                 # 사이트 소유자 정보, 도메인 및 공통 상수
    └── layout.ts               # CSS 변수 기반 스크롤 오프셋 계산 유틸리티
drizzle/                        # 버전 관리되는 SQL 마이그레이션 파일
ops/oci/                        # OCI 배포 스크립트 및 systemd 유닛 설정
scripts/                        # standalone 프로덕션 서버 로컬 실행 스크립트
test/e2e/                       # Playwright 기반 브라우저 회귀 테스트
```

---

## 로컬 실행 가이드

### 사전 요구 사항

- **Node.js 24** (배포 워크플로와 동일한 런타임 권장)
- **MySQL 8.0+** (익명 채팅 및 DB 마이그레이션 기능을 함께 실행할 경우)

### 1. 저장소 클론 및 의존성 설치

```bash
git clone https://github.com/jihyukboin/jihyuk-portfolio.git
cd jihyuk-portfolio
npm ci
```

### 2. 환경 변수 설정

루트 경로에 `.env.local` 파일을 생성합니다. `DATABASE_URL`과 `OPENAI_API_KEY`를 생략하더라도 정적 포트폴리오 화면과 기본 탐색 기능은 정상 동작합니다.

```dotenv
# 사이트 기본 주소 (미설정 시 http://localhost:3007 사용)
NEXT_PUBLIC_SITE_URL=http://localhost:3007

# Google Analytics 연동 시에만 설정 (선택)
# NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX

# 익명 채팅 대화 저장 및 일일 토큰 예산 관리용 MySQL 접속 정보 (선택)
# DATABASE_URL=mysql://jihyuk_portfolio:<URL_ENCODED_PASSWORD>@127.0.0.1:3306/jihyuk_portfolio

# 익명 AI 채팅 응답 생성용 OpenAI API 키 (선택)
# OPENAI_API_KEY=sk-...

# 채팅 DB 통합 테스트 전용 데이터베이스 (선택)
# TEST_DATABASE_URL=mysql://jihyuk_portfolio:<URL_ENCODED_PASSWORD>@127.0.0.1:3306/jihyuk_portfolio_test
```

### 3. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 **[http://localhost:3007](http://localhost:3007)**로 접속해 확인할 수 있습니다. `DATABASE_URL`이 설정된 경우 서버 시작 시 `src/instrumentation.ts`가 MySQL 잠금을 통해 미적용 Drizzle 마이그레이션을 자동으로 실행합니다.

### 4. 검증, 테스트 및 프로덕션 빌드

```bash
# 정적 분석 및 타입 검사
npm run lint
npm run typecheck

# 프로덕션 빌드 및 standalone 서버 실행 (기본 포트 3000)
npm run build
PORT=3007 npm run start:standalone

# 모의 OpenAI 서버와 테스트 DB를 이용한 채팅 흐름 통합 테스트
npm run test:chat

# Playwright 브라우저 E2E 회귀 테스트 (최초 1회 Chromium 설치 필요)
npx playwright install chromium
npm run test:e2e
```

`npm run test:chat`은 `TEST_DATABASE_URL`에 지정된 DB의 채팅 데이터를 삭제합니다. 이름이 `_test`로 끝나는 별도 테스트 DB를 사용합니다.

<details>
<summary><strong>데이터베이스 마이그레이션 및 콘텐츠 커스터마이징 참고</strong></summary>

#### 데이터베이스 명령어

- `npm run db:generate` — `src/db/schema.ts` 변경 사항으로부터 SQL 마이그레이션 파일 생성
- `npm run db:migrate` — 애플리케이션 시작 없이 수동으로 마이그레이션 적용
- `npm run db:studio` — 로컬 Drizzle Studio 웹 UI 실행

#### 주요 콘텐츠 및 설정 수정 위치

| 항목                                     | 파일 경로                                                                                                                              |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| 프로필, 기술 스택, 프로젝트, 자격증·어학 | [src/lib/portfolio.ts](src/lib/portfolio.ts)                                                                                           |
| 프로젝트 상세 스토리 (Markdown)          | `src/content/projects/<project-id>/story.md` 및 `src/content/projects/index.ts`                                                        |
| 섹션 배치 및 내비게이션 메뉴 순서        | [src/app/(root)/page.tsx](<src/app/(root)/page.tsx>), [src/components/portfolio/navigation.ts](src/components/portfolio/navigation.ts) |
| 사이트 소유자, 연락처, 기본 도메인       | [src/lib/site.ts](src/lib/site.ts)                                                                                                     |
| LLM 요약 문서 및 Open Graph 이미지       | [public/llms.txt](public/llms.txt), [public/images/portfolio-opengraph.png](public/images/portfolio-opengraph.png)                     |
| 운영 배포 워크플로 및 OCI 설정           | [.github/workflows/deploy-production.yml](.github/workflows/deploy-production.yml), [ops/oci/README.md](ops/oci/README.md)             |

#### 네이티브 의존성 설치 스크립트 관리

`package.json`의 `allowScripts`를 통해 검토된 네이티브 의존성 설치 스크립트만 허용합니다. 패키지 업데이트 후 미승인 스크립트 경고가 발생하면 `npm install-scripts ls`로 내역을 확인한 뒤 `npm install-scripts approve <패키지명>`으로 승인할 수 있습니다.

</details>

---

<div align="center">
  <a href="https://jihyuk.tech">jihyuk.tech</a> ·
  <a href="https://github.com/jihyukboin">GitHub</a> ·
  <a href="mailto:jihyukboin@gmail.com">Email</a>
</div>
