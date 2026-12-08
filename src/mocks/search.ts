/* Mock search results (계획_결과화면 목업 데이터). Imported only by src/data (rule R02).
 * Without a case, the query is looked up in a small product table, the way the server will answer. */
import type { ProductSummary, SearchErrorKind } from '@/data/types';

export type SearchMockCase =
  | 'search-many'
  | 'search-checking'
  | 'search-one'
  | 'search-empty'
  | 'search-offline'
  | 'search-server'
  | 'search-slow';

export const SEARCH_MOCK_CASES: SearchMockCase[] = [
  'search-many',
  'search-checking',
  'search-one',
  'search-empty',
  'search-offline',
  'search-server',
  'search-slow',
];

const p = (
  itemSeq: string,
  nameEn: string,
  nameKo: string,
  company: string,
  form: string | undefined,
  kind: ProductSummary['kind'] = 'otc',
): ProductSummary => ({ itemSeq, nameEn, nameKo, kind, company, form, status: 'ready' });

const MADECASSOL: ProductSummary[] = [
  p('197900309', 'Madecassol Ointment', '마데카솔연고', 'Dongkook Pharm', 'Ointment'),
  p('198500456', 'Madecassol Powder', '마데카솔분말', 'Dongkook Pharm', 'Powder'),
  p('199400221', 'Complex Madecassol Ointment', '복합마데카솔연고', 'Dongkook Pharm', 'Ointment'),
];
const FUCIDIN: ProductSummary[] = [p('199700731', 'Fucidin Cream', '후시딘크림', 'Dongwha Pharm', 'Cream')];
const TYLENOL: ProductSummary[] = [
  p('198800512', 'Tylenol Tablet 500mg', '타이레놀정500밀리그람(아세트아미노펜)', 'Kenvue Korea', 'Tablet'),
  p('201101234', 'Tylenol 8 Hour Extended Release Tablet 650mg', '타이레놀8시간이알서방정650밀리그램(아세트아미노펜)', 'Kenvue Korea', 'Extended-release tablet'),
  p('199300218', "Children's Tylenol Suspension", '어린이타이레놀현탁액(아세트아미노펜)', 'Kenvue Korea', 'Oral suspension'),
  p('200500874', 'Tylenol Cold-S Tablet', '타이레놀콜드에스정', 'Kenvue Korea', 'Tablet'),
];
const BEARSE: ProductSummary[] = [
  p('199900456', 'Bearse Tablet', '베아제정', 'Daewoong Pharm', 'Tablet'),
  p('201200377', 'Dr. Bearse Tablet', '닥터베아제정', 'Daewoong Pharm', 'Tablet'),
];
const PANCOLD: ProductSummary[] = [
  p('198700789', 'Pancold A Liquid', '판콜에이내복액', 'Dongwha Pharm', 'Oral liquid'),
  p('201000612', 'Pancold S Liquid', '판콜에스내복액', 'Dongwha Pharm', 'Oral liquid'),
];

/** Query → results. Keys are lowercase with spaces and punctuation removed. */
const TABLE: { keys: string[]; items: ProductSummary[] }[] = [
  { keys: ['madecasol', 'madecassol', 'madeca', '마데카솔', '마데카'], items: MADECASSOL },
  { keys: ['fucidin', '후시딘'], items: FUCIDIN },
  { keys: ['tylenol', '타이레놀'], items: TYLENOL },
  { keys: ['bearse', '베아제'], items: BEARSE },
  { keys: ['pancold', '판콜'], items: PANCOLD },
];

const key = (s: string) => s.toLowerCase().normalize('NFKC').replace(/[^a-z0-9가-힣]/g, '');

export function lookupMock(q: string): ProductSummary[] {
  const k = key(q);
  return TABLE.find((row) => row.keys.includes(k))?.items ?? [];
}

const MANY: ProductSummary[] = [
  ...MADECASSOL,
  ...TYLENOL,
  p('200400012', 'Korea Red Ginseng Extract Everytime', '정관장 홍삼정 에브리타임', 'Korea Ginseng Corp', 'Stick pouch', 'supplement'),
  p('202000654', 'Lacto-Fit Probiotics Gold Premium Daily Balance Formula', '락토핏 생유산균 골드 프리미엄 데일리 밸런스', 'Chong Kun Dang Healthcare', 'Powder', 'supplement'),
  ...FUCIDIN,
  ...BEARSE,
  p('200900321', 'Noscarna Gel', '노스카나겔', 'Dongkook Pharm', undefined),
];

/** Fixed results per case. `null` = use the query lookup. */
export const SEARCH_MOCK_ITEMS: Record<SearchMockCase, ProductSummary[] | null> = {
  'search-many': MANY,
  'search-checking': MADECASSOL.map((x, i) => (i === 2 ? { ...x, status: 'checking' } : x)),
  'search-one': FUCIDIN,
  'search-empty': [],
  'search-offline': null,
  'search-server': null,
  'search-slow': null,
};

export const SEARCH_MOCK_ERROR: Partial<Record<SearchMockCase, SearchErrorKind>> = {
  'search-offline': 'offline',
  'search-server': 'server',
};

/** Normal answer time (no loading indicator), and the slow case (shows "Almost there…" after 5 s). */
export const SEARCH_MOCK_MS = 200;
export const SEARCH_MOCK_SLOW_MS = 6500;

/** Any mock product by ID (the card mock reuses the names). */
export function findMockProduct(itemSeq: string): ProductSummary | undefined {
  return [...TABLE.flatMap((row) => row.items), ...MANY].find((x) => x.itemSeq === itemSeq);
}
