/* Privacy policy text (계획_개인정보 P2, P4). Bundled with the app so it opens offline. */
import policy from '@/content/privacy.json';
import type { PolicyDoc, PolicyLang, PrivacyPolicy } from './types';

const doc: PrivacyPolicy = policy;

export type PolicyView = PolicyDoc & { version: string; effectiveDate: string };

export function getPrivacyPolicy(lang: PolicyLang): PolicyView {
  return { ...doc.languages[lang], version: doc.version, effectiveDate: doc.effectiveDate };
}

/** The other language, for the switch button. */
export const otherLang = (lang: PolicyLang): PolicyLang => (lang === 'en' ? 'ko' : 'en');
