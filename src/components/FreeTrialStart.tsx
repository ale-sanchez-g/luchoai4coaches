'use client';

import Link from 'next/link';
import Icon from './Icon';
import { FREE_MODEL } from '@/lib/providers';
import { getFreeKey } from '@/lib/free-key';
import { getFreePlansLeft, getFreeQuestionsLeft, setProviderConfig } from '@/lib/storage';
import { SUBSCRIBE_LINK } from '@/lib/subscriptions';

interface FreeTrialStartProps {
  onStart: () => void;
}

function plural(count: number, word: string): string {
  return `${count} ${count === 1 ? word : `${word}s`}`;
}

const LINK = 'font-semibold text-pitch-green underline hover:text-pitch-dark';

export default function FreeTrialStart({ onStart }: FreeTrialStartProps) {
  const available = getFreeKey() !== null;
  const questionsLeft = getFreeQuestionsLeft();
  const plansLeft = getFreePlansLeft();
  const usedUp = questionsLeft === 0 && plansLeft === 0;

  function start(): void {
    setProviderConfig({ provider: 'gemini', model: FREE_MODEL, apiKey: '', free: true });
    onStart();
  }

  return (
    <div className="flex min-h-[100dvh] items-start justify-center bg-gradient-to-br from-pitch-dark to-pitch-green p-3 sm:items-center sm:p-4">
      <main className="w-full max-w-lg rounded-2xl bg-white p-5 text-center shadow-2xl sm:p-8">
        <Icon name="ball" size={80} className="mb-3" />
        <h1 className="text-2xl font-bold text-gray-800">Welcome to LuchoAI4Coaches</h1>

        {!available ? (
          <p className="mt-3 text-sm text-gray-600">
            The AI coach is not switched on for this copy of the site. The{' '}
            <Link href="/games" className={LINK}>
              game ideas
            </Link>{' '}
            still work.
          </p>
        ) : (
          <>
            <p className="mt-3 text-sm text-gray-600">
              {usedUp
                ? 'You have used your free questions and plans. You can still set up your ' +
                  'team and use the game ideas. A coach subscription is coming soon.'
                : `Try it free: ${plural(questionsLeft, 'question')} to the AI coach and ` +
                  `${plural(plansLeft, 'session plan')}. No sign-up, no AI key.`}
            </p>
            <button
              type="button"
              onClick={start}
              className="mt-5 w-full rounded-lg bg-pitch-green px-4 py-3 font-semibold text-white hover:bg-pitch-dark"
            >
              {usedUp ? 'Continue' : 'Start free'}
            </button>
            <p className="mt-3 text-sm">
              <Link href={SUBSCRIBE_LINK.href} className={LINK}>
                {usedUp ? SUBSCRIBE_LINK.text : 'Need more? See subscription options'}
              </Link>
            </p>
          </>
        )}

        <p className="mt-5 text-xs text-gray-500">
          {available &&
            'Your questions and team profile go to Google Gemini so it can answer. Nothing is ' +
              'saved on a server. '}
          <Link href="/privacy" className="whitespace-nowrap font-semibold text-pitch-green underline">
            Read the privacy page
          </Link>
        </p>
      </main>
    </div>
  );
}
