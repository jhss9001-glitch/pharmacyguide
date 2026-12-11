/* Photo search data layer (계획_카메라 K1, K3, R08). */
import { parsePhotoResponse, PhotoError, searchByPhoto } from '@/data/photo';
import { searchProducts } from '@/data/search';

jest.mock('expo-image-manipulator', () => ({ SaveFormat: { JPEG: 'jpeg' }, ImageManipulator: { manipulate: jest.fn() } }));
jest.mock('expo-file-system', () => ({ File: class {} }));

const fetchMock = jest.fn();
beforeEach(() => {
  process.env.EXPO_PUBLIC_API_BASE = 'http://test.local';
  fetchMock.mockReset();
  globalThis.fetch = fetchMock;
});

const row = { itemSeq: '1', nameEn: 'A', nameKo: '가', kind: 'supplement', company: 'C', status: 'ready' };

it('unreadable answer', () => expect(parsePhotoResponse({ status: 'unreadable' })).toEqual({ status: 'unreadable' }));

it('found answer keeps the name read and the items', () => {
  const r = parsePhotoResponse({ status: 'ok', extracted: ' 홍삼정 ', via: 'korean', items: [row] });
  expect(r).toMatchObject({ status: 'ok', extracted: '홍삼정', query: '홍삼정', items: [{ itemSeq: '1', kind: 'supplement' }] });
});

it.each([[null], [{ status: 'ok', items: [] }], [{ status: 'ok', extracted: 'x' }], [{ status: 'weird' }]])('malformed %j → server', (data) => {
  expect(() => parsePhotoResponse(data)).toThrow(PhotoError);
});

it('Results reuses the photo result for the same name instead of searching again', async () => {
  fetchMock.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ status: 'ok', extracted: '홍삼정', via: 'korean', items: [row, { ...row, itemSeq: '2' }] }) });
  await searchByPhoto({ base64: 'QUJD', uri: '' });
  const r = await searchProducts('홍삼정');
  expect(r.items.map((x) => x.itemSeq)).toEqual(['1', '2']);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

it('timeout and offline are told apart (R08)', async () => {
  fetchMock.mockRejectedValueOnce(new TypeError('Network request failed'));
  await expect(searchByPhoto({ base64: 'x', uri: '' })).rejects.toMatchObject({ kind: 'offline' });
  fetchMock.mockResolvedValueOnce({ ok: false, status: 503, json: async () => ({}) });
  await expect(searchByPhoto({ base64: 'x', uri: '' })).rejects.toMatchObject({ kind: 'server' });
});
