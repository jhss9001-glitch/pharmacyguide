/* Search data layer tests (계획_결과화면 AC7, AC10, rule R08) against a mocked fetch. */
import { requestFormUrl } from '@/data/request';
import { parseSearchResponse, SEARCH_TIMEOUT_MS, SearchError, searchProducts } from '@/data/search';

const BASE = 'http://test.local';
const fetchMock = jest.fn();
const json = (status: number, body: unknown) => ({ ok: status >= 200 && status < 300, status, json: async () => body }) as unknown as Response;

const MADECASSOL = {
  itemSeq: '199300112',
  nameKo: '마데카솔분말(센텔라정량추출물)',
  nameEn: 'Madecassol Powder (Titrated Extract of Centella)',
  company: 'Dongkook Pharmaceutical Co.,Ltd.',
  kind: 'otc',
  form: 'Powder',
  status: 'ready',
};

const kindOf = async (p: Promise<unknown>) => {
  try {
    await p;
  } catch (e) {
    return e instanceof SearchError ? e.kind : (e as Error).name;
  }
  return 'resolved';
};

beforeEach(() => {
  process.env.EXPO_PUBLIC_API_BASE = BASE;
  fetchMock.mockReset();
  globalThis.fetch = fetchMock;
});

it('calls GET /api/search with the encoded query and maps the items', async () => {
  fetchMock.mockResolvedValue(json(200, { query: '마데카솔', via: 'korean', items: [MADECASSOL] }));
  const r = await searchProducts(' 마데카솔 ');
  expect(fetchMock.mock.calls[0][0]).toBe(`${BASE}/api/search?q=${encodeURIComponent('마데카솔')}`);
  expect(r).toEqual({ query: '마데카솔', via: 'korean', items: [MADECASSOL] });
});

it('a query shorter than 2 letters returns nothing without calling the server', async () => {
  expect((await searchProducts(' a ')).items).toEqual([]);
  expect(fetchMock).not.toHaveBeenCalled();
});

it('parseSearchResponse: missing English name → Korean name, drops broken items and duplicates, defaults', () => {
  const r = parseSearchResponse(
    {
      via: 'weird',
      items: [
        { itemSeq: '1', nameKo: '어린이타이레놀산160밀리그램', nameEn: '', company: 'Kenvue' },
        { itemSeq: '', nameKo: '이름만' },
        { nameEn: 'No ID' },
        null,
        { itemSeq: '1', nameKo: '중복', nameEn: 'Duplicate' },
        { itemSeq: '2', nameKo: '후시딘', nameEn: 'Fucidin', kind: 'supplement', status: 'checking', form: '' },
      ],
    },
    'q',
  );
  expect(r.via).toBe('none');
  expect(r.items).toEqual([
    { itemSeq: '1', nameEn: '어린이타이레놀산160밀리그램', nameKo: '어린이타이레놀산160밀리그램', kind: 'otc', company: 'Kenvue', status: 'ready' },
    { itemSeq: '2', nameEn: 'Fucidin', nameKo: '후시딘', kind: 'supplement', company: '', status: 'checking' },
  ]);
});

it('parseSearchResponse: no items array → server error', () => {
  expect(() => parseSearchResponse({ error: 'x' }, 'q')).toThrow(SearchError);
  expect(() => parseSearchResponse('<html>', 'q')).toThrow(SearchError);
});

it.each([
  ['429 → quota', () => fetchMock.mockResolvedValue(json(429, { error: 'quota' })), 'quota'],
  ['502 → server', () => fetchMock.mockResolvedValue(json(502, { error: 'MFDS down' })), 'server'],
  ['network failure → offline', () => fetchMock.mockRejectedValue(new TypeError('Network request failed')), 'offline'],
  [
    'bad JSON → server',
    () => fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => Promise.reject(new SyntaxError('x')) }),
    'server',
  ],
])('R08 %s', async (_name, arrange, kind) => {
  arrange();
  expect(await kindOf(searchProducts('madecasol'))).toBe(kind);
});

it('R08 no answer within 15 s → timeout', async () => {
  jest.useFakeTimers();
  fetchMock.mockImplementation(
    (_url: string, init: RequestInit) =>
      new Promise((_resolve, reject) => init.signal?.addEventListener('abort', () => reject(new Error('aborted')))),
  );
  const p = kindOf(searchProducts('madecasol'));
  await jest.advanceTimersByTimeAsync(SEARCH_TIMEOUT_MS + 10);
  expect(await p).toBe('timeout');
  jest.useRealTimers();
});

it('leaving the screen (abort) is not reported as an error kind', async () => {
  fetchMock.mockImplementation(
    (_url: string, init: RequestInit) =>
      new Promise((_resolve, reject) => init.signal?.addEventListener('abort', () => reject(new Error('aborted')))),
  );
  const ctrl = new AbortController();
  const p = kindOf(searchProducts('madecasol', ctrl.signal));
  ctrl.abort();
  expect(await p).toBe('AbortError');
});

it('no server address configured → server error (no fetch)', async () => {
  delete process.env.EXPO_PUBLIC_API_BASE;
  expect(await kindOf(searchProducts('madecasol'))).toBe('server');
  expect(fetchMock).not.toHaveBeenCalled();
});

it('AC7 requestFormUrl: no form yet → null; with a form → search term filled in and encoded', () => {
  expect(requestFormUrl('madeca')).toBeNull();
  expect(requestFormUrl(' centella cream ', 'https://forms.example/viewform?entry.1={q}')).toBe(
    'https://forms.example/viewform?entry.1=centella%20cream',
  );
});
