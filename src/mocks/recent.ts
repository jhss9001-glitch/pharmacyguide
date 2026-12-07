/* Mock "Recently viewed" data. Imported only by src/data (rule R02). */
import type { RecentItem } from '@/data/types';

export type MockCase = 'normal' | 'many' | 'empty' | 'error' | 'slow';
export const MOCK_CASES: MockCase[] = ['normal', 'many', 'empty', 'error', 'slow'];

const at = (minutesAgo: number) => new Date(Date.UTC(2026, 11, 3, 12, 0) - minutesAgo * 60_000).toISOString();

const normal: RecentItem[] = [
  { itemSeq: '197900309', nameEn: 'Madecassol Ointment', nameKo: '마데카솔연고', kind: 'otc', viewedAt: at(5) },
  { itemSeq: '199700731', nameEn: 'Fucidin Cream', nameKo: '후시딘크림', kind: 'otc', viewedAt: at(90) },
  { itemSeq: '200400012', nameEn: 'Korea Red Ginseng Everytime', nameKo: '정관장 홍삼정 에브리타임', kind: 'supplement', viewedAt: at(60 * 26) },
];

const many: RecentItem[] = [
  ...normal,
  { itemSeq: '201101234', nameEn: 'Tylenol 8 Hour Extended Release Tablets 650mg', nameKo: '타이레놀8시간이알서방정650밀리그램(아세트아미노펜)', kind: 'otc', viewedAt: at(60 * 30) },
  { itemSeq: '199900456', nameEn: 'Bearse Tablet', nameKo: '베아제정', kind: 'otc', viewedAt: at(60 * 40) },
  { itemSeq: '198700789', nameEn: 'Pancold A Liquid', nameKo: '판콜에이내복액', kind: 'otc', viewedAt: at(60 * 50) },
  { itemSeq: '200900321', nameEn: 'Noscarna Gel', nameKo: '노스카나겔', kind: 'otc', viewedAt: at(60 * 60) },
  { itemSeq: '202000654', nameEn: 'Lactobacillus Probiotics Gold Premium Daily Balance Formula', nameKo: '락토바실러스 프로바이오틱스 골드 프리미엄 데일리 밸런스', kind: 'supplement', viewedAt: at(60 * 70) },
  { itemSeq: '201500987', nameEn: 'Gas Hwalmyungsu', nameKo: '까스활명수큐액', kind: 'otc', viewedAt: at(60 * 80) },
  { itemSeq: '201800111', nameEn: 'Acnon Cream', nameKo: '아크논크림', kind: 'otc', viewedAt: at(60 * 90) },
];

export const MOCK_RECENT: Record<MockCase, RecentItem[]> = { normal, many, empty: [], error: [], slow: normal };
export const MOCK_SLOW_MS = 1500;
