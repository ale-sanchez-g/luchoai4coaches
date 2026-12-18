import { FREE_PLAN_LIMIT, FREE_QUESTION_LIMIT } from './free-key';
import type { IconName } from './icons';
import { MAX_SAVED_PLANS } from './storage';

/** Where every "want more?" prompt in the app points. */
export const SUBSCRIBE_LINK = { href: '/subscribe', text: 'See subscription options' };

export interface SubscriptionOption {
  title: string;
  icon: IconName;
  status: 'now' | 'soon';
  summary: string;
  points: string[];
}

/**
 * The ways to use LuchoAI4Coaches, cheapest first. Prices are deliberately absent: nothing is
 * for sale yet, so the page must not promise a price or a date.
 */
export function subscriptionOptions(freeTrial: boolean): SubscriptionOption[] {
  const options: SubscriptionOption[] = [];
  if (freeTrial) {
    options.push({
      title: 'Free trial',
      icon: 'sprout',
      status: 'now',
      summary: 'A taste of how it works. No AI key, no sign-up.',
      points: [
        `${FREE_QUESTION_LIMIT} questions to the AI coach`,
        `${FREE_PLAN_LIMIT} four-week session plans`,
        'Runs on a small, fast AI model, so answers are shorter and simpler',
      ],
    });
  }
  options.push({
    title: 'Coach subscription',
    icon: 'trophy',
    status: 'soon',
    summary: 'For coaches who use LuchoAI4Coaches every week.',
    points: [`Keep more than ${MAX_SAVED_PLANS} session plans`, 'Longer chats with your AI coach'],
  });
  return options;
}

/** Free for everyone, with or without the free trial or a subscription. */
export const ALWAYS_FREE = [
  'Weekly game ideas',
  'Your team profile',
  `Up to ${MAX_SAVED_PLANS} saved session plans`,
];
