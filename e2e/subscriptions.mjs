// End-to-end check of the subscriptions page and every "want more?" link that leads to it.
// Usage: NODE_ENV=production NEXT_PUBLIC_BASE_PATH= GEMINI_KEY=AIza-e2e npm run build
//        && node e2e/subscriptions.mjs
// The AI is never called: Gemini is mocked, and the free trial is seeded as already spent where
// a step needs it. Exits non-zero on any failed step.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { FREE_TRIAL, isGeminiRequest, mockGemini, requireFreeTrialBuild } from './mock-ai.mjs';

const OUT = path.resolve('out');
requireFreeTrialBuild(OUT);
const SHOTS = path.resolve('e2e/screenshots');
fs.mkdirSync(SHOTS, { recursive: true });

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x').pathname;
  const candidates = [url, `${url}.html`, path.join(url, 'index.html')];
  const file = candidates
    .map((c) => path.join(OUT, c))
    .find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
  if (!file) {
    res.writeHead(404).end('not found');
    return;
  }
  const types = {
    '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
    '.svg': 'image/svg+xml', '.png': 'image/png',
  };
  res.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, r));
const base = `http://localhost:${server.address().port}`;

const TEAM = {
  teamName: 'Tigers', age: 9, squadSize: 12, skillLevel: 'beginner',
  coachExperience: 'first-time', sessionMinutes: 60, equipment: ['cones'], goals: ['Passing'],
};
const FREE = FREE_TRIAL;

const failures = [];
async function step(name, fn) {
  try {
    await fn();
    console.log(`PASS ${name}`);
  } catch (e) {
    failures.push(name);
    console.log(`FAIL ${name}: ${e.message.split('\n')[0]}`);
  }
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
for (const vp of [
  { name: 'small-320', width: 320, height: 568 },
  { name: 'phone-375', width: 375, height: 667 },
  { name: 'desktop', width: 1280, height: 800 },
]) {
  console.log(`\n== ${vp.name} ==`);
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const external = [];
  page.on('request', (r) => {
    if (!r.url().startsWith(base) && !r.url().startsWith('data:')) external.push(r.url());
  });
  const noHScroll = async () => {
    const over = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    if (over > 0) throw new Error(`horizontal scroll of ${over}px`);
  };
  const seed = (values) =>
    page.evaluate((v) => {
      localStorage.clear();
      for (const [k, val] of Object.entries(v)) localStorage.setItem(k, val);
    }, values);

  await step('subscriptions page shows the options and the coming-soon plan', async () => {
    await page.goto(`${base}/subscribe/`);
    await page.getByRole('heading', { level: 1, name: 'Want more from your AI coach?' }).waitFor();
    await page.getByRole('heading', { name: 'Coach subscription' }).waitFor();
    await page.getByText('Coming soon', { exact: true }).waitFor();
    await page.getByText('Keep more than 5 session plans').waitFor();
    await page.getByText('Longer chats with your AI coach').waitFor();
    await page.getByRole('heading', { name: 'Free trial' }).waitFor();
    const cards = await page.getByRole('heading', { level: 2 }).allInnerTexts();
    if (cards.some((t) => /own AI key/i.test(t))) throw new Error('still offers an own AI key');
    if ((await page.getByText(/paste|Add my AI key/i).count()) > 0) {
      throw new Error('still tells coaches to add a key');
    }
    if ((await page.title()) !== 'Subscriptions — LuchoAI4Coaches') throw new Error('bad title');
    await page.screenshot({ path: `${SHOTS}/subscribe-${vp.name}-page.png`, fullPage: true });
    await noHScroll();
  });

  await step('home FAQ and footer link to the page', async () => {
    await page.goto(`${base}/`);
    await page.getByRole('contentinfo').getByRole('link', { name: 'Subscriptions' }).waitFor();
    await page.getByText('Does it cost anything?').click();
    const link = page.getByRole('link', { name: /See the free and paid options/ });
    await link.click();
    await page.waitForURL(/\/subscribe\/?$/);
  });

  await step('a full saved-plans list offers the subscription', async () => {
    await mockGemini(page, () => JSON.stringify({ weeklyGoal: 'Sixth plan', sessions: [] }));
    const saved = [1, 2, 3, 4, 5].map((n) => ({
      id: `s${n}`, savedAt: '2026-12-01T10:00:00.000Z',
      plan: { weeklyGoal: `Saved ${n}`, sessions: [], generatedAt: '2026-12-01' },
    }));
    await seed({
      luchoai4coaches_provider_config: JSON.stringify(FREE),
      luchoai4coaches_team_profile: JSON.stringify(TEAM),
      luchoai4coaches_saved_plans: JSON.stringify(saved),
    });
    await page.goto(`${base}/training/`);
    await page.getByRole('button', { name: 'Make my plan' }).click();
    await page.getByRole('button', { name: 'Save this plan' }).click();
    const alert = page.getByRole('alert').filter({ hasText: 'You can keep 5 plans' });
    await alert.getByRole('link', { name: /See subscription options/ }).waitFor();
    await alert.scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${SHOTS}/subscribe-${vp.name}-saved-full.png` });
    await noHScroll();
  });

  {
    await step('free plans used up: the training page offers more', async () => {
      await seed({
        luchoai4coaches_provider_config: JSON.stringify(FREE),
        luchoai4coaches_team_profile: JSON.stringify(TEAM),
        luchoai4coaches_free_plans_used: '2',
      });
      await page.goto(`${base}/training/`);
      await page.getByText('No free plans left.', { exact: false }).waitFor();
      await page.getByRole('link', { name: 'Want more?' }).waitFor();
      if (!(await page.getByRole('button', { name: 'Make my plan' }).isDisabled())) {
        throw new Error('make plan should be disabled');
      }
      await page.screenshot({ path: `${SHOTS}/subscribe-${vp.name}-free-plans-out.png` });
      await noHScroll();
    });

    await step('free questions used up: the chat offers more, with no AI call', async () => {
      await seed({
        luchoai4coaches_provider_config: JSON.stringify(FREE),
        luchoai4coaches_team_profile: JSON.stringify(TEAM),
        luchoai4coaches_free_questions_used: '5',
      });
      await page.goto(`${base}/coach/`);
      const box = page.getByRole('textbox');
      await box.fill('How do I warm up nine year olds?');
      await box.press('Enter');
      const alert = page.getByRole('alert').filter({ hasText: 'You have used your free questions' });
      await alert.getByRole('link', { name: /See subscription options/ }).waitFor();
      await page.screenshot({ path: `${SHOTS}/subscribe-${vp.name}-free-questions-out.png` });
      await noHScroll();
      await alert.getByRole('link', { name: /See subscription options/ }).click();
      await page.waitForURL(/\/subscribe\/?$/);
    });
  }

  await step('a fresh visitor sees the free trial, with no field for an AI key', async () => {
    await seed({});
    await page.goto(`${base}/coach/`);
    await page.getByRole('button', { name: 'Start free' }).waitFor();
    if ((await page.locator('input, select').count()) > 0) throw new Error('a key field is back');
    await page.screenshot({ path: `${SHOTS}/subscribe-${vp.name}-start.png` });
    await noHScroll();
  });

  await step('trial used up and data deleted: the start screen still lets the coach in', async () => {
    await seed({
      luchoai4coaches_free_questions_used: '5',
      luchoai4coaches_free_plans_used: '2',
    });
    await page.goto(`${base}/profile/`);
    await page.getByText(/You have used your free questions and plans/).waitFor();
    await page.getByRole('link', { name: 'See subscription options' }).waitFor();
    await page.screenshot({ path: `${SHOTS}/subscribe-${vp.name}-start-used-up.png` });
    await noHScroll();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('heading', { level: 1, name: 'Tell us about your team' }).waitFor();
  });

  await step('no page errors and nothing fetched from other sites', async () => {
    if (errors.length) throw new Error(errors.join(' | '));
    const others = external.filter((u) => !isGeminiRequest(u));
    if (others.length) throw new Error(`contacted ${others.join(', ')}`);
  });
  await context.close();
}

await browser.close();
server.close();
if (failures.length) {
  console.log(`\n${failures.length} step(s) failed`);
  process.exit(1);
}
console.log('\nAll subscription steps passed');
