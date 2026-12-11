/* P-1 Privacy policy screen (계획_개인정보 AC1, AC4). */
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { Link } from 'expo-router';
import { Text } from 'react-native';
import PrivacyScreen from '@/app/privacy';
import policy from '@/content/privacy.json';

const routes = {
  index: () => (
    <Link href="/privacy">
      <Text>Open policy</Text>
    </Link>
  ),
  privacy: PrivacyScreen,
};

it('AC1: opens with the title, every English section heading and the contact', async () => {
  await renderRouter(routes, { initialUrl: '/privacy' });
  expect(screen.getByRole('header', { name: 'Privacy policy' })).toBeTruthy();
  for (const s of policy.languages.en.sections) expect(screen.getByRole('header', { name: s.heading })).toBeTruthy();
  expect(screen.getByRole('header', { name: 'Contact' })).toBeTruthy();
  expect(screen.getByText(/^Effective /)).toBeTruthy();
});

it('AC4: switches to Korean and back', async () => {
  await renderRouter(routes, { initialUrl: '/privacy' });
  await fireEvent.press(screen.getByRole('button', { name: 'Show in Korean' }));
  expect(screen.getByRole('header', { name: '개인정보 처리방침' })).toBeTruthy();
  for (const s of policy.languages.ko.sections) expect(screen.getByRole('header', { name: s.heading })).toBeTruthy();
  expect(screen.getByText(/^시행일 /)).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Show in English' }));
  expect(screen.getByRole('header', { name: 'In short' })).toBeTruthy();
  expect(screen.queryByRole('header', { name: '요약' })).toBeNull();
});

it('Back returns to the previous screen', async () => {
  await renderRouter(routes, { initialUrl: '/' });
  await fireEvent.press(screen.getByText('Open policy'));
  expect(screen).toHavePathname('/privacy');
  await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
  expect(screen).toHavePathname('/');
});
