// End-to-end check of the "scouting videos, coming soon" banner on the home page and the page it
// leads to. Usage: NODE_ENV=production NEXT_PUBLIC_BASE_PATH= npm run build
//        && node e2e/scouting.mjs
// At three screen sizes: the banner sits right under the hero without pushing "Get started" off
// the first screen, its link opens the page without a full reload, the page shows the example
// video (poster only until played, then it plays), the four steps with the consent note under
// them, and its safety section, with no sideways scroll, page errors or requests to other sites.
// Screenshots land in e2e/screenshots. Exits non-zero on any failed step.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const OUT = path.resolve('out');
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
    '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4',
  };
  const type = types[path.extname(file)] ?? 'application/octet-stream';
  // Browsers fetch video in parts, so answer range requests as GitHub Pages does.
  const size = fs.statSync(file).size;
  const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range ?? '');
  if (range) {
    const start = range[1] ? Number(range[1]) : 0;
    const end = range[2] ? Number(range[2]) : size - 1;
    res.writeHead(206, {
      'content-type': type, 'accept-ranges': 'bytes',
      'content-range': `bytes ${start}-${end}/${size}`, 'content-length': end - start + 1,
    });
    fs.createReadStream(file, { start, end }).pipe(res);
    return;
  }
  res.writeHead(200, { 'content-type': type, 'accept-ranges': 'bytes', 'content-length': size });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, r));
const base = `http://localhost:${server.address().port}`;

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
function expect(ok, message) {
  if (!ok) throw new Error(message);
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
    expect(over <= 0, `horizontal scroll of ${over}px`);
  };

  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  const banner = page.getByRole('region', { name: 'Scouting videos for your players' });

  await step('the banner sits right under the hero, and Get started stays on screen', async () => {
    const start = await page.getByRole('link', { name: 'Get started' }).first().boundingBox();
    expect(start && start.y + start.height <= vp.height, 'Get started is below the fold');
    const hero = await page.locator('main > section').first().boundingBox();
    const box = await banner.boundingBox();
    expect(Math.abs(box.y - (hero.y + hero.height)) < 1, 'the banner is not right under the hero');
    await banner.scrollIntoViewIfNeeded();
    await noHScroll();
    await banner.screenshot({ path: `${SHOTS}/scouting-${vp.name}-banner.png` });
  });

  await step('the banner’s link opens the scouting page without a full reload', async () => {
    await page.evaluate(() => {
      window.__sameDocument = true;
    });
    await banner.getByRole('link', { name: /See what’s coming/ }).click();
    await page.waitForURL(/\/scouting\/?$/);
    await page
      .getByRole('heading', { level: 1, name: 'Scouting videos for your players' })
      .waitFor();
    expect(await page.evaluate(() => window.__sameDocument === true), 'the page fully reloaded');
    expect(/Scouting videos — LuchoAI4Coaches/.test(await page.title()), 'wrong tab title');
  });

  await step('the page says coming soon and shows the example video, not yet loaded', async () => {
    await page.getByText('Coming soon', { exact: true }).waitFor();
    const video = page.getByRole('region', { name: 'See an example' }).locator('video');
    expect(await video.isVisible(), 'the example video is not on show');
    const state = await video.evaluate((v) => ({
      preload: v.preload, readyState: v.readyState, poster: v.poster, w: v.clientWidth,
    }));
    expect(state.preload === 'none' && state.readyState === 0, 'the video loaded before play');
    expect(/scouting-example-poster\.webp$/.test(state.poster), 'no poster');
    const poster = await page.evaluate(async (src) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      return img.naturalWidth;
    }, state.poster);
    expect(poster > 0, 'the poster does not load');
    await noHScroll();
    await page.screenshot({ path: `${SHOTS}/scouting-${vp.name}-first-screen.png` });
    await page.screenshot({ path: `${SHOTS}/scouting-${vp.name}-full.png`, fullPage: true });
  });

  await step('pressing play plays the example video', async () => {
    const video = page.getByRole('region', { name: 'See an example' }).locator('video');
    const h264 = await video.evaluate((v) => v.canPlayType('video/mp4; codecs="avc1.640028"'));
    if (!h264) return; // Chromium builds without H.264 can't play it; the poster check stands.
    await video.evaluate((v) => {
      v.muted = true;
      return v.play();
    });
    await page.waitForFunction(
      () => document.querySelector('video')?.currentTime > 1,
      null,
      { timeout: 15000 },
    );
    await video.evaluate((v) => v.pause());
    await video.screenshot({ path: `${SHOTS}/scouting-${vp.name}-playing.png` });
  });

  await step('the four steps read in order, with the consent note under them', async () => {
    const how = page.getByRole('region', { name: 'How it will work' });
    const titles = (await how.getByRole('heading', { level: 3 }).allInnerTexts()).join(' | ');
    expect(
      titles ===
        'Add 1 to 3 short videos | Describe the player | Say what it’s for | Wait for your video',
      `the steps read ${titles}`,
    );
    const note = how.locator('p', { hasText: 'Always make sure you have consent' });
    expect(await note.isVisible(), 'no consent note');
    const text = await note.innerText();
    expect(/parents or carers/.test(text) && /club or brand/.test(text), `the note says ${text}`);
    expect(/takes care of the rest/.test(text), 'the note does not say who does the rest');
    const list = await how.locator('ol').boundingBox();
    const box = await note.boundingBox();
    expect(box.y > list.y + list.height, 'the consent note is not under the steps');
    await how.scrollIntoViewIfNeeded();
    await noHScroll();
    await how.screenshot({ path: `${SHOTS}/scouting-${vp.name}-how-it-works.png` });
  });

  await step('the steps and the safety section are all there', async () => {
    const steps = page.getByRole('region', { name: 'How it will work' }).getByRole('listitem');
    expect((await steps.count()) === 4, `${await steps.count()} steps`);
    const safety = page.getByRole('region', { name: 'Children’s safety comes first' });
    expect(/parent or carer/.test(await safety.innerText()), 'no word on parents’ permission');
  });

  await step('a reload keeps the page', async () => {
    await page.reload({ waitUntil: 'networkidle' });
    await page
      .getByRole('heading', { level: 1, name: 'Scouting videos for your players' })
      .waitFor();
  });

  await step('no page errors and nothing fetched from other sites', async () => {
    expect(!errors.length, errors.join(' | '));
    expect(!external.length, `contacted ${external.join(', ')}`);
  });
  await context.close();
}

await browser.close();
server.close();
if (failures.length) {
  console.log(`\n${failures.length} step(s) failed`);
  process.exit(1);
}
console.log('\nAll scouting steps passed');
