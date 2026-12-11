import { CameraView } from 'expo-camera';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { CameraOff, ScanLine, ServerCrash, WifiOff } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { CameraOverlay } from '@/components/CameraOverlay';
import { EmptyState } from '@/components/EmptyState';
import { LoadingIndicator } from '@/components/LoadingIndicator';
import { TopAppBar } from '@/components/TopAppBar';
import { isCameraMocked, openAppSettings, pickFromGallery, useCameraAccess } from '@/data/camera';
import { discardPhoto, PhotoError, preparePhoto, searchByPhoto, type PreparedPhoto } from '@/data/photo';
import type { PhotoErrorKind } from '@/data/types';
import { useTheme } from '@/theme';

/** What the screen shows once camera access is known. */
type Phase = { kind: 'ready' } | { kind: 'sending' } | { kind: 'unreadable' } | { kind: 'error'; error: PhotoErrorKind };

/**
 * K-1 Camera (기획서2 §5 카메라, S-3-1, S-4-2 / DESIGN2 §9.10, §9.12 / 계획_카메라).
 * Take or choose a photo of the box front → the server reads the name and searches →
 * 1 result: card, otherwise Results (0 results shows "We don't have this product yet").
 * States: asking for permission, camera, reading, can't read, camera off, offline / server problem.
 */
export default function CameraScreen() {
  const t = useTheme();
  const router = useRouter();
  const { access, request } = useCameraAccess();
  const cameraRef = useRef<CameraView>(null);
  const [phase, setPhase] = useState<Phase>({ kind: 'ready' });
  const lastPhoto = useRef<PreparedPhoto | null>(null);
  const ctrl = useRef<AbortController | null>(null);
  const asked = useRef(false);
  const mocked = isCameraMocked();

  // First visit: ask for the camera permission once (Android system dialog, 기획서2 S-4-2 Given)
  useEffect(() => {
    if (access !== 'undetermined' || asked.current) return;
    asked.current = true;
    void request();
  }, [access, request]);

  // Leaving the screen stops a photo that is still being read, and removes the photo file
  useEffect(
    () => () => {
      ctrl.current?.abort();
      if (lastPhoto.current) discardPhoto(lastPhoto.current.uri);
    },
    [],
  );

  const send = async (photo: PreparedPhoto) => {
    ctrl.current?.abort();
    const c = new AbortController();
    ctrl.current = c;
    setPhase({ kind: 'sending' });
    try {
      const r = await searchByPhoto(photo, c.signal);
      if (c.signal.aborted) return;
      discardPhoto(photo.uri);
      lastPhoto.current = null;
      if (r.status === 'unreadable') {
        setPhase({ kind: 'unreadable' });
        return;
      }
      // Replace the camera so Back from the result goes Home (계획 K6)
      const [only] = r.items;
      if (r.items.length === 1 && only) {
        router.replace({
          pathname: '/card/[itemSeq]',
          params: { itemSeq: only.itemSeq, nameEn: only.nameEn, nameKo: only.nameKo, kind: only.kind },
        });
      } else {
        router.replace({ pathname: '/results', params: { q: r.extracted } });
      }
    } catch (e: unknown) {
      if (c.signal.aborted) return;
      setPhase({ kind: 'error', error: e instanceof PhotoError ? e.kind : 'server' });
    }
  };

  const readPhoto = async (uri: string) => {
    setPhase({ kind: 'sending' });
    try {
      const photo = await preparePhoto(uri);
      lastPhoto.current = photo;
      await send(photo);
    } catch {
      setPhase({ kind: 'error', error: 'server' });
    }
  };

  const takePhoto = async () => {
    if (phase.kind === 'sending') return;
    if (mocked) return void readPhoto('mock://camera.jpg');
    try {
      const pic = await cameraRef.current?.takePictureAsync({ quality: 0.8, shutterSound: false });
      if (pic?.uri) await readPhoto(pic.uri);
    } catch {
      setPhase({ kind: 'error', error: 'server' });
    }
  };

  const chooseFromGallery = async () => {
    if (phase.kind === 'sending') return;
    const uri = await pickFromGallery().catch(() => null);
    if (uri) await readPhoto(uri);
  };

  const close = () => router.back();
  const retake = () => setPhase({ kind: 'ready' });
  const typeName = () => router.dismissTo({ pathname: '/', params: { focus: '1' } });
  const tryAgain = () => {
    if (lastPhoto.current) void send(lastPhoto.current);
    else setPhase({ kind: 'ready' });
  };

  // Screens on the light canvas: can't read, error, camera off, reading a gallery photo without camera access
  const onCanvas = (body: React.ReactNode) => (
    <View style={[styles.flex, { backgroundColor: t.color.bg.canvas }]}>
      <StatusBar style="dark" />
      <TopAppBar divider={false} />
      <View style={styles.flex}>{body}</View>
    </View>
  );

  if (phase.kind === 'unreadable') {
    return onCanvas(
      <EmptyState
        icon={ScanLine}
        title="We couldn't read the name"
        body="Try again with the front of the box, or type the name."
        primary={{ label: 'Retake photo', onPress: retake }}
        secondary={{ label: 'Type the name', onPress: typeName, hierarchy: 'secondary' }}
      />,
    );
  }

  if (phase.kind === 'error') {
    const offline = phase.error === 'offline' || phase.error === 'timeout';
    return onCanvas(
      <EmptyState
        icon={offline ? WifiOff : ServerCrash}
        title={offline ? 'No internet connection' : "Search isn't working right now"}
        body={offline ? 'Check your network and try again.' : 'Please try again in a moment.'}
        primary={{ label: 'Try again', onPress: tryAgain }}
      />,
    );
  }

  if (access === 'denied') {
    if (phase.kind === 'sending') {
      return onCanvas(
        <View style={{ paddingTop: t.layout.section }}>
          <LoadingIndicator message="Reading the package…" laterMessage="Almost there. This can take up to 10 seconds." />
        </View>,
      );
    }
    return onCanvas(
      <EmptyState
        icon={CameraOff}
        title="Camera access is off"
        primary={{ label: 'Choose from gallery', onPress: () => void chooseFromGallery() }}
        secondary={{ label: 'Open settings', onPress: openAppSettings, hierarchy: 'secondary' }}
      />,
    );
  }

  const live = access === 'granted' && !mocked;
  return (
    <>
      <StatusBar style="light" />
      <CameraOverlay
        preview={
          live ? (
            <CameraView ref={cameraRef} style={styles.flex} facing="back" />
          ) : (
            // Asking for permission, or the web/mock stand-in (계획 K10): a dark area, no image
            <View style={[styles.flex, { backgroundColor: t.color.bg.inverse }]} />
          )
        }
        onClose={close}
        onShutter={() => void takePhoto()}
        onGallery={() => void chooseFromGallery()}
        busy={phase.kind === 'sending'}
        shutterDisabled={!live && !mocked}
      />
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
