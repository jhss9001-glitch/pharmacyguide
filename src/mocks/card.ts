/* Mock product cards (계획_카드화면 목업 데이터). Imported only by src/data (rule R02).
 * Wording follows the MFDS labels of these products, shortened for the mock. */
import type { CardErrorKind, CardGroup, ProductCard } from '@/data/types';
import { findMockProduct } from './search';

export type CardMockCase =
  | 'card-reviewed'
  | 'card-supplement'
  | 'card-long'
  | 'card-nowarn'
  | 'card-checking'
  | 'card-offline'
  | 'card-server'
  | 'card-slow';

export const CARD_MOCK_CASES: CardMockCase[] = [
  'card-reviewed',
  'card-supplement',
  'card-long',
  'card-nowarn',
  'card-checking',
  'card-offline',
  'card-server',
  'card-slow',
];

const g = (kind: CardGroup['kind'], titleEn: string, ...lines: string[]): CardGroup => ({
  kind,
  titleEn,
  items: lines.map((en) => ({ en })),
});

const MADECASSOL_POWDER: ProductCard = {
  itemSeq: '198500456',
  kind: 'otc',
  nameEn: 'Madecassol Powder',
  nameKo: '마데카솔분말',
  company: 'Dongkook Pharm',
  ingredients: 'Titrated extract of Centella asiatica 10 mg per 1 g',
  summary: 'Helps wounds, burns and skin ulcers heal.',
  directions: [g('directions', '', 'Sprinkle a suitable amount on the affected area 1 to 2 times a day.')],
  warnings: [
    g('doNot', 'Do not use if', 'You have had an allergic reaction to this medicine or any of its ingredients.'),
    g('askBefore', 'Ask a doctor or pharmacist before use if', 'The wound is deep, or covers a large area.', 'The wound is infected.'),
    g('stop', 'Stop using and ask a doctor if', 'Rash, redness or itching appears.', 'There is no improvement after about 1 week.'),
    g('storage', 'Storage', 'Store at room temperature, away from moisture and direct sunlight. Keep out of reach of children.'),
  ],
  uses: [g('uses', '', 'Wounds, burns, skin ulcers, and slow-healing wounds.')],
  reviewed: false,
  original: [
    { title: '효능효과', text: '외상, 화상, 피부궤양, 난치성 창상' },
    { title: '용법용량', text: '1일 1~2회 환부에 적당량을 산포한다.' },
    {
      title: '사용상의주의사항',
      text:
        '1. 다음과 같은 사람은 이 약을 사용하지 말 것\n이 약 및 이 약의 구성성분에 과민반응 및 그 병력이 있는 사람\n' +
        '2. 다음과 같은 사람은 이 약을 사용하기 전에 의사, 치과의사, 약사와 상의할 것\n1) 상처가 깊거나 넓은 사람\n2) 감염된 상처가 있는 사람\n' +
        '3. 다음과 같은 경우 이 약의 사용을 즉각 중지하고 의사, 치과의사, 약사와 상의할 것\n1) 발진, 발적, 가려움 등이 나타나는 경우\n2) 1주일 정도 사용하여도 증상의 개선이 없을 경우',
    },
    { title: '저장방법', text: '기밀용기, 실온(1~30℃)보관' },
  ],
};

const FUCIDIN: ProductCard = {
  itemSeq: '199700731',
  kind: 'otc',
  nameEn: 'Fucidin Cream',
  nameKo: '후시딘크림',
  company: 'Dongwha Pharm',
  ingredients: 'Fusidic acid 20 mg per 1 g',
  summary: 'Treats skin infections caused by bacteria.',
  directions: [g('directions', '', 'Apply a suitable amount to the affected area 2 to 3 times a day.')],
  warnings: [
    g('doNot', 'Do not use if', 'You have had an allergic reaction to this medicine or any of its ingredients.'),
    g('stop', 'Stop using and ask a doctor if', 'Rash, redness or itching appears.'),
    g('storage', 'Storage', 'Store at room temperature in a tightly closed container.'),
  ],
  uses: [g('uses', '', 'Skin infections such as impetigo, boils, infected wounds and infected eczema.')],
  reviewed: false,
  original: [
    { title: '효능효과', text: '농가진, 종기, 감염성 습진, 감염된 상처 등 감수성 세균에 의한 피부감염증' },
    { title: '용법용량', text: '1일 2~3회 환부에 적당량을 바른다.' },
    { title: '사용상의주의사항', text: '1. 다음과 같은 사람은 이 약을 사용하지 말 것\n이 약 및 이 약의 구성성분에 과민반응 및 그 병력이 있는 사람' },
    { title: '저장방법', text: '기밀용기, 실온보관' },
  ],
};

const TYLENOL: ProductCard = {
  itemSeq: '198800512',
  kind: 'otc',
  nameEn: 'Tylenol Tablet 500mg',
  nameKo: '타이레놀정500밀리그람',
  company: 'Kenvue Korea',
  ingredients: 'Acetaminophen 500 mg per tablet',
  summary: 'Relieves fever and pain such as headache, toothache and period pain.',
  directions: [
    g(
      'directions',
      '',
      'Adults and children 12 years and older: take 1 to 2 tablets at a time, 3 to 4 times a day as needed, at least 4 to 6 hours apart.',
      'Do not take more than 8 tablets (4,000 mg) in 24 hours.',
    ),
  ],
  warnings: [
    g('doNot', 'Do not use if', 'You have had an allergic reaction to this medicine.', 'You are taking other medicines that contain acetaminophen.'),
    g('askBefore', 'Ask a doctor or pharmacist before use if', 'You drink 3 or more alcoholic drinks every day.', 'You have liver or kidney disease.'),
    g('stop', 'Stop using and ask a doctor if', 'Pain gets worse or lasts more than 10 days.', 'Fever gets worse or lasts more than 3 days.'),
    g('storage', 'Storage', 'Store at room temperature in a tightly closed container.'),
  ],
  uses: [g('uses', '', 'Fever and pain: headache, toothache, muscle pain, back pain, period pain, and pain after tooth extraction.')],
  reviewed: false,
  original: [
    { title: '효능효과', text: '주효능·효과\n감기로 인한 발열 및 동통(통증), 두통, 신경통, 근육통, 월경통, 염좌통(삔 통증)' },
    { title: '용법용량', text: '만 12세 이상 소아 및 성인:\n1회 1~2정씩 1일 3-4회 (4-6시간 마다) 필요시 복용한다.\n1일 최대 4그램 (8정)을 초과하여 복용하지 않는다.' },
    {
      title: '사용상의주의사항',
      text: '1. 경고\n매일 세잔 이상 정기적으로 술을 마시는 사람이 이 약이나 다른 해열 진통제를 복용해야 할 경우 반드시 의사 또는 약사와 상의해야 한다.',
    },
    { title: '저장방법', text: '기밀용기, 실온보관(1~30℃)' },
  ],
};

const SUPPLEMENT: ProductCard = {
  itemSeq: '200400012',
  kind: 'supplement',
  nameEn: 'Korea Red Ginseng Extract Everytime',
  nameKo: '정관장 홍삼정 에브리타임',
  company: 'Korea Ginseng Corp',
  ingredients: 'Red ginseng concentrate (ginsenosides Rg1, Rb1 and Rg3 combined 8 mg per stick)',
  summary: 'May help with fatigue, immunity and blood flow.',
  directions: [g('directions', '', 'Take 1 stick (10 mL) once a day.')],
  warnings: [
    g('warning', 'Caution', 'If you have a disease or take medicine, talk to a doctor before taking it.', 'Check the ingredients if you have allergies.'),
    g('storage', 'Storage', 'Store away from direct sunlight, at room temperature.'),
  ],
  uses: [g('uses', '', 'Helps relieve fatigue, supports the immune system, and helps blood flow by blocking platelet clumping.')],
  reviewed: true,
  original: [
    { title: '주된 기능성', text: '면역력 증진, 피로개선, 혈소판 응집억제를 통한 혈액흐름에 도움을 줄 수 있음' },
    { title: '섭취방법', text: '1일 1회, 1회 1포(10mL)를 섭취하십시오.' },
    { title: '섭취시 주의사항', text: '질환이 있거나 의약품 복용 시 전문가와 상담하십시오.\n알레르기 체질 등은 개인에 따라 과민반응을 나타낼 수 있으므로 원료를 확인한 후 섭취하십시오.' },
  ],
};

const LONG_TEXT =
  'If you are pregnant, think you may be pregnant, or are breastfeeding, talk to a doctor before using this medicine, because its safety in these cases has not been established.';

const LONG: ProductCard = {
  ...TYLENOL,
  nameEn: 'Tylenol 8 Hour Extended Release Tablet 650mg (Acetaminophen)',
  nameKo: '타이레놀8시간이알서방정650밀리그램(아세트아미노펜)',
  warnings: [
    g('doNot', 'Do not use if', 'You have had an allergic reaction to this medicine.', 'You have severe liver disease.', 'You are taking other medicines that contain acetaminophen.'),
    g('notWith', 'Do not take with', 'Other fever or pain medicines, cold medicines, or sedatives.', 'Alcohol.'),
    g('askBefore', 'Ask a doctor or pharmacist before use if', 'You drink 3 or more alcoholic drinks every day.', LONG_TEXT, 'You have kidney disease, heart disease, or stomach ulcers.'),
    g('stop', 'Stop using and ask a doctor if', 'Rash, itching or swelling appears.', 'Pain gets worse or lasts more than 10 days.', 'Fever gets worse or lasts more than 3 days.'),
    g('warning', 'Warning', 'Taking more than the maximum daily dose can cause serious liver damage.'),
    g('other', 'Other', 'Swallow the tablet whole. Do not crush, chew or split it.'),
    g('storage', 'Storage', 'Store at room temperature in a tightly closed container.'),
  ],
  original: [
    ...TYLENOL.original.slice(0, 2),
    { title: '사용상의주의사항', text: Array.from({ length: 12 }, (_, i) => `${i + 1}. ${TYLENOL.original[2].text}`).join('\n') },
    TYLENOL.original[3],
  ],
};

const NO_WARN: ProductCard = { ...MADECASSOL_POWDER, warnings: [MADECASSOL_POWDER.warnings[3]] };

const BY_ID: Record<string, ProductCard> = {
  [MADECASSOL_POWDER.itemSeq]: MADECASSOL_POWDER,
  [FUCIDIN.itemSeq]: FUCIDIN,
  [TYLENOL.itemSeq]: TYLENOL,
  [SUPPLEMENT.itemSeq]: SUPPLEMENT,
};

/** Other mock products reuse the Madecassol Powder content under their own names. Unknown IDs → null (= checking). */
export function lookupMockCard(itemSeq: string): ProductCard | null {
  const hit = BY_ID[itemSeq];
  if (hit) return hit;
  const p = findMockProduct(itemSeq);
  if (!p) return null;
  return { ...MADECASSOL_POWDER, itemSeq, kind: p.kind, nameEn: p.nameEn, nameKo: p.nameKo, company: p.company };
}

export const CARD_MOCK_FIXED: Partial<Record<CardMockCase, ProductCard>> = {
  'card-reviewed': { ...MADECASSOL_POWDER, reviewed: true },
  'card-supplement': SUPPLEMENT,
  'card-long': LONG,
  'card-nowarn': NO_WARN,
};

export const CARD_MOCK_ERROR: Partial<Record<CardMockCase, CardErrorKind>> = {
  'card-offline': 'offline',
  'card-server': 'server',
};

export const CARD_MOCK_MS = 300;
export const CARD_MOCK_SLOW_MS = 8000;
