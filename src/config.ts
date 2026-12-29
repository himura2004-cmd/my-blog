/** 블로그 이름, 주소, 메뉴, 계산기 목록은 모두 이 파일에서 바꿉니다. */
export const SITE = {
  /** 사이트맵, RSS, OG 태그에 쓰입니다. 도메인을 바꾸면 함께 바꾸세요. (끝에 / 없이) */
  url: 'https://krmoneynote.com',
  title: '차곡차곡 머니노트',
  description: '미국 ETF, 연금, 절세를 직접 공부하고 계산해 보며 정리하는 1인 경제 블로그입니다.',
  /** 글쓴이 표시, 구조화 데이터, 소개 페이지에 쓰는 필명입니다. */
  author: '차곡차곡 부를 공부하는 투자자',
  /** 문의·개인정보처리방침 페이지에 공개됩니다. */
  email: 'himura2004@gmail.com',
  ogImage: '/og-default.png',
  /** 구글 애널리틱스(GA4) 측정 ID */
  gaId: 'G-NLSK66FRE1',
};

/**
 * featured: 카테고리 페이지 맨 위에 보여 줄 대표 글 (src/content/posts의 파일 이름)
 * calculator: 카테고리 페이지와 글 하단에 붙일 계산기 주소 (CALCULATORS의 href)
 */
export const CATEGORIES = {
  'us-etf': {
    name: '미국 ETF',
    description: '미국 상장 ETF의 구조와 비용, 투자 방법을 비교합니다.',
    badge: 'bg-blue-50 text-blue-700',
    featured: 'sp500-etf-spy-ivv-voo',
    calculator: '/calculators/compound',
  },
  pension: {
    name: '연금·은퇴',
    description: '연금저축, IRP, 국민연금으로 노후 현금흐름을 준비하는 방법을 다룹니다.',
    badge: 'bg-emerald-50 text-emerald-800',
    featured: 'pension-irp-isa-comparison-2026',
    calculator: '/calculators/pension-tax-credit',
  },
  tax: {
    name: '절세·세금',
    description: '투자와 일상에서 꼭 알아야 할 세금과 공제 제도를 정리합니다.',
    badge: 'bg-amber-50 text-amber-800',
    featured: 'domestic-listed-us-etf-vs-direct-tax',
    calculator: '/calculators/overseas-stock-tax',
  },
} as const;

export type CategorySlug = keyof typeof CATEGORIES;
export const CATEGORY_SLUGS = Object.keys(CATEGORIES) as [CategorySlug, ...CategorySlug[]];

export const NAV = [
  { label: '홈', href: '/' },
  ...CATEGORY_SLUGS.map((slug) => ({ label: CATEGORIES[slug].name, href: `/category/${slug}` })),
  { label: '금융 계산기', href: '/calculators' },
];

/** 푸터에 표시되는 안내 페이지 */
export const FOOTER_LINKS = [
  { label: '소개', href: '/about' },
  { label: '문의', href: '/contact' },
  { label: '개인정보처리방침', href: '/privacy' },
  { label: '이용약관', href: '/terms' },
];

/** 첫 화면과 금융 계산기 메뉴에 카드로 표시됩니다. */
export const CALCULATORS = [
  {
    title: '미국 ETF 적립식 복리 계산기',
    description: '매달 얼마씩, 몇 년을 모으면 얼마가 되는지 바로 확인해 보세요.',
    href: '/calculators/compound',
  },
  {
    title: '연금저축·IRP 세액공제 계산기',
    description: '납입액과 소득에 따른 예상 환급액과 남은 한도를 계산합니다.',
    href: '/calculators/pension-tax-credit',
  },
  {
    title: '해외주식 양도소득세 계산기',
    description: '한 해 동안의 매매 손익으로 예상 세금을 계산합니다.',
    href: '/calculators/overseas-stock-tax',
  },
];
