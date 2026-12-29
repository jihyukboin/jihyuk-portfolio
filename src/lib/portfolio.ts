import 'server-only';
import { siteOwner } from '@/lib/site';
import { cache } from 'react';
import { getImgobotUserCount } from '@/lib/imgobot-stats';

// 포트폴리오 화면·메타데이터·구조화 데이터(JSON-LD)의 콘텐츠 원본.

export const profile = {
  ...siteOwner,
  jobTitle: '풀스택 개발자',
  headline:
    '웹·모바일·백엔드·Cloud를 연결해 실제 사용자가 있는 서비스를 만듭니다.',
  experience: {
    company: '가비아',
    role: '클라우드 서비스기획',
    startedOn: '2027.01.05',
    endLabel: '진행예정'
  },
  education: [
    { name: '삼성 청년 SW·AI 아카데미', detail: 'SSAFY 16기', status: null },
    { name: '가톨릭대학교', detail: '컴퓨터정보공학부', status: '졸업' },
    { name: '안양고등학교', detail: null, status: '졸업' }
  ]
} as const;

type ProjectLink = {
  href: string;
  icon?: 'appStore' | 'googlePlay' | 'web';
  label: string;
};

type TechnologyCategory =
  'Front-End' | 'Back-End' | 'Database' | 'Cloud' | 'Mobile' | 'Others';

export type Project = {
  /** 정렬 순서와 무관하게 유지되는 프로젝트 식별자·앵커. */
  id: string;
  /** 이전에 공유된 순서 기반 URL을 유지하기 위한 고정 별칭. 신규 프로젝트에는 지정하지 않는다. */
  legacyAnchorId?: string;
  /** 한 문장 요약: 어떤 문제를 해결하는 어떤 서비스인지 */
  description: string;
  /** 기여한 부분: 무엇을 구현·설계했는지 */
  details: string[];
  icon: string;
  links: ProjectLink[];
  /** 더보기 버튼 링크. 없으면 웹 → App Store → Google Play 순으로 links에서 고른다. */
  moreHref?: string;
  /** 시작 연월(YYYY.MM). */
  startedOn: string;
  endedOn?: string;
  /** 대표 프로젝트 여부. */
  featured?: boolean;
  /** 역할: 맡은 업무 범위 (기술 스택은 technologies에 둔다) */
  role: string;
  /**
   * 사용 기술: 프로젝트의 핵심 스택만 적는다(라이브러리·개념·버전 제외, 최대 10개).
   * 표시 순서: Front-End → Back-End → Database → Cloud → Mobile → Others
   * 표기 규칙: React Native는 "React Native (Expo)", 클라우드 세부 서비스는 괄호 안에 "·"로 묶는다.
   */
  technologies: Partial<Record<TechnologyCategory, string[]>>;
  title: string;
};

export function formatProjectTechnologies(project: Project) {
  return Object.entries(project.technologies)
    .map(([category, items]) => `  - ${category}: ${items.join(', ')}`)
    .join('\n');
}

const projects: Project[] = [
  {
    id: 'imgobot',
    legacyAnchorId: 'project-1',
    title: '임고봇',
    featured: true,
    icon: '/images/project-icons/imgobot.7987c920.webp',
    description: `교사 임용시험 수험생의 학습 효율을 극대화하기 위해 기획 및 개발된 에듀테크 플랫폼입니다.`,
    links: [
      { label: '웹 서비스', href: 'https://imgobot.com', icon: 'web' },
      {
        label: 'Google Play',
        href: 'https://play.google.com/store/apps/details?id=com.imgobot.app',
        icon: 'googlePlay'
      },
      {
        label: 'App Store',
        href: 'https://apps.apple.com/kr/app/%EC%9E%84%EA%B3%A0%EB%B4%87-%EC%B4%88%EB%93%B1-%EC%A4%91%EB%93%B1-%ED%8A%B9%EC%88%98-%EC%9E%84%EC%9A%A9%EA%B3%A0%EC%8B%9C-%ED%94%8C%EB%9E%AB%ED%8F%BC/id6754582450',
        icon: 'appStore'
      }
    ],
    startedOn: '2024.08',
    role: '서비스 기획, 웹·iOS/Android 앱·백엔드 개발, 클라우드 인프라 구축 및 운영',
    details: [
      '학습 도구 개발: 교육과정 아웃풋 퀴즈·오답복습, 스제트 자료 편집·문제풀이, 백지복습 및 플래너·그룹스터디 구현',
      'AI 학습 챗봇 개발: Upstage LLM API와 대화 이력·요약·기억을 결합해 대화방별 맥락을 유지하는 학습 상담 기능 구현',
      'AI 면접코칭 개발: 면접 답변 연습, AI 피드백 및 기록 조회 기능 제공',
      '운영 오류 추적: LLM 빈 응답·호출 실패 처리, 모델·토큰 사용 이력 기록과 구조화 로그를 통한 원인 추적',
      '웹·앱 운영: Better Auth 기반 인증·세션과 화면·API·MySQL을 연동하고 AWS 인프라에 배포',
      'Playwright로 교육청 공고와 첨부파일 수집을 자동화해 콘텐츠 확보 시간 단축'
    ],
    technologies: {
      'Front-End': ['Next.js', 'TypeScript'],
      'Back-End': ['Better Auth'],
      Database: ['MySQL'],
      Cloud: ['AWS (S3·CloudFront·SES)'],
      Mobile: ['React Native (Expo)'],
      Others: ['Upstage AI', 'OpenAI API', 'Playwright']
    }
  },
  {
    id: 'super-docs',
    title: 'Super Docs - Mac 통합 문서 편집기',
    icon: '/super-docs/app-icon.png',
    description:
      'Mac에서 HWP·HWPX·DOCX 문서, XLSX 스프레드시트, PPTX 프레젠테이션과 PDF·텍스트 파일을 열고 편집·저장하는 무료 오픈소스 앱입니다. 문서 작업은 오프라인으로 처리하며, Apple Silicon Mac과 macOS 14 이상을 지원합니다.',
    links: [
      {
        label: '웹사이트',
        href: 'https://jihyuk.tech/super-docs',
        icon: 'web'
      },
      { label: 'GitHub', href: 'https://github.com/jihyukboin/super-docs' },
      {
        label: '다운로드',
        href: 'https://github.com/jihyukboin/super-docs/releases/latest'
      }
    ],
    startedOn: '2026.10',
    role: 'macOS 앱 기획·개발, 문서 편집 엔진 통합, 테스트 및 앱 배포·업데이트 구성',
    details: [
      'Swift·AppKit 기반 다중 문서 창과 WebKit 편집 화면을 연결하고, 파일 열기·저장·다른 이름으로 저장 및 단축키 구현',
      'RHWP·DOCX Editor·BetterOffice 엔진을 통합해 HWP·HWPX·DOCX 본문·표·서식, XLSX 셀·수식, PPTX 슬라이드·개체 편집과 형식별 저장 지원',
      'PDFKit으로 PDF 검색·주석·페이지 회전·삭제·실행 취소를 구현하고, TXT·CSV 편집 및 Markdown 실시간 미리보기 제공',
      '저장 전 변경 사항 안내와 외부 파일 변경 감지를 적용하고, 문서 형식별 저장·재열기 및 네이티브 편집 동작 검증',
      'GitHub Actions 기반 테스트·릴리스와 macOS 코드 서명·공증·DMG 배포, Sparkle 앱 내 업데이트 구성'
    ],
    technologies: {
      'Front-End': ['AppKit', 'WebKit', 'React', 'TypeScript'],
      Others: ['Swift', 'PDFKit', 'Sparkle', 'GitHub Actions']
    }
  },
  {
    id: 'rested',
    legacyAnchorId: 'project-2',
    title: '쉬었음닷컴',
    icon: '/images/project-icons/rested.81efa325.webp',
    description:
      '개발자 스터디의 일정·공동 문서·코드 작성과 실행을 한 작업공간에 연결한 협업 플랫폼입니다. 웹과 iOS·Android 앱, 백엔드와 실시간 협업 서버를 함께 설계·구현했습니다.',
    links: [{ label: '웹 서비스', href: 'https://쉬었음.com', icon: 'web' }],
    startedOn: '2026.07',
    role: '서비스 기획, 웹·웹뷰·iOS/Android 앱 개발, 백엔드 API·실시간 협업 서버 개발, 클라우드 운영',
    details: [
      'Next.js App Router에서 일반 웹과 앱 WebView를 독립 레이아웃으로 분리하고, 스터디 작업공간·커뮤니티·투두·폼 빌더·관리자 화면을 반응형으로 구현',
      'Milkdown·CodeMirror 편집기를 Yjs·Hocuspocus WebSocket 서버와 연결하고, 서명된 협업 티켓·Markdown 변환·Spring API 스냅샷 저장 및 GitHub 저장소 동기화 구현',
      'Spring Boot 기반으로 스터디 생성·초대·권한·그룹장 위임, 문서·소스코드, 투두 정렬, 동적 폼·제출, 관리자 API를 도메인별 트랜잭션과 권한 검증으로 설계',
      'Google·Apple·GitHub OAuth와 웹/모바일 세션 교환을 구성하고, 대화 이력을 보존하는 AI 일정 에이전트와 Java·Python 격리 실행·결과 이력 파이프라인 구현',
      'Expo Router 기반 네이티브 탭·스택과 WebView 화면을 결합하고, 네이티브 투두·날짜 선택·진행률, PKCE·SecureStore 세션, 매일 알림, AdMob·Pangle 미디에이션 및 iOS ATT 적용',
      'PostgreSQL 스키마를 Flyway로 이력 관리하고 JPA·QueryDSL·Redis 세션을 구성했으며, AWS ECS·ECR 배포와 네트워크·CPU·메모리를 제한한 OCI gVisor 코드 실행 환경 운영'
    ],
    technologies: {
      'Front-End': ['Next.js', 'TypeScript'],
      'Back-End': ['Spring Boot'],
      Database: ['PostgreSQL', 'Redis'],
      Cloud: ['AWS (ECS·ECR)', 'OCI'],
      Mobile: ['React Native (Expo)'],
      Others: ['Yjs', 'Upstage AI']
    }
  },
  {
    id: 'fintrendbeacon',
    legacyAnchorId: 'project-7',
    title: '살래말래 - 스마트 자산관리 앱',
    icon: '/images/project-icons/fintrendbeacon.814f8a29.webp',
    description:
      '투자 내역과 일상 지출을 한 곳에서 기록·분석하는 금융 서비스입니다. AI가 자연어 입력을 거래 기록으로 정리하되, 사용자 승인 후에만 반영되도록 설계했습니다.',
    links: [
      { label: '웹 서비스', href: 'https://finance.imgobot.com', icon: 'web' },
      {
        label: 'Google Play',
        href: 'https://play.google.com/store/apps/details?id=com.imgobot.stocknote',
        icon: 'googlePlay'
      },
      {
        label: 'App Store',
        href: 'https://apps.apple.com/kr/app/%EC%82%B4%EB%9E%98%EB%A7%90%EB%9E%98-%EC%A3%BC%EC%8B%9D-%EB%A7%A4%EB%A7%A4%EC%9D%BC%EC%A7%80-%EC%BB%A4%EB%AE%A4%EB%8B%88%ED%8B%B0/id6755510192',
        icon: 'appStore'
      }
    ],
    startedOn: '2025.10',
    role: 'iOS/Android 앱·API 서버 개발, 금융 데이터 연동, AI 기능 설계, 클라우드 운영',
    details: [
      '자산 포트폴리오, 매매일지, 월별 지출 캘린더, 종목 검색·시세·공시 조회 기능 구현',
      'AI CFO가 자연어 입력을 구조화하되 사용자 승인 후에만 거래·분개 테이블에 반영되도록 설계',
      '국내·미국 주식·암호화폐 데이터, OpenAI 이미지 인식·종목 요약, LLM 호출 이력을 운영',
      '거래·분개·호출 이력을 나눠 저장해 입력 원문과 변환 결과를 함께 추적'
    ],
    technologies: {
      'Back-End': ['Next.js'],
      Database: ['MySQL'],
      Mobile: ['React Native (Expo)'],
      Others: ['OpenAI API']
    }
  },
  {
    id: 'reviewinkorea',
    legacyAnchorId: 'project-5',
    title: '리뷰인코리아',
    icon: '/images/project-icons/reviewinkorea.6803cccb.webp',
    description:
      '방한 여행자를 위한 19개 언어 여행 리뷰 플랫폼입니다. 다국어 검색 노출 구조와 콘텐츠·배포 운영 환경을 구현했습니다.',
    links: [
      { label: '웹 서비스', href: 'https://reviewinkorea.com', icon: 'web' }
    ],
    startedOn: '2026.03',
    role: '다국어 웹 서비스 개발, 검색 엔진 최적화(SEO) 설계, 배포 인프라·콘텐츠 배치 운영',
    details: [
      '검색, 댓글·대댓글, 좋아요, 여행 가이드, 지도·날씨·주변 맛집, 피드백 기능 구현',
      'canonical·hreflang·sitemap·JSON-LD를 정리해 19개 언어의 검색 노출 구조 설계',
      'Docker·Caddy·Cloudflare·R2 CDN·OCI/AWS 기반 배포 및 자동 콘텐츠 수집·번역 배치 운영'
    ],
    technologies: {
      'Front-End': ['Next.js'],
      Database: ['MySQL'],
      Cloud: ['Cloudflare (R2)', 'OCI', 'AWS'],
      Others: ['Docker']
    }
  },
  {
    id: 'maybe-tomorrow',
    legacyAnchorId: 'project-4',
    title: '내일할까 - 게으름뱅이 플래너',
    moreHref:
      'https://apps.apple.com/kr/app/%EB%82%B4%EC%9D%BC%ED%95%A0%EA%B9%8C-%EA%B2%8C%EC%9C%BC%EB%A6%84%EB%B1%85%EC%9D%B4-%ED%94%8C%EB%9E%98%EB%84%88/id6777882500',
    icon: '/images/project-icons/maybe-tomorrow.069ee498.webp',
    description:
      'Today·Tomorrow·All Tasks 흐름으로 업무를 관리하는 SwiftUI iOS 플래너입니다. 홈 화면 위젯에서 바로 완료 처리할 수 있습니다.',
    links: [
      {
        label: '웹 서비스',
        href: 'https://jihyuk.tech/maybe-tomorrow',
        icon: 'web'
      },
      {
        label: 'App Store',
        href: 'https://apps.apple.com/kr/app/%EB%82%B4%EC%9D%BC%ED%95%A0%EA%B9%8C-%EA%B2%8C%EC%9C%BC%EB%A6%84%EB%B1%85%EC%9D%B4-%ED%94%8C%EB%9E%98%EB%84%88/id6777882500',
        icon: 'appStore'
      }
    ],
    startedOn: '2026.05',
    role: 'iOS 앱 설계·개발, 로컬 데이터·서버 동기화 구현, 위젯 개발',
    details: [
      '프로젝트별 업무·담당자·완료율과 위젯 완료 처리 기능 구현',
      'App Group SQLite와 Firebase Auth 토큰 기반 백엔드 동기화 구현',
      'Outbox queue와 retry/backoff, 계정별 데이터 분리 설계'
    ],
    technologies: {
      'Back-End': ['Firebase Auth'],
      Database: ['SQLite'],
      Mobile: ['SwiftUI', 'WidgetKit']
    }
  },
  {
    id: 'send',
    legacyAnchorId: 'project-6',
    title: '샌드 - 나만의 AI 퀴즈앱',
    icon: '/images/project-icons/send.200ea7d8.webp',
    description:
      'Android·iOS에서 사용할 수 있는 대화형 퀴즈 메이커입니다. 사용자 생성 퀴즈의 편집·풀이·학습 이력을 제공합니다.',
    links: [
      { label: '웹 서비스', href: 'https://sendquiz.net', icon: 'web' },
      {
        label: 'Google Play',
        href: 'https://play.google.com/store/apps/details?id=com.send.quiz',
        icon: 'googlePlay'
      },
      {
        label: 'App Store',
        href: 'https://apps.apple.com/kr/app/%EC%83%8C%EB%93%9C-%ED%80%B4%EC%A6%88%EB%A5%BC-%EB%B3%B4%EB%82%B4%EB%8B%A4/id6758034904',
        icon: 'appStore'
      }
    ],
    startedOn: '2026.01',
    role: 'iOS/Android 앱·API 서버 개발, 인증·계정 시스템 구현, 배포 및 운영',
    details: [
      '사용자 생성 퀴즈, 대화형 학습·편집·풀이, 진행률·오답·채팅 로그 데이터 모델 구성',
      '로그인 전 AsyncStorage와 로그인 후 JWT 기반의 상태 전환 설계',
      '이메일 인증·비밀번호 재설정, Google·Apple OAuth, 탈퇴·피드백·약관 흐름 구현'
    ],
    technologies: {
      'Back-End': ['Next.js'],
      Database: ['MySQL'],
      Cloud: ['OCI'],
      Mobile: ['React Native (Expo)']
    }
  },
  {
    id: 'trendswhat',
    legacyAnchorId: 'project-3',
    title: '트렌드왓 - 글로벌 트렌드 모아보기',
    icon: '/images/project-icons/trendswhat.33a512a3.webp',
    description:
      'Google Trends 기반 키워드 수집부터 기사 생성·이미지 변환·발행까지 자동화한 콘텐츠 서비스입니다.',
    links: [
      { label: '웹 서비스', href: 'https://trendswhat.com', icon: 'web' }
    ],
    startedOn: '2026.06',
    role: '콘텐츠 자동화 파이프라인 설계·개발, 웹 서비스 개발, 스토리지·배포 운영',
    details: [
      '키워드 수집, 기사 생성, 이미지 변환, R2 업로드, MySQL 저장, sitemap 반영을 자동화',
      '잠금·트랜잭션·스키마 제약·URL 검증으로 중복 발행과 미공개 데이터 노출 방지',
      'SSR 공개 화면과 운영 자동화 워커를 분리해 책임 경계 구성'
    ],
    technologies: {
      'Front-End': ['Next.js'],
      Database: ['MySQL'],
      Cloud: ['Cloudflare (R2)']
    }
  }
];

type SkillGroup = {
  category: string;
  items: string[];
  summary: string;
};

export const skills: SkillGroup[] = [
  {
    category: 'Frontend',
    items: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS'],
    summary:
      'SSR·다국어(i18n)·SEO 메타데이터를 갖춘 반응형 웹 서비스를 개발합니다.'
  },
  {
    category: 'Mobile',
    items: ['SwiftUI', 'WidgetKit', 'React Native (Expo)'],
    summary:
      'iOS·Android 앱을 출시·운영하며, 위젯·로컬 DB 동기화·인증 기반 백엔드 연동을 구현합니다.'
  },
  {
    category: 'Backend',
    items: [
      'Java',
      'Spring Boot',
      'Node.js',
      'Next.js API Routes',
      'JPA',
      'QueryDSL'
    ],
    summary:
      'REST API, 인증·세션(OAuth), 파일 업로드, 배치 작업, 실시간 협업 서버를 구현합니다.'
  },
  {
    category: 'Database',
    items: ['MySQL', 'PostgreSQL', 'Redis', 'SQLite', 'Flyway'],
    summary: '스키마 설계, 트랜잭션, 이력 추적, 마이그레이션 검증을 수행합니다.'
  },
  {
    category: 'Cloud & DevOps',
    items: [
      'AWS',
      'OCI',
      'Docker',
      'Nginx',
      'Cloudflare (R2)',
      'GitHub Actions'
    ],
    summary: 'S3·CloudFront·SES·ECS 기반 서비스를 배포하고 운영합니다.'
  },
  {
    category: 'AI & Automation',
    items: ['OpenAI API', 'Upstage AI', 'Playwright'],
    summary:
      '대화 이력·요약·기억을 활용한 AI 챗봇, 면접 피드백, 자연어 입력 구조화, 브라우저 자동화를 서비스에 적용합니다.'
  }
];

export type Credential = {
  name: string;
  issuer: string;
  /** 화면 표시용(YYYY.MM.DD) */
  date: string;
  /** <time dateTime>·JSON-LD용(YYYY-MM-DD) */
  dateTime: string;
  registrationNumber: string;
  verificationUrl: string;
  icon?: string;
  result?: string;
};

export const certifications: Credential[] = [
  {
    name: 'AWS Certified Security - Specialty',
    icon: '/images/certifications/aws-security-specialty.svg',
    issuer: 'Amazon Web Services',
    date: '2026.09.26',
    dateTime: '2026-09-26',
    registrationNumber: '57bfe1330cac42ffb3444b4d55a900a4',
    verificationUrl:
      'https://cp.certmetrics.com/amazon/en/public/verify/credential/57bfe1330cac42ffb3444b4d55a900a4'
  },
  {
    name: 'AWS Certified Generative AI Developer - Professional',
    icon: '/images/certifications/aws-generative-ai-developer-professional.svg',
    issuer: 'Amazon Web Services',
    date: '2026.09.19',
    dateTime: '2026-09-19',
    registrationNumber: 'dd745a74b5484b81bff3962b4ee7cfd2',
    verificationUrl:
      'https://cp.certmetrics.com/amazon/en/public/verify/credential/dd745a74b5484b81bff3962b4ee7cfd2'
  },
  {
    name: 'AWS Certified Solutions Architect - Associate',
    icon: '/images/certifications/aws-solutions-architect-associate.svg',
    issuer: 'Amazon Web Services',
    date: '2026.03.25',
    dateTime: '2026-03-25',
    registrationNumber: 'b2bb8b18ba6746f0bae1b17a9f8d210c',
    verificationUrl:
      'https://cp.certmetrics.com/amazon/en/public/verify/credential/b2bb8b18ba6746f0bae1b17a9f8d210c'
  },
  {
    name: 'SQL 개발자 (SQLD)',
    icon: '/images/certifications/sqld.svg',
    issuer: '한국데이터산업진흥원',
    date: '2025.09.19',
    dateTime: '2025-09-19',
    registrationNumber: 'SQLD-058015681',
    verificationUrl: 'https://www.dataq.or.kr/www/anno/cert/check.do'
  }
];

export const languageTests: Credential[] = [
  {
    name: 'TOEIC Speaking Test',
    issuer: 'ETS',
    date: '2026.09.14',
    dateTime: '2026-09-14',
    registrationNumber: '409119-1810001701',
    verificationUrl: 'https://www.toeicswt.co.kr/result/truthInput.php',
    result: 'Intermediate High (140점)'
  }
];

export const portfolioTitle = `${profile.name} | ${profile.jobTitle} 포트폴리오`;

export const portfolioOpenGraphImage = {
  url: '/images/portfolio-opengraph.png',
  type: 'image/png',
  width: 1200,
  height: 630,
  alt: `${profile.name} ${profile.jobTitle} 포트폴리오`
};

// 시작일 오름차순으로 정렬한다.
const sortedProjects = [...projects].sort((a, b) =>
  a.startedOn.localeCompare(b.startedOn)
);

export const getPortfolioContent = cache(async () => {
  const userCount = (await getImgobotUserCount()).toLocaleString('ko-KR');
  const cumulativeUsersText = `${userCount}명`;
  const portfolioDescription = `${profile.jobTitle} ${profile.name}의 포트폴리오입니다. ${profile.headline} 누적 사용자 ${cumulativeUsersText}의 학습 플랫폼 임고봇 등 직접 기획·개발·운영한 서비스를 소개합니다.`;
  const projects = sortedProjects.map((project) =>
    project.id === 'imgobot'
      ? {
          ...project,
          description: `${project.description} 현재 누적 ${cumulativeUsersText}의 사용자가 이용중입니다.`
        }
      : project
  );
  return { userCount, cumulativeUsersText, portfolioDescription, projects };
});

export function getProjectAnchorId(project: Pick<Project, 'id'>) {
  return `project-${project.id}`;
}

export function formatProjectPeriod({ startedOn }: Pick<Project, 'startedOn'>) {
  return startedOn;
}

/** 더보기 버튼 링크: 웹 서비스가 있으면 웹, 모바일 앱만 있으면 App Store → Google Play 순 */
export function getProjectPrimaryLink(project: Project) {
  return (
    project.moreHref ??
    project.links.find((link) => link.icon === 'web')?.href ??
    project.links.find((link) => link.icon === 'appStore')?.href ??
    project.links.find((link) => link.icon === 'googlePlay')?.href
  );
}
