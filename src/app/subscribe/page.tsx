import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/Header';
import Icon from '@/components/Icon';
import { getFreeKey } from '@/lib/free-key';
import { PROJECT_ISSUES_URL } from '@/lib/privacy';
import { ALWAYS_FREE, subscriptionOptions } from '@/lib/subscriptions';

export const metadata: Metadata = {
  title: 'Subscriptions — LuchoAI4Coaches',
  description: 'Free trial, your own AI key, and a coach subscription coming soon.',
};

export default function SubscribePage() {
  // Only builds made with the deploy's free key have a free trial to describe.
  const options = subscriptionOptions(getFreeKey() !== null);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="mx-auto max-w-4xl space-y-8 px-4 py-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Want more from your AI coach?</h1>
          <p className="mt-1 text-gray-600">
            LuchoAI4Coaches is free to try. A subscription for coaches who want more saved plans
            and longer chats is coming soon.
          </p>
        </div>

        <ul className="grid gap-4 md:grid-cols-3">
          {options.map((option) => (
            <li
              key={option.title}
              className={`flex flex-col rounded-2xl border bg-white p-5 shadow-sm ${
                option.status === 'soon' ? 'border-2 border-gold' : 'border-gray-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <Icon name={option.icon} size={40} />
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    option.status === 'soon'
                      ? 'bg-pitch-dark text-white'
                      : 'bg-pitch-green/10 text-pitch-dark'
                  }`}
                >
                  {option.status === 'soon' ? 'Coming soon' : 'Available now'}
                </span>
              </div>
              <h2 className="mt-3 text-lg font-bold text-gray-800">{option.title}</h2>
              <p className="mt-1 text-sm text-gray-600">{option.summary}</p>
              <ul className="mt-3 space-y-2">
                {option.points.map((point) => (
                  <li key={point} className="flex items-start gap-2 text-sm text-gray-700">
                    <span aria-hidden="true" className="font-bold text-pitch-green">
                      &#10003;
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>

        <section aria-labelledby="free-heading" className="space-y-2">
          <h2 id="free-heading" className="text-lg font-bold text-gray-800">
            Always free, whichever you choose
          </h2>
          <ul className="flex flex-wrap gap-2">
            {ALWAYS_FREE.map((item) => (
              <li
                key={item}
                className="rounded-full border border-gray-200 bg-white px-3 py-1 text-sm text-gray-700"
              >
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="now-heading"
          className="space-y-3 rounded-2xl bg-pitch-dark p-5 text-white"
        >
          <h2 id="now-heading" className="text-lg font-bold">
            Need more today?
          </h2>
          <p className="text-sm text-green-50">
            Add your own AI key and there is no limit on questions or plans. Open the coach and
            pick your AI company. On the free trial, tap Switch first.
          </p>
          <Link
            href="/coach"
            className="inline-block rounded-lg bg-white px-4 py-3 text-sm font-semibold text-pitch-dark hover:bg-green-50"
          >
            Add my AI key
          </Link>
        </section>

        <section aria-labelledby="interest-heading" className="space-y-2">
          <h2 id="interest-heading" className="text-lg font-bold text-gray-800">
            Tell us what you would pay for
          </h2>
          <p className="text-sm text-gray-700">
            The subscription is not on sale yet and has no price. If you would use it, say what
            you need on GitHub. Posts there are public, so don’t include personal details.{' '}
            <a
              href={PROJECT_ISSUES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-pitch-green underline hover:text-pitch-dark"
            >
              Share an idea on GitHub
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </section>
      </main>
    </div>
  );
}
