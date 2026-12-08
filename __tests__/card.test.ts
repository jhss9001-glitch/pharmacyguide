/* Card data layer tests (계획_카드화면 C6, C8, C11, C13, rule R08) against a mocked fetch. */
import { CARD_TIMEOUT_MS, CardError, getCard, parseCardResponse } from '@/data/card';

const BASE = 'http://test.local';
const fetchMock = jest.fn();
const json = (status: number, body: unknown) => ({ ok: status >= 200 && status < 300, status, json: async () => body }) as unknown as Response;

/** Shape of the server's GET /api/card answer (tourist-pharmacy lib/card-response.ts). */
const SERVER_CARD = {
  status: 'ok',
  itemSeq: '199300112',
  kind: 'otc',
  nameKo: '마데카솔분말',
  nameEn: 'Madecassol Powder',
  company: 'Dongkook Pharmaceutical Co.,Ltd.',
  ingredients: 'Titrated extract of Centella asiatica',
  summary: 'For wounds, burns and skin ulcers.',
  uses: [{ kind: 'uses', titleEn: '', items: [{ en: 'Wounds, burns, skin ulcers' }] }],
  directions: [{ kind: 'directions', titleEn: '', items: [{ en: 'Sprinkle on the affected area 1 to 2 times a day.' }] }],
  warnings: [
    { kind: 'doNot', titleEn: 'Do not use', items: [{ en: 'People allergic to this medicine' }] },
    { kind: 'plain', titleEn: 'Do not use this product in the eyes.', items: [] },
    { kind: 'storage', titleEn: 'Storage', items: [{ en: 'Store at room temperature.' }] },
  ],
  reviewed: false,
  original: [
    { title: '효능효과', text: '외상, 화상, 피부궤양' },
    { title: '용법용량', text: '1일 1~2회 환부에 적당량을 산포한다.' },
  ],
};

const kindOf = async (p: Promise<unknown>) => {
  try {
    return await p;
  } catch (e) {
    return e instanceof CardError ? e.kind : (e as Error).name;
  }
};

beforeEach(() => {
  process.env.EXPO_PUBLIC_API_BASE = BASE;
  fetchMock.mockReset();
  globalThis.fetch = fetchMock;
});

it('calls GET /api/card with the ID and maps the card', async () => {
  fetchMock.mockResolvedValue(json(200, SERVER_CARD));
  const r = await getCard('199300112');
  expect(fetchMock.mock.calls[0][0]).toBe(`${BASE}/api/card?itemSeq=199300112`);
  expect(r.status).toBe('ok');
  if (r.status !== 'ok') return;
  expect(r.card.summary).toBe('For wounds, burns and skin ulcers.');
  expect(r.card.reviewed).toBe(false);
  expect(r.card.original).toEqual(SERVER_CARD.original);
  expect(r.card.directions[0].items).toEqual([{ en: 'Sprinkle on the affected area 1 to 2 times a day.' }]);
});

it('a heading-only warning becomes an item, so no warning is left out (S-5-2)', () => {
  const r = parseCardResponse(SERVER_CARD, '199300112');
  if (r.status !== 'ok') throw new Error('expected ok');
  expect(r.card.warnings[1]).toEqual({ kind: 'plain', titleEn: '', items: [{ en: 'Do not use this product in the eyes.' }] });
  expect(r.card.warnings).toHaveLength(3);
});

it('held card → checking (S-0-3)', async () => {
  fetchMock.mockResolvedValue(json(200, { status: 'held', itemSeq: '199300112' }));
  expect(await getCard('199300112')).toEqual({ status: 'checking' });
});

it.each([404, 400, 429, 503])('HTTP %i → checking (no such product / quota or translation failure while making the card, 계획 C8)', async (status) => {
  fetchMock.mockResolvedValue(json(status, { error: 'x' }));
  expect(await getCard('1')).toEqual({ status: 'checking' });
});

it('HTTP 502 → server error', async () => {
  fetchMock.mockResolvedValue(json(502, { error: 'MFDS down' }));
  expect(await kindOf(getCard('1'))).toBe('server');
});

it('network failure → offline', async () => {
  fetchMock.mockRejectedValue(new TypeError('Network request failed'));
  expect(await kindOf(getCard('1'))).toBe('offline');
});

it('odd shapes → server error; missing directions or name → checking', () => {
  expect(() => parseCardResponse(null, '1')).toThrow(CardError);
  expect(() => parseCardResponse({ status: 'weird' }, '1')).toThrow(CardError);
  expect(parseCardResponse({ ...SERVER_CARD, directions: [] }, '1')).toEqual({ status: 'checking' });
  expect(parseCardResponse({ ...SERVER_CARD, nameEn: '', nameKo: '' }, '1')).toEqual({ status: 'checking' });
});

it('missing English name → Korean name; unknown kinds → defaults; empty original sections dropped', () => {
  const r = parseCardResponse(
    { ...SERVER_CARD, nameEn: '', kind: 'x', summary: '', original: [{ title: '효능효과', text: '' }, null], warnings: [{ kind: '??', titleEn: '', items: [{ en: 'A' }] }] },
    '1',
  );
  if (r.status !== 'ok') throw new Error('expected ok');
  expect(r.card.nameEn).toBe('마데카솔분말');
  expect(r.card.kind).toBe('otc');
  expect(r.card.summary).toBeNull();
  expect(r.card.original).toEqual([]);
  expect(r.card.warnings[0].kind).toBe('other');
});

it('no server address → server error without calling fetch', async () => {
  delete process.env.EXPO_PUBLIC_API_BASE;
  expect(await kindOf(getCard('1'))).toBe('server');
  expect(fetchMock).not.toHaveBeenCalled();
});

it(`gives up after ${CARD_TIMEOUT_MS / 1000} s → timeout (계획 C11)`, async () => {
  jest.useFakeTimers();
  fetchMock.mockImplementation(
    (_url: string, init: { signal: AbortSignal }) =>
      new Promise((_resolve, reject) => init.signal.addEventListener('abort', () => reject(new Error('aborted')))),
  );
  const p = kindOf(getCard('1'));
  jest.advanceTimersByTime(CARD_TIMEOUT_MS);
  expect(await p).toBe('timeout');
  jest.useRealTimers();
});

it('screen leaving aborts the request → AbortError', async () => {
  fetchMock.mockImplementation(
    (_url: string, init: { signal: AbortSignal }) =>
      new Promise((_resolve, reject) => init.signal.addEventListener('abort', () => reject(new Error('aborted')))),
  );
  const ctrl = new AbortController();
  const p = kindOf(getCard('1', ctrl.signal));
  ctrl.abort();
  expect(await p).toBe('AbortError');
});
