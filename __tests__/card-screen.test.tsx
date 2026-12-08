/* Card screen tests (계획_카드화면 AC1–AC12) with the real data layer on a mocked fetch. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, renderRouter, screen, within } from 'expo-router/testing-library';
import { Text } from 'react-native';
import CardScreen from '@/app/card/[itemSeq]';
import { resetRecentCacheForTests } from '@/data/recent';
import { PERSONAL_NOTE } from '@/data/types';

const routes = {
  index: () => <Text>Home screen</Text>,
  'card/[itemSeq]': CardScreen,
};

/** Server answer (tourist-pharmacy lib/card-response.ts shape). */
const CARD = {
  status: 'ok',
  itemSeq: '199300112',
  kind: 'otc',
  nameKo: '마데카솔분말',
  nameEn: 'Madecassol Powder',
  company: 'Dongkook',
  ingredients: 'Centella Titrated Extract',
  summary: 'For wounds and skin ulcers.',
  uses: [{ kind: 'uses', titleEn: '', items: [{ en: 'Wounds and skin ulcers' }] }],
  directions: [{ kind: 'directions', titleEn: '', items: [{ en: 'Apply 1 to 2 times a day.' }] }],
  warnings: [
    { kind: 'doNot', titleEn: 'Do not use', items: [{ en: 'Allergic to this medicine' }, { en: 'Secondary infected wounds' }] },
    { kind: 'plain', titleEn: 'Do not use this product in the eyes.', items: [] },
    { kind: 'askBefore', titleEn: 'Ask a doctor or pharmacist before use', items: [{ en: 'Deep wounds' }] },
    { kind: 'stop', titleEn: 'Stop use and ask a doctor or pharmacist', items: [{ en: 'Rash appears' }] },
    { kind: 'storage', titleEn: 'Storage', items: [{ en: 'Room temperature' }] },
  ],
  reviewed: false,
  original: [
    { title: '효능효과', text: '외상, 피부궤양' },
    { title: '사용상의주의사항', text: '1. 이 약을 사용하지 말 것\n2) 2차 감염된 상처' },
  ],
};

const fetchMock = jest.fn();
const reply = (body: unknown, status = 200) => fetchMock.mockResolvedValue({ ok: status === 200, status, json: async () => body });

/** Opens the card the way the results list does (name and kind passed along for the loading state). */
const openCard = async () => {
  await renderRouter(routes, { initialUrl: `/card/199300112?nameEn=${encodeURIComponent('Madecassol Powder')}&nameKo=${encodeURIComponent('마데카솔분말')}&kind=otc` });
};
const headers = () => screen.getAllByRole('header').map((h) => String(h.props.children));
const recent = async () => JSON.parse((await AsyncStorage.getItem('recent:v1')) ?? '[]') as { itemSeq: string; nameEn: string }[];

beforeEach(async () => {
  process.env.EXPO_PUBLIC_API_BASE = 'http://test.local';
  fetchMock.mockReset();
  globalThis.fetch = fetchMock;
  await AsyncStorage.clear();
  resetRecentCacheForTests();
});

it('AC1 + AC2: order name → what it is for → how to take → ingredients → uses, from GET /api/card', async () => {
  reply(CARD);
  await openCard();
  await screen.findByText('How to take');
  expect(fetchMock.mock.calls[0][0]).toBe('http://test.local/api/card?itemSeq=199300112');
  expect(headers()).toEqual(['Madecassol Powder', "What it's for", 'How to take', 'Ingredients', 'Uses']);
  expect(screen.getByText('For wounds and skin ulcers.')).toBeTruthy();
  expect(screen.getByText('Apply 1 to 2 times a day.')).toBeTruthy();
});

it('AC3: every warning item is shown, including a heading-only warning; red titles for do-not and stop', async () => {
  reply(CARD);
  await openCard();
  await screen.findByText('How to take');
  for (const en of ['Allergic to this medicine', 'Secondary infected wounds', 'Do not use this product in the eyes.', 'Deep wounds', 'Rash appears'])
    expect(screen.getByText(en)).toBeTruthy();
  expect(screen.getByText('Warning: Do not use')).toBeTruthy();
  expect(screen.getByText('Warning: Stop use and ask a doctor or pharmacist')).toBeTruthy();
  expect(screen.getByText('Caution: Ask a doctor or pharmacist before use')).toBeTruthy();
  expect(screen.getByText('Storage: Room temperature')).toBeTruthy();
});

it('AC4: the personal note is always there', async () => {
  reply(CARD);
  await openCard();
  await screen.findByText('How to take');
  expect(screen.getAllByText(PERSONAL_NOTE)).toHaveLength(1);
});

it('AC4: the personal note is there on a card without warnings too', async () => {
  reply({ ...CARD, warnings: [] });
  await openCard();
  await screen.findByText('How to take');
  expect(screen.getAllByText(PERSONAL_NOTE)).toHaveLength(1);
});

it('AC5: medicine → "approved" source line', async () => {
  reply(CARD);
  await openCard();
  expect(await screen.findByText('Translated from the MFDS-approved label')).toBeTruthy();
});

it('AC5: supplement → "registered" source line', async () => {
  reply({ ...CARD, kind: 'supplement' });
  await openCard();
  expect(await screen.findByText('Translated from the MFDS-registered label')).toBeTruthy();
});

it('AC6: "View Korean original" opens the sheet with the Korean text; Close hides it', async () => {
  reply(CARD);
  await openCard();
  await fireEvent.press(await screen.findByRole('button', { name: 'View Korean original' }));
  expect(await screen.findByText('Korean original')).toBeTruthy();
  expect(screen.getByText('MFDS-approved label, Korean')).toBeTruthy();
  expect(screen.getByText('사용상의주의사항')).toBeTruthy();
  expect(screen.getByText('1. 이 약을 사용하지 말 것\n2) 2차 감염된 상처')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Close' }));
  expect(screen.queryByText('Korean original')).toBeNull();
});

it('AC7: "Auto-translated" before review; no pharmacist name', async () => {
  reply(CARD);
  await openCard();
  expect(await screen.findByText('Auto-translated')).toBeTruthy();
  expect(screen.queryByText(/pharmacist reviewed|reviewed by/i)).toBeNull();
});

it('AC7: no "Auto-translated" after review', async () => {
  reply({ ...CARD, reviewed: true });
  await openCard();
  await screen.findByText('How to take');
  expect(screen.queryByText('Auto-translated')).toBeNull();
});

it.each([
  ['held card', () => reply({ status: 'held', itemSeq: '199300112' })],
  ['no such product (404)', () => reply({ error: 'Product not found.' }, 404)],
  ['translation failed while making it (503)', () => reply({ error: 'busy' }, 503)],
])('AC8: %s → "We\'re checking this product", Search again goes home, not added to recent', async (_name, setup) => {
  setup();
  await openCard();
  expect(await screen.findByText("We're checking this product")).toBeTruthy();
  expect(await recent()).toEqual([]);
  await fireEvent.press(screen.getByRole('button', { name: 'Search again' }));
  expect(await screen.findByText('Home screen')).toBeTruthy();
});

it('AC9: a shown card goes to the top of Recently viewed with the server name', async () => {
  await AsyncStorage.setItem('recent:v1', JSON.stringify([{ itemSeq: '1', nameEn: 'Other', nameKo: '다른', kind: 'otc', viewedAt: '2026-12-01T00:00:00.000Z' }]));
  reply({ ...CARD, nameEn: 'Madecassol Powder (Titrated Extract of Centella)' });
  await openCard();
  await screen.findByText('How to take');
  await act(async () => undefined);
  const list = await recent();
  expect(list[0]).toMatchObject({ itemSeq: '199300112', nameEn: 'Madecassol Powder (Titrated Extract of Centella)' });
  expect(list).toHaveLength(2);
});

it('AC10: server error → "We couldn\'t load this card", Try again loads the card', async () => {
  reply({ error: 'MFDS down' }, 502);
  await openCard();
  expect(await screen.findByText("We couldn't load this card")).toBeTruthy();
  expect(await recent()).toEqual([]);
  reply(CARD);
  await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('How to take')).toBeTruthy();
});

it('AC10: no network → "No internet connection"', async () => {
  fetchMock.mockRejectedValue(new TypeError('Network request failed'));
  await openCard();
  expect(await screen.findByText('No internet connection')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy();
});

it('AC11: name first, loading after 0.3 s, long message after 5 s', async () => {
  jest.useFakeTimers();
  fetchMock.mockImplementation(() => new Promise(() => undefined));
  await openCard();
  expect(screen.getByText('Madecassol Powder')).toBeTruthy();
  expect(screen.queryByText('Loading the card…')).toBeNull();
  await act(async () => jest.advanceTimersByTime(300));
  expect(screen.getByText('Loading the card…')).toBeTruthy();
  await act(async () => jest.advanceTimersByTime(4700));
  expect(screen.getByText('Translating this label for the first time. This can take up to 30 seconds.')).toBeTruthy();
  jest.useRealTimers();
});

it('AC12: warning banner reads as one element; no Primary button on the card', async () => {
  reply(CARD);
  await openCard();
  await screen.findByText('How to take');
  const title = screen.getByText('Warning: Do not use');
  let node = title.parent;
  while (node && node.props.accessible !== true) node = node.parent;
  expect(node).toBeTruthy();
  expect(within(node!).getByText('Allergic to this medicine')).toBeTruthy();
  expect(screen.getAllByRole('button').map((b) => b.props.accessibilityLabel ?? '')).not.toContain('Search again');
});
