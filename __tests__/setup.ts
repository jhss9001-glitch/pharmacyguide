/* Jest setup: native modules that have no JS implementation in tests. */
import 'react-native-gesture-handler/jestSetup';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));

// The swipe gesture can't run in Jest (needs Reanimated's native runtime): render the row as-is.
// Swipe-to-remove is checked on a real phone; long press and the TalkBack action are tested here.
jest.mock('react-native-gesture-handler/ReanimatedSwipeable', () => ({
  __esModule: true,
  default: ({ children }: { children: unknown }) => children,
}));

jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);

// Icons are decorative (hidden from accessibility); the package ships .mjs only, so stub every icon.
jest.mock('lucide-react-native', () => new Proxy({}, { get: (_t, name) => (name === '__esModule' ? false : () => null) }));

// Status bar style is a native side effect; Home calls it on focus.
jest.mock('expo-status-bar', () => ({ StatusBar: () => null, setStatusBarStyle: jest.fn() }));
