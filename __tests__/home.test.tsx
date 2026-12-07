/* Home screen tests (계획 AC1–AC5, AC7, AC9–AC12, AC14) with the real data layer on mocked AsyncStorage. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { Text } from 'react-native';
import HomeScreen from '@/app/index';
import { STORAGE_KEY, resetRecentCacheForTests } from '@/data/recent';
import type { RecentItem } from '@/data/types';

const routes = {
  index: HomeScreen,
  results: () => <Text>Results screen</Text>,
  'card/[itemSeq]': () => <Text>Card screen</Text>,
  camera: () => <Text>Camera screen</Text>,
  privacy: () => <Text>Privacy screen</Text>,
};

const saved: RecentItem[] = [
  { itemSeq: '197900309', nameEn: 'Madecassol Ointment', nameKo: '마데카솔연고', kind: 'otc', viewedAt: '2026-12-07T10:00:00.000Z' },
  { itemSeq: '199700731', nameEn: 'Fucidin Cream', nameKo: '후시딘크림', kind: 'otc', viewedAt: '2026-12-07T09:00:00.000Z' },
  { itemSeq: '200400012', nameEn: 'Korea Red Ginseng Everytime', nameKo: '정관장 홍삼정 에브리타임', kind: 'supplement', viewedAt: '2026-12-06T09:00:00.000Z' },
];

const renderHome = async (stored?: string) => {
  if (stored !== undefined) await AsyncStorage.setItem(STORAGE_KEY, stored);
  await renderRouter(routes, { initialUrl: '/' });
  await screen.findByText('Korean Pharmacy Guide');
};

beforeEach(async () => {
  await AsyncStorage.clear();
  resetRecentCacheForTests();
});

it('AC1: Home opens with no sign-in and an editable search field', async () => {
  await renderHome();
  expect(screen).toHavePathname('/');
  expect(screen.getByLabelText('Search products').props.editable).not.toBe(false);
  expect(screen.getByLabelText('Search products').props.returnKeyType).toBe('search');
});

it.each(['madecasol', '마데카솔'])('AC2: submitting "%s" opens results with the query', async (q) => {
  await renderHome();
  await fireEvent.changeText(screen.getByLabelText('Search products'), q);
  await fireEvent(screen.getByLabelText('Search products'), 'submitEditing');
  await screen.findByText('Results screen');
  expect(screen).toHavePathname('/results');
  expect(screen).toHaveSearchParams({ q });
});

it('AC3: fewer than 2 letters shows an error and stays on Home', async () => {
  await renderHome();
  await fireEvent.changeText(screen.getByLabelText('Search products'), ' a ');
  await fireEvent(screen.getByLabelText('Search products'), 'submitEditing');
  expect(screen.getByText('Type at least 2 letters.')).toBeTruthy();
  expect(screen).toHavePathname('/');
});

it('AC4: recent list shows newest first with English, Korean name and kind', async () => {
  await renderHome(JSON.stringify([saved[2], saved[0], saved[1]]));
  await screen.findByText('Recently viewed');
  const rows = screen.getAllByRole('button').filter((b) => /, (Medicine|Supplement)$/.test(b.props.accessibilityLabel ?? ''));
  expect(rows.map((r) => r.props.accessibilityLabel)).toEqual([
    'Madecassol Ointment, 마데카솔연고, Medicine',
    'Fucidin Cream, 후시딘크림, Medicine',
    'Korea Red Ginseng Everytime, 정관장 홍삼정 에브리타임, Supplement',
  ]);
  expect(screen.getByLabelText('3 cards')).toBeTruthy();
});

it('AC5: tapping a recent item opens that card', async () => {
  await renderHome(JSON.stringify(saved));
  await fireEvent.press(await screen.findByLabelText('Fucidin Cream, 후시딘크림, Medicine'));
  await screen.findByText('Card screen');
  expect(screen).toHavePathname('/card/199700731');
});

it('AC7: long press removes the item, Undo brings it back, storage follows', async () => {
  await renderHome(JSON.stringify(saved));
  await fireEvent(await screen.findByLabelText('Fucidin Cream, 후시딘크림, Medicine'), 'longPress');
  await screen.findByText('Removed from recent');
  expect(screen.queryByLabelText('Fucidin Cream, 후시딘크림, Medicine')).toBeNull();
  expect(JSON.parse((await AsyncStorage.getItem(STORAGE_KEY))!)).toHaveLength(2);

  await fireEvent.press(screen.getByText('Undo'));
  await screen.findByLabelText('Fucidin Cream, 후시딘크림, Medicine');
  expect(JSON.parse((await AsyncStorage.getItem(STORAGE_KEY))!)).toHaveLength(3);
});

it('AC7: the TalkBack "Remove" action removes the item', async () => {
  await renderHome(JSON.stringify(saved));
  const row = await screen.findByLabelText('Madecassol Ointment, 마데카솔연고, Medicine');
  expect(row.props.accessibilityActions).toEqual([{ name: 'remove', label: 'Remove' }]);
  await fireEvent(row, 'accessibilityAction', { nativeEvent: { actionName: 'remove' } });
  await screen.findByText('Removed from recent');
  expect(screen.queryByLabelText('Madecassol Ointment, 마데카솔연고, Medicine')).toBeNull();
});

it('AC9: with no recent cards, no list is shown and the example chips search', async () => {
  await renderHome();
  expect(screen.queryByText('Recently viewed')).toBeNull();
  for (const q of ['Madecassol', 'Fucidin', 'Tylenol', 'Bearse', 'Pancold']) expect(screen.getByLabelText(`Search ${q}`)).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Search Madecassol'));
  await screen.findByText('Results screen');
  expect(screen).toHaveSearchParams({ q: 'Madecassol' });
});

it('AC10: the round camera button opens the camera', async () => {
  await renderHome();
  await fireEvent.press(screen.getByLabelText('Search by photo'));
  await screen.findByText('Camera screen');
  expect(screen).toHavePathname('/camera');
});

it('AC11: the privacy policy link opens inside the app', async () => {
  await renderHome();
  await fireEvent.press(screen.getByRole('link', { name: 'Privacy policy' }));
  await screen.findByText('Privacy screen');
  expect(screen).toHavePathname('/privacy');
});

it('AC12: broken storage shows a notice and still shows the example chips', async () => {
  await renderHome('{broken');
  expect(await screen.findByText("Couldn't load your recent cards.")).toBeTruthy();
  expect(screen.getByLabelText('Search Tylenol')).toBeTruthy();
});

it('AC14: a read slower than 0.3 s shows the loading message', async () => {
  jest.useFakeTimers();
  let release: (v: string | null) => void = () => undefined;
  jest.spyOn(AsyncStorage, 'getItem').mockImplementationOnce(() => new Promise((r) => (release = r)));
  await renderRouter(routes, { initialUrl: '/' });
  expect(screen.queryByText('Loading your recent cards…')).toBeNull();
  await act(async () => jest.advanceTimersByTime(350));
  expect(screen.getByText('Loading your recent cards…')).toBeTruthy();
  await act(async () => release(JSON.stringify(saved)));
  expect(screen.getByText('Recently viewed')).toBeTruthy();
  jest.useRealTimers();
});
