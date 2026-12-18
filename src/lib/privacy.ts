import type { AIProvider } from '@/types';
import type { IconName } from './icons';
import { FREE_PLAN_LIMIT, FREE_QUESTION_LIMIT } from './free-key';
import { MAX_SAVED_PLANS, STORAGE_KEYS } from './storage';
import type { StorageKey } from './storage';

/** Change this whenever what LuchoAI4Coaches saves, or what it sends and where, changes. */
export const PRIVACY_UPDATED = { iso: '2026-12-18', label: '18 December 2026' };

export interface PrivacyPoint {
  title: string;
  text: string;
}

export interface SavedItem extends PrivacyPoint {
  icon: IconName;
  /** The storage keys this item covers. privacy.test.ts checks every key this app writes is here. */
  keys: readonly StorageKey[];
}

export interface CompanyPolicy {
  href: string;
  linkText: string;
  note?: string;
}

export const SHORT_VERSION: PrivacyPoint[] = [
  {
    title: 'No sign-up.',
    text: 'LuchoAI4Coaches never asks for an email address, a password or a phone number.',
  },
  {
    title: 'Saved on this device.',
    text:
      'Your team profile and plans stay in this browser. LuchoAI4Coaches has no server of its ' +
      'own to send them to, so the people who make it never see them.',
  },
  {
    title: 'Sent only to get an answer.',
    text:
      'When you ask a question or make a plan, your question and team profile go straight to ' +
      'Google Gemini, so it can reply.',
  },
  {
    title: 'No children’s names.',
    text:
      'LuchoAI4Coaches saves one team: its usual age, size and what you want to work on. It has ' +
      'no place for a child’s name, photo or any detail about an individual child.',
  },
  {
    title: 'No ads, no tracking.',
    text: 'LuchoAI4Coaches has no adverts, no analytics and no cookies.',
  },
  {
    title: 'Delete it any time.',
    text: 'The button at the bottom of this page deletes everything LuchoAI4Coaches saved here.',
  },
];

/** What this app keeps in this browser. Only builds with the free trial keep a count of it. */
export function savedItems(freeTrial: boolean): SavedItem[] {
  const items: SavedItem[] = [
    {
      icon: 'star',
      title: 'Your team profile',
      text:
        'An optional team name, the usual age and number of players, the team’s level, how ' +
        'much you have coached, session length, the kit you have and what you want to work ' +
        'on. LuchoAI4Coaches uses it to fit advice and plans to your team.',
      keys: [STORAGE_KEYS.TEAM_PROFILE],
    },
    {
      icon: 'robot',
      title: 'That you started the free trial',
      text:
        'So the coach opens straight away next time. No AI key is saved. An AI key saved by an ' +
        'older version of LuchoAI4Coaches is deleted the next time you open the coach, plans ' +
        'or team page.',
      keys: [STORAGE_KEYS.PROVIDER_CONFIG, STORAGE_KEYS.API_KEY],
    },
    {
      icon: 'clipboard',
      title: 'Saved training plans',
      text: `Up to ${MAX_SAVED_PLANS} plans you chose to keep.`,
      keys: [STORAGE_KEYS.SAVED_PLANS],
    },
  ];
  if (freeTrial) {
    items.push({
      icon: 'stopwatch',
      title: 'Free tries used',
      text:
        `How many of the ${FREE_QUESTION_LIMIT} free questions and ${FREE_PLAN_LIMIT} free ` +
        'plans have been used here. It is just a number, kept so the free trial stays fair.',
      keys: [STORAGE_KEYS.FREE_QUESTIONS_USED, STORAGE_KEYS.FREE_PLANS_USED],
    });
  }
  return items;
}

export const NOT_SAVED: PrivacyPoint[] = [
  {
    title: 'Chats with the coach are not saved.',
    text: 'They disappear when you leave or reload the coach page.',
  },
  {
    title: 'Anyone using this browser can see what is saved.',
    text: 'On a shared computer, delete it when you finish.',
  },
];

export const SENT: PrivacyPoint[] = [
  {
    title: 'When you ask the coach a question:',
    text: 'your question, the recent messages in the chat and your team profile.',
  },
  {
    title: 'When you make a training plan:',
    text: 'your team profile.',
  },
];

// The fields buildSystemPrompt and buildTrainingPlanPrompt put in front of the AI.
export const PROFILE_SENT =
  'Your team profile here means the team name if you gave one, the usual age and number of ' +
  'players, the team’s level, your coaching experience, session length, kit and goals.';

export const NEVER_SENT = 'your saved plans.';

/**
 * Where each AI company explains what it does with what it receives. Keyed by provider, so adding
 * a provider fails to compile until the privacy page says where its questions go.
 */
export const AI_COMPANY_POLICIES: Record<AIProvider, CompanyPolicy> = {
  anthropic: {
    href: 'https://www.anthropic.com/legal/privacy',
    linkText: 'Anthropic privacy policy',
  },
  openai: {
    href: 'https://openai.com/policies/privacy-policy/',
    linkText: 'OpenAI privacy policy',
  },
  gemini: {
    href: 'https://ai.google.dev/gemini-api/terms',
    linkText: 'Gemini API terms',
  },
  huggingface: {
    href: 'https://huggingface.co/docs/inference-providers/security',
    linkText: 'Hugging Face data security',
    note:
      'Hugging Face passes each question to a partner company that runs the AI model, and ' +
      'that company’s rules apply too.',
  },
};

/** The only AI company LuchoAI4Coaches sends anything to. */
export const AI_COMPANY: AIProvider = 'gemini';

export const FREE_TRIAL_NOTE =
  'The free trial uses Google Gemini with LuchoAI4Coaches’ own key, so free questions and plans ' +
  'go to Google.';

export const COMPANY_RULES =
  'Google has its own rules about how long it keeps what it receives, whether its staff can ' +
  'read it and whether it uses it to improve its AI. Read its terms for the details.';

export const GITHUB_PRIVACY_URL =
  'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement';

export const PROJECT_ISSUES_URL = 'https://github.com/ale-sanchez-g/luchoai4coaches/issues';

export const CONTROLS: PrivacyPoint[] = [
  {
    title: 'See it.',
    text:
      'Your team profile is on the Team page and your saved plans are on the Training page.',
  },
  {
    title: 'Change it.',
    text: 'Edit your team on the Team page at any time.',
  },
  {
    title: 'Delete some of it.',
    text: 'Tap “Remove” next to a saved plan on the Training page.',
  },
  {
    title: 'Delete all of it.',
    text:
      'Use the button at the bottom of this page, or clear this website’s data in your ' +
      'browser settings.',
  },
  {
    title: 'What an AI company already has.',
    text:
      'LuchoAI4Coaches can’t delete what Google received, because LuchoAI4Coaches never had ' +
      'it. Google’s terms say what it keeps.',
  },
];

export function parentPoints(freeTrial: boolean): PrivacyPoint[] {
  return [
    ...(freeTrial
      ? [
          {
            title: 'The free trial needs no account.',
            text:
              `It sends up to ${FREE_QUESTION_LIMIT} questions and ${FREE_PLAN_LIMIT} plans to ` +
              'Google with LuchoAI4Coaches’ own key. Nobody makes an account or an AI key.',
          },
        ]
      : []),
    {
      title: 'Keep children’s details out of the chat.',
      text:
        'Do not type a child’s name, health details or family situation into the coach. ' +
        'Describe the situation without names, such as “a nine-year-old who goes quiet after ' +
        'mistakes”.',
    },
    {
      title: 'LuchoAI4Coaches is not a safeguarding service.',
      text:
        'Nobody at LuchoAI4Coaches reads your chats and it alerts no one. If you are ' +
        'worried about a child, follow your club’s safeguarding procedure and speak to its ' +
        'welfare officer.',
    },
  ];
}
