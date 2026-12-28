/**
 * Plays the built game in a real browser: npm run build && npm run test:e2e
 * Options: a word from a test's name runs only that test, --shots <folder> keeps screenshots.
 */
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { availableParallelism } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { preview } from 'vite';
import { tests } from './tests.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const at = args.indexOf('--shots');
const shots = at >= 0 ? resolve(args.splice(at, 2)[1]) : undefined;
const only = args.find((a) => !a.startsWith('--'));

async function playwright() {
  for (const from of [import.meta.url, `${process.execPath}/../../lib/node_modules/`, '/usr/lib/node_modules/']) {
    try { return createRequire(from)('playwright'); } catch { /* try the next place */ }
  }
  console.error('Playwright is needed for these tests. Install it once with:\n  npm install --no-save playwright && npx playwright install chromium');
  process.exit(2);
}
if (!existsSync(`${root}/dist/index.html`)) { console.error('Nothing to test yet. Run "npm run build" first.'); process.exit(2); }
if (shots) mkdirSync(shots, { recursive: true });

const { chromium } = await playwright();
const server = await preview({ root, preview: { port: 0, host: '127.0.0.1' }, logLevel: 'error' });
const { port } = server.httpServer.address();
const browser = await chromium.launch();
const objects = JSON.parse(readFileSync(`${root}/src/generated/objects.json`, 'utf8'));
const world = { url: `http://127.0.0.1:${port}/`, objects, byName: new Map(objects.map((o) => [o.name, o])), byId: new Map(objects.map((o) => [o.id, o])) };

const SCREENS = {
  desktop: { viewport: { width: 1366, height: 768 } },
  phone: { viewport: { width: 390, height: 720 }, hasTouch: true, isMobile: true },
};
// Those with real animations take longest, so they go first.
const queue = tests.filter((t) => !only || t.name.includes(only)).flatMap((t) => (t.on ?? ['desktop']).map((screen) => ({ ...t, screen }))).sort((a, b) => Number(!!b.motion) - Number(!!a.motion));
const failed = [];
let count = 0;

async function work() {
  for (let t = queue.shift(); t; t = queue.shift()) {
    const label = `${t.name} (${t.screen})`;
    const context = await browser.newContext({ ...SCREENS[t.screen], reducedMotion: t.motion ? 'no-preference' : 'reduce', ...t.context });
    // One painter in the background for each page: many pages run at the same time here.
    await context.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 2 }));
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const problems = [];
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && problems.push(m.text()));
    const started = Date.now();
    try {
      await t.run({ page, context, screen: t.screen, ...world, shot: (name) => shots && page.screenshot({ path: `${shots}/${name}-${t.screen}.png` }) });
      if (problems.length) throw new Error(`the browser reported: ${problems.join(' | ')}`);
      console.log(`  ok    ${label}  ${((Date.now() - started) / 1000).toFixed(1)} s`);
    } catch (e) {
      failed.push(label);
      console.log(`  FAIL  ${label}\n        ${String(e.stack ?? e).split('\n').slice(0, 6).join('\n        ')}`);
      if (shots) await page.screenshot({ path: `${shots}/FAILED-${t.name.replace(/\W+/g, '-')}-${t.screen}.png` }).catch(() => {});
    }
    count++;
    await context.close();
  }
}
// The tests mostly wait for animations, so a few more of them than processors can run side by side.
await Promise.all(Array.from({ length: Math.max(3, Math.round(1.5 * availableParallelism())) }, work));
await browser.close();
await new Promise((done) => server.httpServer.close(done));
console.log(failed.length ? `\n${failed.length} of ${count} failed: ${failed.join(', ')}` : `\nAll ${count} passed`);
process.exit(failed.length ? 1 : 0);
