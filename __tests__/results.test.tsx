/* Results screen tests (계획_결과화면 AC1–AC11) with the real data layer on a mocked fetch. */
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { router } from 'expo-router';
import { Text } from 'react-native';
import ResultsScreen from '@/app/results';

const routes = {
  index: () => <Text>Home screen</Text>,
  results: ResultsScreen,
  'card/[itemSeq]': () => <Text>Card screen</Text>,
  request: () => <Text>Request screen</Text>,
};

const item = (itemSeq: string, nameEn: string, nameKo: string, extra: Record<string, unknown> = {}) => ({
  itemSeq,
  nameEn,
  nameKo,
  company: 'Dongkook Pharm',
  kind: 'otc',
  form: 'Ointment',
  status: 'ready',
  ...extra,
});
const MADECASSOL = [
  item('197900309', 'Madecassol Ointment', '마데카솔연고'),
  item('198500456', 'Madecassol Powder', '마데카솔분말', { form: 'Powder' }),
  item('199400221', 'Complex Madecassol Ointment', '복합마데카솔연고'),
];

const fetchMock = jest.fn();
const answer = (items: unknown[], status = 200) =>
  fetchMock.mockResolvedValue({ ok: status === 200, status, json: async () => ({ query: 'q', via: 'alias', items }) });

/** Opens Home, then Results on top of it (as the app does), and waits for the search to settle. */
const openResults = async (q: string) => {
  await renderRouter(routes, { initialUrl: '/' });
  await act(async () => router.push({ pathname: '/results', params: { q } }));
};

beforeEach(() => {
  process.env.EXPO_PUBLIC_API_BASE = 'http://test.local';
  fetchMock.mockReset();
  globalThis.fetch = fetchMock;
});

it('AC1: "madecasol" lists Madecassol Ointment with its Korean name and a count line', async () => {
  answer(MADECASSOL);
  await openResults('madecasol');
  expect(await screen.findByRole('button', { name: /^Madecassol Ointment, 마데카솔연고, Medicine/ })).toBeTruthy();
  expect(screen.getByText('3 results for “madecasol”')).toBeTruthy();
  expect(screen.getByRole('header', { name: 'Results' })).toBeTruthy();
});

it('AC2: the Korean query "마데카솔" is sent as-is and shows the same product', async () => {
  answer(MADECASSOL);
  await openResults('마데카솔');
  expect(await screen.findByRole('button', { name: /^Madecassol Ointment, 마데카솔연고/ })).toBeTruthy();
  expect(fetchMock.mock.calls[0][0]).toBe(`http://test.local/api/search?q=${encodeURIComponent('마데카솔')}`);
});

it('AC3: each row shows English + Korean name, company · form, and kind', async () => {
  answer(MADECASSOL);
  await openResults('madecasol');
  await screen.findByText('Madecassol Powder');
  expect(screen.getByText('마데카솔분말')).toBeTruthy();
  expect(screen.getByText('Dongkook Pharm · Powder')).toBeTruthy();
  expect(screen.getAllByText('Medicine')).toHaveLength(3);
});

it('AC4: tapping a row opens that card', async () => {
  answer(MADECASSOL);
  await openResults('madecasol');
  await fireEvent.press(await screen.findByRole('button', { name: /^Madecassol Powder/ }));
  await screen.findByText('Card screen');
  expect(screen).toHavePathname('/card/198500456');
});

it('AC5: one result opens its card directly, and Back returns Home (계획 D2)', async () => {
  answer([item('199700731', 'Fucidin Cream', '후시딘크림', { form: 'Cream' })]);
  await openResults('fucidin');
  await screen.findByText('Card screen');
  expect(screen).toHavePathname('/card/199700731');
  await act(async () => router.back());
  expect(screen).toHavePathname('/');
});

it('AC6: no results shows the message, the query and "Request this product"', async () => {
  answer([]);
  await openResults('centella cream');
  const title = await screen.findByText("We don't have this product yet");
  expect(title.props.accessibilityLiveRegion).toBe('polite');
  expect(screen.getByText('No results for “centella cream”')).toBeTruthy();
  expect(screen.getByText('Cosmetics are coming soon.')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Request this product' })).toBeTruthy();
  expect(screen.queryByRole('header', { name: 'Results' })).toBeNull(); // Plain app bar
});

it('AC7: "Request this product" opens the request screen with the search term (no form yet, 계획 D3)', async () => {
  answer([]);
  await openResults('centella cream');
  await fireEvent.press(await screen.findByRole('button', { name: 'Request this product' }));
  await screen.findByText('Request screen');
  expect(screen).toHavePathname('/request');
  expect(screen).toHaveSearchParams({ q: 'centella cream' });
});

it('AC8: "Search again" goes back Home', async () => {
  answer([]);
  await openResults('centella cream');
  await fireEvent.press(await screen.findByRole('button', { name: 'Search again' }));
  await screen.findByText('Home screen');
  expect(screen).toHavePathname('/');
});

it('AC9: a held-back product shows "Checking" and still opens its card', async () => {
  answer([MADECASSOL[0], { ...MADECASSOL[2], status: 'checking' }]);
  await openResults('madecasol');
  const row = await screen.findByRole('button', { name: /^Complex Madecassol Ointment, 복합마데카솔연고, Medicine, Checking/ });
  expect(screen.getByText('Checking')).toBeTruthy();
  await fireEvent.press(row);
  await screen.findByText('Card screen');
  expect(screen).toHavePathname('/card/199400221');
});

it('AC10: offline → "No internet connection", and "Try again" searches again', async () => {
  fetchMock.mockRejectedValueOnce(new TypeError('Network request failed'));
  await openResults('madecasol');
  expect(await screen.findByText('No internet connection')).toBeTruthy();
  answer(MADECASSOL);
  await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('3 results for “madecasol”')).toBeTruthy();
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

it.each([502, 429])('AC10: server answer %i → "Search isn\'t working right now"', async (status) => {
  answer([], status);
  await openResults('madecasol');
  expect(await screen.findByText("Search isn't working right now")).toBeTruthy();
  expect(screen.getByText('Please try again in a moment.')).toBeTruthy();
});

it('AC11: "Searching…" after 0.3 s, "Almost there…" after 5 s', async () => {
  jest.useFakeTimers();
  let release: (v: unknown) => void = () => undefined;
  fetchMock.mockImplementation(() => new Promise((r) => (release = r)));
  await openResults('madecasol');
  expect(screen.queryByText('Searching…')).toBeNull();
  await act(async () => jest.advanceTimersByTime(350));
  expect(screen.getByText('Searching…')).toBeTruthy();
  await act(async () => jest.advanceTimersByTime(5000));
  expect(screen.getByText('Almost there. This can take up to 10 seconds.')).toBeTruthy();
  await act(async () => release({ ok: true, status: 200, json: async () => ({ via: 'alias', items: MADECASSOL }) }));
  expect(screen.getByText('3 results for “madecasol”')).toBeTruthy();
  jest.useRealTimers();
});

it('AC12: the list has no Primary button (DESIGN2 §9.15)', async () => {
  answer(MADECASSOL);
  await openResults('madecasol');
  await screen.findByText('3 results for “madecasol”');
  expect(screen.queryByRole('button', { name: /Request|Try again/ })).toBeNull();
});
