/* Camera screen tests (계획_카메라 AC1–AC8, AC11) with the real data layer on a mocked fetch.
 * The native camera, picker, image resizer and file system are replaced by small fakes. */
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { router } from 'expo-router';
import { Linking, Text } from 'react-native';
import CameraScreen from '@/app/camera';

const mockPermission = { granted: true, status: 'granted', canAskAgain: true };
const mockRequestPermission = jest.fn();
jest.mock('expo-camera', () => ({
  useCameraPermissions: () => [mockPermission, mockRequestPermission],
  CameraView: (() => {
    const React = require('react');
    const { View } = require('react-native');
    return React.forwardRef(function FakeCamera(_props: object, ref: unknown) {
      React.useImperativeHandle(ref, () => ({ takePictureAsync: async () => ({ uri: 'file:///cache/shot.jpg' }) }));
      return React.createElement(View, { testID: "camera-preview" });
    });
  })(),
}));
const mockLaunch = jest.fn();
jest.mock('expo-image-picker', () => ({ launchImageLibraryAsync: (...a: unknown[]) => mockLaunch(...a) }));
const mockResize = jest.fn();
jest.mock('expo-image-manipulator', () => ({
  SaveFormat: { JPEG: 'jpeg' },
  ImageManipulator: {
    manipulate: () => ({
      resize: (...a: unknown[]) => mockResize(...a),
      renderAsync: async () => ({
        width: 4000,
        height: 3000,
        saveAsync: async () => ({ uri: 'file:///cache/small.jpg', base64: 'QUJD' }),
      }),
    }),
  },
}));
const mockDeleted: string[] = [];
jest.mock('expo-file-system', () => ({
  File: class {
    path: string;
    constructor(path: string) {
      this.path = path;
    }
    get exists() {
      return true;
    }
    delete() {
      mockDeleted.push(this.path);
    }
  },
}));

const routes = {
  index: () => <Text>Home screen</Text>,
  camera: CameraScreen,
  results: () => <Text>Results screen</Text>,
  'card/[itemSeq]': () => <Text>Card screen</Text>,
};

const item = (itemSeq: string, nameEn: string) => ({ itemSeq, nameEn, nameKo: '한', company: 'C', kind: 'otc', status: 'ready' });
const fetchMock = jest.fn();
const answer = (body: unknown, status = 200) => fetchMock.mockResolvedValue({ ok: status === 200, status, json: async () => body });

const openCamera = async () => {
  await renderRouter(routes, { initialUrl: '/' });
  await act(async () => router.push('/camera'));
};
const shoot = async () => {
  await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Take photo' })));
};

beforeEach(() => {
  process.env.EXPO_PUBLIC_API_BASE = 'http://test.local';
  Object.assign(mockPermission, { granted: true, status: 'granted' });
  mockRequestPermission.mockReset().mockResolvedValue({ granted: true });
  mockLaunch.mockReset();
  mockResize.mockReset();
  mockDeleted.length = 0;
  fetchMock.mockReset();
  globalThis.fetch = fetchMock;
});

it('AC1: camera screen has the guide, the privacy note, shutter, gallery and close', async () => {
  await openCamera();
  expect(screen.getByText('Fit the front of the box in the frame')).toBeTruthy();
  expect(screen.getByText('Only the package, please. No faces or prescriptions.')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Take photo' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Choose from gallery' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Close camera' })).toBeTruthy();
  expect(screen.getByTestId('camera-preview')).toBeTruthy();
});

it('AC2: first visit asks for the camera permission once', async () => {
  Object.assign(mockPermission, { granted: false, status: 'undetermined' });
  await openCamera();
  expect(mockRequestPermission).toHaveBeenCalledTimes(1);
});

it('AC3: photo with several results → Results for the name read; the photo is shrunk, sent once and mockDeleted', async () => {
  answer({ status: 'ok', extracted: '마데카솔', query: '마데카솔', via: 'korean', items: [item('1', 'A'), item('2', 'B')] });
  await openCamera();
  await shoot();
  expect(await screen.findByText('Results screen')).toBeTruthy();
  expect(mockResize).toHaveBeenCalledWith({ width: 1280 });
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toBe('http://test.local/api/photo-search');
  expect(JSON.parse(init.body)).toEqual({ image: 'QUJD' });
  expect(screen).toHavePathname('/results');
  expect(screen).toHaveSearchParams({ q: '마데카솔' });
  expect(mockDeleted).toEqual(['file:///cache/shot.jpg', 'file:///cache/small.jpg']);
});

it('AC3: one result goes straight to its card', async () => {
  answer({ status: 'ok', extracted: '후시딘', query: '후시딘', via: 'korean', items: [item('199700731', 'Fucidin Cream')] });
  await openCamera();
  await shoot();
  expect(await screen.findByText('Card screen')).toBeTruthy();
  expect(screen).toHavePathname('/card/199700731');
});

it('AC4: name read but nothing found → Results (which shows "We don\'t have this product yet")', async () => {
  answer({ status: 'ok', extracted: '설화수', query: '설화수', via: 'korean', items: [] });
  await openCamera();
  await shoot();
  expect(await screen.findByText('Results screen')).toBeTruthy();
  expect(screen).toHaveSearchParams({ q: '설화수' });
});

it("AC5: unreadable photo → message with Retake photo and Type the name; Type the name goes Home", async () => {
  answer({ status: 'unreadable' });
  await openCamera();
  await shoot();
  expect(await screen.findByRole('header', { name: "We couldn't read the name" })).toBeTruthy();
  expect(screen.getByText('Try again with the front of the box, or type the name.')).toBeTruthy();
  await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Retake photo' })));
  expect(screen.getByRole('button', { name: 'Take photo' })).toBeTruthy();
  await shoot();
  await act(async () => fireEvent.press(await screen.findByRole('button', { name: 'Type the name' })));
  expect(await screen.findByText('Home screen')).toBeTruthy();
});

it('AC6: permission denied → Camera Off with gallery and Open settings', async () => {
  Object.assign(mockPermission, { granted: false, status: 'denied', canAskAgain: false });
  const open = jest.spyOn(Linking, 'openSettings').mockResolvedValue();
  await openCamera();
  expect(screen.getByRole('header', { name: 'Camera access is off' })).toBeTruthy();
  expect(mockRequestPermission).not.toHaveBeenCalled();
  fireEvent.press(screen.getByRole('button', { name: 'Open settings' }));
  expect(open).toHaveBeenCalled();
});

it('AC7: gallery works from Camera Off too', async () => {
  Object.assign(mockPermission, { granted: false, status: 'denied', canAskAgain: false });
  mockLaunch.mockResolvedValue({ canceled: false, assets: [{ uri: 'file:///cache/picked.jpg' }] });
  answer({ status: 'ok', extracted: '판콜', query: '판콜', via: 'korean', items: [item('1', 'A'), item('2', 'B')] });
  await openCamera();
  await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Choose from gallery' })));
  expect(await screen.findByText('Results screen')).toBeTruthy();
  expect(mockLaunch).toHaveBeenCalledWith({ mediaTypes: ['images'], quality: 1 });
});

it('AC7: backing out of the gallery keeps the camera', async () => {
  mockLaunch.mockResolvedValue({ canceled: true, assets: null });
  await openCamera();
  await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Choose from gallery' })));
  expect(screen.getByRole('button', { name: 'Take photo' })).toBeTruthy();
  expect(fetchMock).not.toHaveBeenCalled();
});

it('AC8: while reading, the shutter is disabled and "Reading the package…" is shown', async () => {
  fetchMock.mockReturnValue(new Promise(() => undefined));
  await openCamera();
  await shoot();
  expect(screen.getByText('Reading the package…')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Take photo' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Choose from gallery' })).toBeDisabled();
});

it('AC11: offline → No internet; Try again resends the same photo', async () => {
  fetchMock.mockRejectedValueOnce(new TypeError('Network request failed'));
  await openCamera();
  await shoot();
  expect(await screen.findByRole('header', { name: 'No internet connection' })).toBeTruthy();
  answer({ status: 'ok', extracted: '마데카솔', query: '마데카솔', via: 'korean', items: [item('1', 'A'), item('2', 'B')] });
  await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Try again' })));
  expect(await screen.findByText('Results screen')).toBeTruthy();
  expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({ image: 'QUJD' });
});

it('AC11: quota (429) and server errors → "Search isn\'t working right now"', async () => {
  answer({}, 429);
  await openCamera();
  await shoot();
  expect(await screen.findByRole('header', { name: "Search isn't working right now" })).toBeTruthy();
});

it('AC11: a malformed answer counts as a server problem', async () => {
  answer({ status: 'ok', items: [] });
  await openCamera();
  await shoot();
  expect(await screen.findByRole('header', { name: "Search isn't working right now" })).toBeTruthy();
});
