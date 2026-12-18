import { FREE_PLAN_LIMIT, FREE_QUESTION_LIMIT } from '@/lib/free-key';
import { MAX_SAVED_PLANS } from '@/lib/storage';
import { ALWAYS_FREE, SUBSCRIBE_LINK, subscriptionOptions } from '@/lib/subscriptions';

describe('subscription options', () => {
  it('describes the free trial only on builds that have one', () => {
    expect(subscriptionOptions(true).map((o) => o.title)).toContain('Free trial');
    expect(subscriptionOptions(false).map((o) => o.title)).not.toContain('Free trial');
  });

  it('states the real free-trial limits', () => {
    const trial = subscriptionOptions(true).find((o) => o.title === 'Free trial');
    expect(trial?.points.join(' ')).toContain(`${FREE_QUESTION_LIMIT} questions`);
    expect(trial?.points.join(' ')).toContain(`${FREE_PLAN_LIMIT} four-week`);
  });

  it('offers the subscription as coming soon, with more saved plans and longer chats', () => {
    const paid = subscriptionOptions(true).filter((o) => o.status === 'soon');
    expect(paid).toHaveLength(1);
    expect(paid[0].points).toContain(`Keep more than ${MAX_SAVED_PLANS} session plans`);
    expect(paid[0].points.join(' ')).toMatch(/longer chats/i);
  });

  it('never names a price or a launch date, since nothing is on sale', () => {
    const text = JSON.stringify([subscriptionOptions(true), ALWAYS_FREE]);
    expect(text).not.toMatch(/[$£€]\s?\d|\d+\s?(usd|aud|gbp|eur)|per month|\/mo\b/i);
    expect(text).not.toMatch(/\b20\d\d\b|january|february|march|april|june|july|august/i);
  });

  it('points at the subscribe page', () => {
    expect(SUBSCRIBE_LINK.href).toBe('/subscribe');
  });
});
