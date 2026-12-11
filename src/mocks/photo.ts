/* Mock photo search and camera permission (계획_카메라 목업 데이터). Imported only by src/data (rule R02). */
import type { CameraAccess, PhotoErrorKind, PhotoSearchResponse } from '@/data/types';
import { lookupMock } from './search';

export type PhotoMockCase =
  | 'photo-many'
  | 'photo-one'
  | 'photo-none'
  | 'photo-unreadable'
  | 'photo-offline'
  | 'photo-timeout'
  | 'photo-server'
  | 'photo-slow'
  | 'photo-denied'
  | 'photo-undetermined';

export const PHOTO_MOCK_CASES: PhotoMockCase[] = [
  'photo-many',
  'photo-one',
  'photo-none',
  'photo-unreadable',
  'photo-offline',
  'photo-timeout',
  'photo-server',
  'photo-slow',
  'photo-denied',
  'photo-undetermined',
];

const found = (extracted: string, query = extracted): PhotoSearchResponse => ({
  status: 'ok',
  extracted,
  query,
  via: 'korean',
  items: lookupMock(query),
});

/** Answer per case; cases not listed here answer like photo-many. */
export const PHOTO_MOCK_ANSWER: Partial<Record<PhotoMockCase, PhotoSearchResponse>> = {
  'photo-many': found('마데카솔'),
  'photo-slow': found('타이레놀'),
  'photo-one': found('후시딘'),
  'photo-none': { status: 'ok', extracted: '설화수 자음생크림', query: '설화수 자음생크림', via: 'korean', items: [] },
  'photo-unreadable': { status: 'unreadable' },
};

export const PHOTO_MOCK_ERROR: Partial<Record<PhotoMockCase, PhotoErrorKind>> = {
  'photo-offline': 'offline',
  'photo-timeout': 'timeout',
  'photo-server': 'server',
};

export const PHOTO_MOCK_ACCESS: Partial<Record<PhotoMockCase, CameraAccess>> = {
  'photo-denied': 'denied',
  'photo-undetermined': 'undetermined',
};

/** Normal answer time (shows "Reading the package…"), and the slow case (Long Wait after 5 s). */
export const PHOTO_MOCK_MS = 1500;
export const PHOTO_MOCK_SLOW_MS = 6500;
