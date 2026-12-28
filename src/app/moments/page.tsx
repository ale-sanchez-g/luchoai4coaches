import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/Header';
import Icon from '@/components/Icon';
import { PROJECT_ISSUES_URL } from '@/lib/privacy';
import {
  ANALYSIS_POINTS,
  CONSENT_NOTE,
  SAFETY_POINTS,
  EXAMPLE_VIDEO,
  MOMENTS_STEPS,
} from '@/lib/moments';
import type { MomentsPoint } from '@/lib/moments';

export const metadata: Metadata = {
  title: 'Player and team moments — LuchoAI4Coaches',
  description: 'Coming soon: turn a match clip into clear feedback for a player or your team.',
};

const CARD = 'rounded-2xl border border-gray-200 bg-white p-5 shadow-sm';
const SECTION_TITLE = 'text-lg font-bold text-gray-800';
const NOTICE = 'flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5';

function PointList({ points }: { points: MomentsPoint[] }) {
  return (
    <ul className="space-y-3">
      {points.map((point) => (
        <li key={point.title} className="flex items-start gap-3">
          <Icon name="check-circle" size={28} />
          <p className="text-sm text-gray-700">
            <strong className="text-gray-900">{point.title}</strong> {point.text}
          </p>
        </li>
      ))}
    </ul>
  );
}

function ExampleVideo() {
  return (
    <figure className="overflow-hidden rounded-2xl bg-pitch-dark shadow-sm">
      <video
        src={EXAMPLE_VIDEO.src}
        poster={EXAMPLE_VIDEO.poster}
        controls
        playsInline
        preload="none"
        aria-label={EXAMPLE_VIDEO.label}
        className="block aspect-video w-full bg-black"
      />
      <figcaption className="space-y-1 p-4 text-white">
        <p className="text-xs font-bold uppercase tracking-wide text-gold">
          Example · {EXAMPLE_VIDEO.length}
        </p>
        <p className="text-lg font-bold">{EXAMPLE_VIDEO.title}</p>
        <p className="text-sm text-green-100">{EXAMPLE_VIDEO.text}</p>
        <p className="pt-1 text-xs text-green-100">{EXAMPLE_VIDEO.credit}</p>
      </figcaption>
    </figure>
  );
}

export default function MomentsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="mx-auto max-w-4xl space-y-8 px-4 py-8">
        <div className="space-y-6">
          <div>
            <span className="inline-block rounded-full bg-pitch-dark px-3 py-1 text-xs font-bold text-white">
              Coming soon
            </span>
            <h1 className="mt-3 text-2xl font-bold text-gray-800 sm:text-3xl">
              Review player and team moments
            </h1>
            <p className="mt-2 text-gray-600">
              Soon, LuchoAI4Coaches will help you look back at a match clip, pick out the moments
              that matter for one player or the whole team, and turn them into a short feedback
              video, with a note on each moment in plain words.
            </p>
            <p className="mt-2 text-sm text-gray-600">
              It is not ready yet, so there is nothing to sign up for and no date or price.
            </p>
          </div>
          <section aria-labelledby="example-heading" className="space-y-3">
            <h2 id="example-heading" className={SECTION_TITLE}>
              See an example
            </h2>
            <ExampleVideo />
          </section>
        </div>

        <section aria-labelledby="how-heading" className="space-y-3">
          <h2 id="how-heading" className={SECTION_TITLE}>
            How it will work
          </h2>
          <ol className="grid gap-4 sm:grid-cols-2">
            {MOMENTS_STEPS.map((step, i) => (
              <li key={step.title} className={CARD}>
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-gold font-black text-gray-900"
                  >
                    {i + 1}
                  </span>
                  <Icon name={step.icon} size={40} />
                </div>
                <h3 className="mt-3 font-bold text-gray-900">{step.title}</h3>
                <p className="mt-1 text-sm text-gray-700">{step.text}</p>
              </li>
            ))}
          </ol>
          <div className={NOTICE}>
            <Icon name="shield" size={40} />
            <p className="text-sm text-gray-800">
              <strong>{CONSENT_NOTE.lead}</strong> {CONSENT_NOTE.text}
            </p>
          </div>
        </section>

        <section aria-labelledby="notes-heading" className="space-y-3">
          <h2 id="notes-heading" className={SECTION_TITLE}>
            What the feedback will say
          </h2>
          <div className={CARD}>
            <PointList points={ANALYSIS_POINTS} />
          </div>
        </section>

        <section aria-labelledby="safety-heading" className="space-y-3">
          <div className="flex items-center gap-3">
            <Icon name="shield" size={40} />
            <h2 id="safety-heading" className={SECTION_TITLE}>
              Children’s safety comes first
            </h2>
          </div>
          <div className={CARD}>
            <PointList points={SAFETY_POINTS} />
          </div>
        </section>

        <section aria-labelledby="interest-heading" className="space-y-2">
          <h2 id="interest-heading" className={SECTION_TITLE}>
            Tell us what you would use it for
          </h2>
          <p className="text-sm text-gray-700">
            If reviewing moments would help you, say how on GitHub. Posts there are public, so
            don’t include a child’s name or any personal details.{' '}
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

        <p className="text-sm text-gray-700">
          Until then,{' '}
          <Link
            href="/training"
            className="font-semibold text-pitch-green underline hover:text-pitch-dark"
          >
            make a session plan
          </Link>{' '}
          or{' '}
          <Link
            href="/games"
            className="font-semibold text-pitch-green underline hover:text-pitch-dark"
          >
            see this week’s game ideas
          </Link>
          .
        </p>
      </main>
    </div>
  );
}
