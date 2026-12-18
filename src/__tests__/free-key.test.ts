import {
  cleanFreeKey,
  decodeFreeKey,
  describeBadFreeKey,
  encodeFreeKey,
  FREE_PLAN_LIMIT,
  FREE_QUESTION_LIMIT,
} from '@/lib/free-key';
import { getFreePlansLeft, getFreeQuestionsLeft, spendFreePlan, spendFreeQuestion } from '@/lib/storage';

describe('free key', () => {
  it('round-trips and hides the plain key', () => {
    const encoded = encodeFreeKey('AIzaSyExampleKey1234567890');
    expect(encoded).not.toContain('AIza');
    expect(decodeFreeKey(encoded)).toBe('AIzaSyExampleKey1234567890');
  });

  const KEY = `AIza${'x'.repeat(35)}`;

  it.each([
    ['a trailing newline', `${KEY}\n`],
    ['spaces around it', `  ${KEY} `],
    ['double quotes', `"${KEY}"`],
    ['single quotes and a newline', `'${KEY}'\r\n`],
  ])('cleans a secret pasted with %s', (_, raw) => {
    expect(cleanFreeKey(raw)).toBe(KEY);
  });

  it('says why a value cannot be a Gemini key, without repeating it', () => {
    expect(describeBadFreeKey(KEY)).toBeNull();
    expect(describeBadFreeKey('')).toBeNull();
    expect(describeBadFreeKey('sk-ant-123')).toMatch(/does not start with "AIza"/);
    expect(describeBadFreeKey(KEY.slice(0, 30))).toMatch(/30 characters long, not 39/);
    expect(describeBadFreeKey(`${KEY.slice(0, 38)}!`)).toMatch(/character other than/);
    expect(describeBadFreeKey('sk-ant-123')).not.toContain('sk-ant');
  });

  it('is unavailable when the build had no key', () => {
    expect(encodeFreeKey('')).toBe('');
    expect(decodeFreeKey('')).toBeNull();
    expect(decodeFreeKey(undefined)).toBeNull();
  });
});

describe('free question count', () => {
  beforeEach(() => localStorage.clear());

  it('counts down to zero and stays there', () => {
    expect(getFreeQuestionsLeft()).toBe(FREE_QUESTION_LIMIT);
    for (let i = 0; i < FREE_QUESTION_LIMIT + 2; i++) spendFreeQuestion();
    expect(getFreeQuestionsLeft()).toBe(0);
  });
});

describe('free plan count', () => {
  beforeEach(() => localStorage.clear());

  it('is counted apart from questions', () => {
    spendFreePlan();
    expect(getFreePlansLeft()).toBe(FREE_PLAN_LIMIT - 1);
    expect(getFreeQuestionsLeft()).toBe(FREE_QUESTION_LIMIT);
  });

  it('counts down to zero and stays there', () => {
    for (let i = 0; i < FREE_PLAN_LIMIT + 2; i++) spendFreePlan();
    expect(getFreePlansLeft()).toBe(0);
  });
});
