// Shared by the e2e scripts: the free trial is the only way to use the AI, so they seed it and
// answer Gemini's requests themselves. No script ever calls a real AI.
import fs from 'node:fs';
import path from 'node:path';

/** What "Start free" saves. */
export const FREE_TRIAL = {
  provider: 'gemini',
  model: 'gemini-3.5-flash-lite',
  apiKey: '',
  free: true,
};

export const GEMINI_ORIGIN = 'https://generativelanguage.googleapis.com/';

export function isGeminiRequest(url) {
  return url.startsWith(GEMINI_ORIGIN);
}

/** A Gemini generateContent answer holding `text`, for route.fulfill. */
export function geminiReply(text) {
  return {
    status: 200,
    headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' },
    body: JSON.stringify({
      candidates: [
        { content: { role: 'model', parts: [{ text }] }, finishReason: 'STOP', index: 0 },
      ],
    }),
  };
}

/**
 * Answers every Gemini request with `reply(body)`, where body is the request's JSON. With
 * `unlimited`, the free-trial counts go back to zero before each answer, so a script can make
 * more plans or ask more questions than the trial allows without changing the limits.
 */
export async function mockGemini(page, reply, { unlimited = false } = {}) {
  await page.route(`${GEMINI_ORIGIN}**`, async (route) => {
    if (unlimited) {
      await page.evaluate(() => {
        localStorage.removeItem('luchoai4coaches_free_questions_used');
        localStorage.removeItem('luchoai4coaches_free_plans_used');
      });
    }
    let body = {};
    try {
      body = JSON.parse(route.request().postData() ?? '{}');
    } catch {
      body = {};
    }
    return route.fulfill(geminiReply(await reply(body)));
  });
}

/** True when a Gemini request asked for a training plan rather than a chat answer. */
export function wantsPlan(body) {
  return JSON.stringify(body).includes('weeklyGoal');
}

/** Stops a script early, with the fix, when out/ was built without a free key. */
export function requireFreeTrialBuild(outDir = path.resolve('out')) {
  const html = fs.readFileSync(path.join(outDir, 'subscribe/index.html'), 'utf8');
  if (!html.includes('Free trial')) {
    console.error(
      'This build has no free trial, so the AI coach is off. Rebuild with a stand-in key:\n' +
        '  NODE_ENV=production NEXT_PUBLIC_BASE_PATH= GEMINI_KEY=AIza-e2e npm run build',
    );
    process.exit(1);
  }
}
