// 공통 디자인 토큰
// - 포인트: #3182f6 (hover #1b64da)
// - 텍스트: #191f28(제목) · #333d4b(본문) · #4e5968(보조) · #596575(라벨)
// - 면·선: #f2f4f6(카드) · #e5e8eb(구분선)
export const sectionClass = 'mt-[clamp(64px,8vw,96px)]';
export const sectionHeadingClass =
  'mb-[clamp(24px,3vw,32px)] type-heading-1 text-[#1b64da]';
export const textLinkClass = 'w-max transition-colors hover:text-[#1b64da]';
export const bulletListClass = 'grid content-start gap-[7px]';

// 회색 라운딩 카드 (프로젝트 설명·기술·자격증·어학 공통)
export const cardClass = 'rounded-2xl bg-[#f2f4f6]';
export const cardPaddingClass = 'p-6 sm:p-8';
export const cardTitleClass = 'type-heading-2 text-[#191f28]';
export const cardBodyClass = 'type-body-sm text-[#4e5968]';
export const cardGridClass = 'grid gap-4 md:grid-cols-2';

// 프로젝트 카드 안의 소제목(역할·기여한 부분·사용 기술)
export const projectLabelClass = 'mt-[18px] type-heading-3 text-[#191f28]';
