/* Data layer tests for "Recently viewed" (계획 AC6, AC8, AC12 / 규칙 R09). */
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  STORAGE_KEY,
  addRecent,
  getRecent,
  parseStored,
  removeRecent,
  resetRecentCacheForTests,
  restoreRecent,
} from '@/data/recent';
import { RECENT_MAX, type NewRecentItem } from '@/data/types';

const item = (n: number, kind: NewRecentItem['kind'] = 'otc'): NewRecentItem => ({
  itemSeq: `seq-${n}`,
  nameEn: `Product ${n}`,
  nameKo: `제품 ${n}`,
  kind,
});

const stored = async () => JSON.parse((await AsyncStorage.getItem(STORAGE_KEY)) ?? 'null');

beforeEach(async () => {
  await AsyncStorage.clear();
  resetRecentCacheForTests();
  jest.useRealTimers();
});

describe('getRecent', () => {
  it('first launch: empty list, not a failure', async () => {
    expect(await getRecent()).toEqual({ items: [], readFailed: false });
  });

  it('AC12: broken JSON → empty list with readFailed', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, '{broken');
    expect(await getRecent()).toEqual({ items: [], readFailed: true });
  });

  it('AC12: a non-array value → readFailed', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ itemSeq: 'x' }));
    expect((await getRecent()).readFailed).toBe(true);
  });

  it('AC12: storage read throws → readFailed, never throws', async () => {
    jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('disk'));
    expect(await getRecent()).toEqual({ items: [], readFailed: true });
  });

  it('R09: drops entries with the wrong shape, keeps good ones, newest first', async () => {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        { itemSeq: 'a', nameEn: 'A', nameKo: '가', kind: 'otc', viewedAt: '2026-12-01T00:00:00.000Z' },
        { itemSeq: 'b', nameEn: 'B', nameKo: '나', kind: 'cosmetic', viewedAt: '2026-12-02T00:00:00.000Z' },
        { itemSeq: 'c', nameEn: 'C', nameKo: '다', kind: 'supplement', viewedAt: 'not a date' },
        null,
        { itemSeq: 'd', nameEn: 'D', nameKo: '라', kind: 'supplement', viewedAt: '2026-12-03T00:00:00.000Z', extra: 'x' },
      ]),
    );
    const { items, readFailed } = await getRecent();
    expect(readFailed).toBe(false);
    expect(items.map((i) => i.itemSeq)).toEqual(['d', 'a']);
    expect(Object.keys(items[0]).sort()).toEqual(['itemSeq', 'kind', 'nameEn', 'nameKo', 'viewedAt']);
  });

  it('duplicates in storage keep only the newest', () => {
    const raw = JSON.stringify([
      { itemSeq: 'a', nameEn: 'old', nameKo: '가', kind: 'otc', viewedAt: '2026-12-01T00:00:00.000Z' },
      { itemSeq: 'a', nameEn: 'new', nameKo: '가', kind: 'otc', viewedAt: '2026-12-05T00:00:00.000Z' },
    ]);
    expect(parseStored(raw).items).toEqual([expect.objectContaining({ itemSeq: 'a', nameEn: 'new' })]);
  });
});

describe('addRecent', () => {
  it('AC6: newest first, re-opening moves to the top without duplicates', async () => {
    jest.useFakeTimers({ now: new Date('2026-12-07T00:00:00Z') });
    await addRecent(item(1));
    jest.setSystemTime(new Date('2026-12-07T00:01:00Z'));
    await addRecent(item(2));
    jest.setSystemTime(new Date('2026-12-07T00:02:00Z'));
    const list = await addRecent(item(1));
    expect(list.map((i) => i.itemSeq)).toEqual(['seq-1', 'seq-2']);
    expect((await stored()).map((i: { itemSeq: string }) => i.itemSeq)).toEqual(['seq-1', 'seq-2']);
  });

  it(`AC6: keeps at most ${RECENT_MAX}, dropping the oldest`, async () => {
    for (let n = 1; n <= RECENT_MAX + 2; n++) await addRecent(item(n));
    const list = (await getRecent()).items;
    expect(list).toHaveLength(RECENT_MAX);
    expect(list[0].itemSeq).toBe(`seq-${RECENT_MAX + 2}`);
    expect(list.some((i) => i.itemSeq === 'seq-1' || i.itemSeq === 'seq-2')).toBe(false);
  });

  it('AC8: stores only product ID, names, kind and viewed time', async () => {
    await addRecent({ ...item(1), secret: 'x' } as NewRecentItem);
    const [saved] = await stored();
    expect(Object.keys(saved).sort()).toEqual(['itemSeq', 'kind', 'nameEn', 'nameKo', 'viewedAt']);
  });

  it('survives a restart (new memory, same storage)', async () => {
    await addRecent(item(1, 'supplement'));
    resetRecentCacheForTests();
    expect((await getRecent()).items).toEqual([expect.objectContaining({ itemSeq: 'seq-1', kind: 'supplement' })]);
  });

  it('a failed save keeps the list for this session', async () => {
    jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('full'));
    const list = await addRecent(item(1));
    expect(list).toHaveLength(1);
    expect((await getRecent()).items).toHaveLength(1);
  });

  it('after broken storage, a new card replaces the unreadable value', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, '{broken');
    await addRecent(item(1));
    resetRecentCacheForTests();
    expect(await getRecent()).toEqual({ items: [expect.objectContaining({ itemSeq: 'seq-1' })], readFailed: false });
  });
});

describe('removeRecent / restoreRecent', () => {
  it('AC7: remove then undo puts the item back in its place', async () => {
    jest.useFakeTimers({ now: new Date('2026-12-07T00:00:00Z') });
    for (let n = 1; n <= 3; n++) {
      jest.setSystemTime(new Date(`2026-12-07T00:0${n}:00Z`));
      await addRecent(item(n));
    }
    const before = (await getRecent()).items;
    const middle = before[1];
    expect((await removeRecent(middle.itemSeq)).map((i) => i.itemSeq)).toEqual(['seq-3', 'seq-1']);
    expect(await stored()).toHaveLength(2);
    expect((await restoreRecent(middle)).map((i) => i.itemSeq)).toEqual(['seq-3', 'seq-2', 'seq-1']);
    expect(await stored()).toHaveLength(3);
  });
});
