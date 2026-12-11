/* Camera permission and gallery for the camera screen (기획서2 S-4-2, §8 / 계획_카메라 K7).
 * Only the camera permission is asked. The gallery uses the Android photo picker, which needs no permission.
 * Dev only: photo-denied / photo-undetermined mock cases fake the permission state (web preview has no camera). */
import { useCameraPermissions } from 'expo-camera';
import { launchImageLibraryAsync } from 'expo-image-picker';
import { useState } from 'react';
import { Linking } from 'react-native';
import { PHOTO_MOCK_ACCESS } from '@/mocks/photo';
import { currentPhotoMockCase } from './mockCase';
import type { CameraAccess } from './types';

/** True when the screen should draw a stand-in instead of the live camera (any photo-… mock case). */
export const isCameraMocked = () => currentPhotoMockCase() !== null;

export function useCameraAccess(): { access: CameraAccess; request: () => Promise<CameraAccess> } {
  const [permission, requestPermission] = useCameraPermissions();
  const mockCase = currentPhotoMockCase();
  const [mockAccess, setMockAccess] = useState<CameraAccess | null>(mockCase ? (PHOTO_MOCK_ACCESS[mockCase] ?? 'granted') : null);

  if (mockAccess) {
    return {
      access: mockAccess,
      // The mock "system dialog" answers Allow, except in the denied case
      request: async () => {
        const next: CameraAccess = mockAccess === 'denied' ? 'denied' : 'granted';
        setMockAccess(next);
        return next;
      },
    };
  }

  const access: CameraAccess = !permission
    ? 'checking'
    : permission.granted
      ? 'granted'
      : permission.status === 'undetermined'
        ? 'undetermined'
        : 'denied'; // once denied, show Camera Off (gallery + settings) instead of asking again (S-4-2)
  return {
    access,
    request: async () => {
      const r = await requestPermission();
      return r.granted ? 'granted' : 'denied';
    },
  };
}

/** Opens the photo picker. Returns the picked photo's URI, or null if the user backed out. */
export async function pickFromGallery(): Promise<string | null> {
  if (currentPhotoMockCase()) return 'mock://gallery.jpg';
  const r = await launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
  return r.canceled ? null : (r.assets[0]?.uri ?? null);
}

/** "Open settings" on Camera Off: this app's page in Android settings. */
export function openAppSettings() {
  void Linking.openSettings();
}
