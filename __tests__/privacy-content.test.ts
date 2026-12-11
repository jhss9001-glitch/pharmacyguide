/* Privacy policy text checks (계획_개인정보 AC5–AC9). The text is a legal draft; these tests keep it in step with what the app does. */
import appJson from '../app.json';
import policy from '@/content/privacy.json';
import { getPrivacyPolicy, otherLang } from '@/data/privacy';
import type { PolicyDoc, PolicyLang } from '@/data/types';

const langs: PolicyLang[] = ['en', 'ko'];
const all = (d: PolicyDoc) => [d.title, ...d.intro, ...d.sections.flatMap((s) => [s.heading, ...s.paragraphs, ...(s.bullets ?? [])]), ...d.contact].join('\n');
const en = all(policy.languages.en);
const ko = all(policy.languages.ko);

it('both languages have the same structure (AC9)', () => {
  const a = policy.languages.en.sections;
  const b = policy.languages.ko.sections;
  expect(b).toHaveLength(a.length);
  a.forEach((s, i) => {
    expect(b[i].paragraphs).toHaveLength(s.paragraphs.length);
    expect(b[i].bullets?.length ?? 0).toBe(s.bullets?.length ?? 0);
  });
  expect(policy.languages.ko.contact).toHaveLength(policy.languages.en.contact.length);
});

it('no empty text, and every section has content', () => {
  for (const l of langs) {
    const d = getPrivacyPolicy(l);
    expect(d.title.trim()).not.toBe('');
    for (const s of d.sections) {
      expect(s.heading.trim()).not.toBe('');
      expect(s.paragraphs.length + (s.bullets?.length ?? 0)).toBeGreaterThan(0);
      [...s.paragraphs, ...(s.bullets ?? [])].forEach((x) => expect(x.trim()).not.toBe(''));
    }
  }
});

it('required topics are covered in both languages (AC9)', () => {
  const en_ = ['What we handle and why', 'How long we keep it', 'Service providers and transfers outside Korea', 'Your rights', 'Security', 'Changes to this policy', 'Age'];
  const ko_ = ['처리하는 정보와 목적', '보유 기간', '처리 위탁과 국외 이전', '정보주체의 권리', '안전성 확보 조치', '처리방침 변경', '이용 연령'];
  const h = (l: PolicyLang) => policy.languages[l].sections.map((s) => s.heading);
  en_.forEach((x) => expect(h('en')).toContain(x));
  ko_.forEach((x) => expect(h('ko')).toContain(x));
  expect(policy.languages.ko.contactHeading).toBe('개인정보 보호책임자');
});

it('says photos go to Google Gemini, may be used to improve Google products and reviewed by people (AC5)', () => {
  expect(en).toMatch(/Google's Gemini/);
  expect(en).toMatch(/improve/);
  expect(en).toMatch(/human reviewers/);
  expect(ko).toMatch(/Gemini/);
  expect(ko).toMatch(/개선/);
  expect(ko).toMatch(/사람이 직접 읽고/);
  // PIPC guideline 2026-04: whether input trains AI models, and how to refuse
  expect(en).toMatch(/do not want your photos or searches sent to Google/);
  expect(ko).toMatch(/원하지 않으면/);
});

it('says photos are not stored and only the product name is used (AC6)', () => {
  expect(en).toMatch(/does not save the photo/);
  expect(en).toMatch(/Only the product name that was read is used/);
  expect(ko).toMatch(/저장하지 않고 로그에도 남기지 않습니다/);
});

it('no sign-up, and the permissions named match app.json: camera and photos only, no microphone (AC7)', () => {
  expect(en).toMatch(/No sign-up/);
  expect(ko).toMatch(/가입이 없습니다/);
  const plugins = (appJson.expo.plugins as unknown[]).map((p) => (Array.isArray(p) ? p : [p, {}])) as [string, Record<string, unknown>][];
  const camera = plugins.find(([n]) => n === 'expo-camera')?.[1];
  const picker = plugins.find(([n]) => n === 'expo-image-picker')?.[1];
  expect(camera?.recordAudioAndroid).toBe(false);
  expect(picker?.microphonePermission).toBe(false);
  expect(plugins.map(([n]) => n)).not.toEqual(expect.arrayContaining(['expo-location', 'expo-contacts']));
  expect(en).toMatch(/does not ask for location, contacts or microphone/);
  expect(ko).toMatch(/위치, 연락처, 마이크 권한은 요청하지 않습니다/);
});

it('explains the no-result search log and on-device recent list (AC8)', () => {
  expect(en).toMatch(/the search term, the search type \(name or photo\), the number of results and the time/);
  expect(en).toMatch(/saved on your phone \(up to 10\)/);
  expect(ko).toMatch(/검색어, 검색 방식\(이름 또는 사진\), 결과 수, 시각/);
  expect(ko).toMatch(/휴대폰에 저장합니다\(최대 10개\)/);
});

it('getPrivacyPolicy adds version and date; otherLang flips', () => {
  expect(getPrivacyPolicy('ko')).toMatchObject({ title: '개인정보 처리방침', version: policy.version, effectiveDate: policy.effectiveDate });
  expect(otherLang('en')).toBe('ko');
  expect(otherLang('ko')).toBe('en');
});
