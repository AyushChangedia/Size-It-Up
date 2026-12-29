import assert from 'node:assert/strict';

const SEEN = { introduced: true, sound: false };
const put = (page, key, value) => page.evaluate(([k, v]) => localStorage.setItem(`vastly:${k}`, JSON.stringify(v)), [key, value]);
const get = (page, key) => page.evaluate((k) => JSON.parse(localStorage.getItem(`vastly:${k}`) ?? 'null'), key);
const button = (page, name, exact = true) => page.getByRole('button', { name, exact });

/** Opens the game with the introduction already seen. */
async function home(page, url, settings = SEEN) {
  await page.addInitScript((s) => { if (location.protocol.startsWith('http') && !localStorage.getItem('vastly:settings:v1')) localStorage.setItem('vastly:settings:v1', s); }, JSON.stringify(settings));
  await page.goto(url);
  await page.waitForSelector('.zoom-canvas');
}
const captions = (page) => page.locator('.caption h2').allTextContents();
const reading = (page) => page.locator('.stage-canvas').getAttribute('aria-valuenow').then(Number);
const score = (page) => page.locator('.play-score .count').textContent().then((t) => Number(t.replaceAll(',', '')));
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** Plays one round of any kind and returns what was on the board. */
async function round(page, { keys = 3 } = {}) {
  await page.locator('.stage-canvas[data-phase="guess"], .trick[data-answered="false"]').waitFor();
  if (await page.locator('.trick').count()) {
    const text = await page.locator('.trick h1').textContent();
    await page.locator('.options button').first().click();
    await page.locator('.trick-answer').waitFor();
    return { trick: text };
  }
  const [reference, target] = await captions(page);
  for (let i = 0; i < keys; i++) await page.keyboard.press('Shift+ArrowUp');
  await button(page, 'Submit guess').click();
  await page.locator('.outcome h2').waitFor();
  return { reference, target };
}
const next = (page) => page.locator('.outcome-next .main-button, .trick-next .main-button').click();

/** Starts a given round by storing it as an interrupted game. */
async function stage(page, url, { mode = 'classic', reference, target, start, length = 5, kind = 'size' }) {
  await put(page, 'session:v1', { mode, categories: [], length, rounds: [{ kind, reference, target, start }], gaps: [], finished: false });
  await page.goto('about:blank');
  await page.goto(`${url}#play`);
  await page.locator('.stage-canvas').waitFor();
}

/**
 * What is really painted, in CSS pixels: for the thing on the left and the one on the right, how far its picture reaches within
 * the box the game gives it, how much spills over, and the number of pixels. Tiny things are looked for under their magnifier.
 */
const shapes = async (page) => {
  await page.locator('.stage-canvas[data-waiting="0"]').waitFor();
  return page.evaluate(() => {
    const c = document.querySelector('.stage-canvas');
    const ratio = c.width / c.clientWidth;
    const [lens, ground] = [Number(c.dataset.lens), Number(c.dataset.ground)];
    const copy = Object.assign(document.createElement('canvas'), { width: c.width, height: c.height }).getContext('2d', { willReadFrequently: true });
    copy.drawImage(c, 0, 0);
    const { data, width } = copy.getImageData(0, 0, c.width, c.height);
    // Brighter than board and grid. The yellow of frame and grip does not count.
    const ink = (x, y) => { const i = (y * width + x) * 4; const [r, g, b] = [data[i], data[i + 1], data[i + 2]]; return Math.max(r, g, b) > 44 && !(g > 60 && b < g * 0.5); };
    return JSON.parse(c.dataset.boxes).map(([x, y, w, h]) => {
      const tiny = Math.max(w, h) < 26;
      const area = tiny ? [x + w / 2 - lens * 0.7, ground - lens * 3.2, x + w / 2 + lens * 0.7, ground - lens * 1.2] : [x, y, x + w, Math.min(y + h, ground - 1)];
      const [x0, y0, x1, y1] = area.map((v) => Math.round(v * ratio));
      const e = { box: { x, y, w, h }, tiny, n: 0, left: 1e9, top: 1e9, right: -1, bottom: -1 };
      for (let q = Math.max(0, y0); q < y1; q++) for (let p = Math.max(0, x0); p < Math.min(width, x1); p++) {
        if (!ink(p, q)) continue;
        e.n++;
        e.left = Math.min(e.left, p); e.right = Math.max(e.right, p + 1); e.top = Math.min(e.top, q); e.bottom = Math.max(e.bottom, q + 1);
      }
      // Rulers and labels touch the lines just outside the box here and there; a picture that is too large would cover much of them.
      const line = (fixed, from, to, upright) => { let n = 0; for (let v = from; v < to; v++) if (upright ? ink(fixed, v) : ink(v, fixed)) n++; return n / (to - from); };
      const out = Math.round(2 * ratio);
      const spill = Math.max(line(y0 - out, x0, x1, false), line(x0 - out, y0, y1, true), line(x1 + out, y0, y1, true));
      for (const k of ['left', 'top', 'right', 'bottom']) e[k] /= ratio;
      return { ...e, spill, w: e.right - e.left, h: e.bottom - e.top };
    });
  });
};

export const tests = [
  {
    name: 'classic game from start to finish', on: ['desktop', 'phone'], motion: true,
    async run({ page, url, shot }) {
      await page.goto(url);
      await button(page, 'Play Classic').click();
      await page.getByRole('heading', { name: 'How to play' }).waitFor();
      await page.waitForTimeout(400);
      await shot('01-tutorial');
      await button(page, 'Start playing').click();
      const seen = new Set();
      let total = 0;
      for (let i = 1; i <= 5; i++) {
        await page.getByText(`Round ${i} of 5`).first().waitFor();
        await page.waitForTimeout(500);
        if (i === 1) await shot('02-round');
        const { reference, target } = await round(page, { keys: i });
        for (const n of [reference, target]) { assert(!seen.has(n), `${n} came up twice`); seen.add(n); }
        const points = Number((await page.locator('.outcome .points').textContent()).replace(/\D/g, ''));
        await page.waitForTimeout(900);
        const shown = Number((await page.locator('.outcome .points .count').textContent()).replace(/\D/g, ''));
        assert(shown >= points && shown <= 1000, `points ${shown}`);
        total += shown;
        assert.equal(await score(page), total, 'the score adds up');
        if (i === 1) await shot('03-result');
        const label = await page.locator('.outcome-next .main-button').textContent();
        assert.equal(label, i === 5 ? 'See results' : 'Next round');
        await next(page);
      }
      await page.locator('.results h1').waitFor();
      await page.waitForTimeout(1500);
      await shot('04-final');
      assert.equal(Number((await page.locator('.results h1 .count').textContent()).replace(/\D/g, '')), total);
      assert.equal(await page.locator('.recap li').count(), 5);
      const correct = Number(await page.locator('.tally dd').first().textContent());
      assert(correct >= 0 && correct <= 5);
      // Play again: a new game, and nothing from the first game's pairs.
      const before = (await get(page, 'history:v1'));
      await button(page, 'Play again').click();
      await page.getByText('Round 1 of 5').first().waitFor();
      assert.equal(await score(page), 0, 'a new game starts at zero');
      assert.notDeepEqual(await get(page, 'history:v1'), before);
    },
  },
  {
    name: 'mouse, wheel, keys, buttons, ruler and typing',
    async run({ page, url }) {
      await home(page, url);
      await stage(page, url, { reference: 'house-cat', target: 'giraffe', start: 0.4 });
      const box = await page.locator('.stage-canvas').boundingBox();
      const mid = [box.x + box.width * 0.55, box.y + box.height * 0.5];
      let last = await reading(page);
      const grew = async (what, dir = 1) => {
        await page.waitForTimeout(60);
        const now = await reading(page);
        assert(Math.sign(now - last) === dir, `${what}: ${last} to ${now}`);
        last = now;
      };
      const drag = async (dx, dy) => {
        await page.mouse.move(...mid);
        await page.mouse.down();
        await page.mouse.move(mid[0] + dx, mid[1] + dy, { steps: 6 });
        await page.mouse.up();
      };
      await drag(60, -40); await grew('drag up and right');
      await drag(-40, 30); await grew('drag down and left', -1);
      const [gx, gy] = (await page.locator('.stage-canvas').getAttribute('data-grip')).split(',').map(Number);
      await page.mouse.move(box.x + gx, box.y + gy);
      await page.mouse.down();
      await page.mouse.move(box.x + gx + 30, box.y + gy - 45, { steps: 5 });
      await page.mouse.up();
      await grew('corner handle');
      await page.mouse.move(...mid);
      await page.mouse.wheel(0, -200); await grew('wheel up');
      await page.mouse.wheel(0, 200); await grew('wheel down', -1);
      await page.keyboard.press('ArrowUp'); await grew('arrow up');
      await page.keyboard.press('ArrowLeft'); await grew('arrow left', -1);
      await page.keyboard.press('PageUp'); await grew('page up');
      await button(page, 'Bigger').click(); await grew('bigger');
      await button(page, 'Smaller').click(); await grew('smaller', -1);
      await button(page, 'Bigger').focus();
      await page.keyboard.press('Enter'); await grew('bigger with the keyboard');
      const held = await button(page, 'Bigger').boundingBox();
      await page.mouse.move(held.x + 20, held.y + 20);
      await page.mouse.down(); await page.waitForTimeout(500); await page.mouse.up();
      const step = (await reading(page)) - last;
      assert(step > 0.1, `holding the button moves on: ${step}`);
      last = await reading(page);
      await page.waitForTimeout(200);
      assert.equal(await reading(page), last, 'it stops when the button is released');
      const dial = await page.locator('.dial-canvas').boundingBox();
      await page.mouse.move(dial.x + dial.width / 2, dial.y + 20);
      await page.mouse.down();
      await page.mouse.move(dial.x + dial.width / 2 - 132, dial.y + 20, { steps: 8 });
      await page.waitForTimeout(120);
      await page.mouse.up();
      const slid = (await reading(page)) - last;
      assert(Math.abs(slid - 1) < 0.02, `132 pixels on the ruler are one power of ten: ${slid}`);
      last = await reading(page);
      await page.locator('.caption.yours button.value').click();
      await page.fill('#exact-size', '5,2');
      await page.selectOption('#exact-unit', 'm');
      await button(page, 'Set size').click();
      assert(Math.abs((await reading(page)) - Math.log10(5.2)) < 0.006, 'typed size');
      assert.match(await page.locator('.caption.yours .value').textContent(), /^5\.2 m/);
      // Enter submits, and the size is locked from then on.
      await page.locator('.stage-canvas').focus();
      await page.keyboard.press('Enter');
      await page.locator('.outcome h2').waitFor();
      last = await reading(page);
      await page.keyboard.press('PageUp');
      await page.mouse.move(...mid); await page.mouse.wheel(0, -300);
      await page.waitForTimeout(100);
      assert.equal(await reading(page), last, 'the guess is locked');
      assert.equal(await page.locator('.outcome h2').textContent(), '4% too tall');
      await page.keyboard.press('Enter');
      await page.getByText('Round 2 of 5').first().waitFor();
    },
  },
  {
    name: 'touch: dragging, pinching and no accidental scrolling', on: ['phone'],
    async run({ page, context, url }) {
      await home(page, url);
      await stage(page, url, { reference: 'house-cat', target: 'giraffe', start: 0.4 });
      const cdp = await context.newCDPSession(page);
      const box = await page.locator('.stage-canvas').boundingBox();
      const [cx, cy] = [box.x + box.width / 2, box.y + box.height * 0.6];
      const touch = (type, ...points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y], id) => ({ x, y, id })) });
      let last = await reading(page);
      await touch('touchStart', [cx, cy]);
      for (let i = 1; i <= 8; i++) await touch('touchMove', [cx + i * 5, cy - i * 9]);
      await touch('touchEnd');
      await page.waitForTimeout(80);
      let now = await reading(page);
      assert(now > last + 0.05, `one finger: ${last} to ${now}`);
      last = now;
      await touch('touchStart', [cx - 30, cy], [cx + 30, cy]);
      for (let i = 1; i <= 8; i++) await touch('touchMove', [cx - 30 - i * 6, cy], [cx + 30 + i * 6, cy]);
      await touch('touchEnd');
      await page.waitForTimeout(80);
      now = await reading(page);
      assert(now > last + 0.2, `pinching: ${last} to ${now}`);
      assert.deepEqual(await page.evaluate(() => [scrollX, scrollY]), [0, 0], 'the page stays put');
      // Pushing against the edge keeps growing.
      last = now;
      await touch('touchStart', [cx, cy]);
      for (let i = 1; i <= 10; i++) await touch('touchMove', [cx + i, Math.max(box.y + 8, cy - i * 34)]);
      await page.waitForTimeout(900);
      const held = await reading(page);
      await touch('touchEnd');
      assert(held > last + 0.8, `holding at the edge: ${last} to ${held}`);
      for (const b of await page.locator('.round button:visible, .play-bar button:visible').all()) {
        const r = await b.boundingBox();
        assert(r.height >= 33 && r.width >= 40, `${await b.textContent()} is large enough to touch: ${r.width} by ${r.height}`);
      }
      await button(page, 'Submit guess').tap();
      await page.locator('.outcome h2').waitFor();
      await button(page, 'Next round').tap();
      await page.getByText('Round 2 of 5').first().waitFor();
    },
  },
  {
    name: 'the reveal can be skipped with a key, a click or a tap', on: ['desktop', 'phone'], motion: true,
    async run({ page, url, screen }) {
      await home(page, url);
      const phase = () => page.locator('.round').getAttribute('data-phase');
      const enter = () => page.keyboard.press('Enter');
      const middle = async () => { const b = await page.locator('.stage-canvas').boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
      const tap = async () => page.touchscreen.tap(...await middle());
      const click = async () => page.mouse.click(...await middle());
      for (const skip of screen === 'phone' ? [tap] : [enter, click]) {
        await stage(page, url, { reference: 'house-cat', target: 'earth', start: 0.4 });
        await page.waitForTimeout(500);
        await enter();
        assert.equal(await phase(), 'reveal');
        const from = Date.now();
        await skip();
        await page.waitForFunction(() => document.querySelector('.round').dataset.phase === 'done');
        assert(Date.now() - from < 700, `skipped after ${Date.now() - from} ms`);
        assert(Math.abs((await reading(page)) - Math.log10(0.4)) < 0.006, 'the guess stays as it was');
        await page.locator('.outcome h2').waitFor();
      }
    },
  },
  {
    name: 'extreme scale', on: ['desktop', 'phone'],
    async run({ page, url, byName, shot }) {
      await home(page, url);
      await page.locator('.mode-extreme').click();
      for (let i = 1; i <= 5; i++) {
        await page.locator('.stage-canvas[data-phase="guess"]').waitFor();
        const before = await shapes(page);
        const { reference, target } = await round(page);
        const [a, b] = [byName.get(reference), byName.get(target)];
        assert(Math.abs(Math.log10(a.meters / b.meters)) > 5 - 1e-9, `${reference} and ${target} are far apart`);
        for (const [when, [r, t]] of [['guess', before], ['result', await shapes(page)]]) assert(r.n > 60 && t.n > 60, `${reference} and ${target} both stay visible with the ${when}: ${r.n}, ${t.n}`);
        if (i < 3) await shot(`05-extreme-${i}`);
        await next(page);
      }
      await page.locator('.results h1').waitFor();
    },
  },
  {
    name: 'challenge with a trick question and hidden reading',
    async run({ page, url, shot }) {
      await home(page, url);
      await page.locator('.mode-challenge').click();
      let tricks = 0;
      for (let i = 1; i <= 5; i++) {
        if (await page.locator('.stage-canvas').count()) {
          assert.equal(await page.locator('.caption.yours .value').textContent(), 'Your call', 'no reading in Challenge');
          assert.equal(await page.locator('.stage-canvas').getAttribute('aria-valuetext'), 'hidden in Challenge');
        }
        const r = await round(page);
        if (r.trick) {
          tricks++;
          assert.equal(await page.locator('.options .right').count(), 1);
          assert.equal(await page.locator('.options button:enabled').count(), 0, 'one answer only');
          await shot('06-trick');
        }
        await next(page);
      }
      assert.equal(tricks, 1);
      await page.locator('.results h1').waitFor();
    },
  },
  {
    name: 'category mode keeps to the chosen categories', on: ['desktop', 'phone'],
    async run({ page, url, byName, shot }) {
      await home(page, url);
      await page.locator('.mode-category').click();
      assert(await button(page, 'Start game').isDisabled(), 'nothing chosen yet');
      await page.locator('.category-grid button', { hasText: 'Space' }).click();
      await page.locator('.category-grid button', { hasText: 'Animals' }).click();
      await shot('07-categories');
      await button(page, 'Start game').click();
      for (let i = 1; i <= 5; i++) {
        const { reference, target } = await round(page);
        for (const n of [reference, target]) assert(['space', 'animals'].includes(byName.get(n).category), `${n} belongs to a chosen category`);
        await next(page);
      }
      await page.getByText('Category: Animals, Space').or(page.getByText('Category: Space, Animals')).waitFor();
    },
  },
  {
    name: 'weigh-in compares mass and says so', on: ['desktop', 'phone'],
    async run({ page, url, byName, shot }) {
      await home(page, url);
      await page.locator('.mode-weigh').click();
      for (let i = 1; i <= 5; i++) {
        await page.locator('.stage-canvas').waitFor();
        assert.equal(await page.locator('.ask strong').textContent(), 'How heavy is it?');
        assert.deepEqual(await page.locator('.caption .what').allTextContents(), ['Mass', 'Mass']);
        const { target } = await round(page);
        assert(byName.get(target).kg > 0);
        assert.match(await page.locator('.outcome dl').textContent(), /Actual mass(about )?[\d.,]+ (µg|mg|g|kg|(million |billion )?tonnes?)$/);
        if (i === 1) await shot('08-weigh');
        await next(page);
      }
    },
  },
  {
    name: 'endless goes on without repeats until it is finished',
    async run({ page, url }) {
      await home(page, url);
      await page.locator('.mode-endless').click();
      const seen = new Set();
      for (let i = 1; i <= 30; i++) {
        const r = await round(page, { keys: 1 });
        for (const n of r.trick ? [r.trick] : [r.reference, r.target]) { assert(!seen.has(n), `${n} came up twice`); seen.add(n); }
        await next(page);
      }
      await page.getByText('Round 31').first().waitFor();
      await button(page, 'Finish').click();
      await page.locator('.results h1').waitFor();
      assert.equal(await page.locator('.recap li').count(), 30);
    },
  },
  {
    name: 'longer games', async run({ page, url }) {
      await home(page, url);
      await page.locator('.hero .segments label', { hasText: '10' }).click();
      await button(page, 'Play Classic').click();
      await page.getByText('Round 1 of 10').first().waitFor();
      for (let i = 1; i <= 10; i++) { await round(page, { keys: 1 }); await next(page); }
      assert.equal(await page.locator('.recap li').count(), 10);
    },
  },
  {
    name: 'an interrupted game and the history survive a reload',
    async run({ page, url }) {
      await home(page, url);
      await button(page, 'Play Classic').click();
      await round(page);
      await next(page);
      await page.getByText('Round 2 of 5').first().waitFor();
      const names = await captions(page);
      const points = await score(page);
      await page.reload();
      await page.locator('.stage-canvas').waitFor();
      assert.deepEqual(await captions(page), names, 'the same round after a reload');
      assert.equal(await score(page), points);
      await page.locator('.play-bar .icon-button').first().click();
      await button(page, 'Continue Classic, round 2').click();
      assert.deepEqual(await captions(page), names);
      // The browser's back button leaves the game without losing it.
      await page.goBack();
      await button(page, 'Continue Classic, round 2').waitFor();
      await page.goForward();
      await page.locator('.stage-canvas').waitFor();
      assert.deepEqual(await captions(page), names);
      const { pairs } = await page.evaluate(() => ({ pairs: localStorage.getItem('vastly:history:v1')?.length ?? 0 }));
      assert(pairs > 0, 'seen pairs are stored');
    },
  },
  {
    name: 'settings: units, sound and clearing the history', on: ['desktop', 'phone'],
    async run({ page, url }) {
      await home(page, url);
      await stage(page, url, { reference: 'eiffel-tower', target: 'giraffe', start: 200 });
      assert.match((await page.locator('.caption .value').allTextContents()).join(' '), /330 m.*200 m/);
      await page.locator('.play-bar .icon-button').first().click();
      await page.locator('.hero-nav [aria-label="Settings"]').click();
      await page.getByRole('radio', { name: 'Imperial' }).check();
      await page.getByRole('switch').click();
      assert.equal((await get(page, 'settings:v1')).system, 'imperial');
      assert.equal((await get(page, 'settings:v1')).sound, true);
      await page.keyboard.press('Escape');
      await button(page, 'Continue Classic, round 1').click();
      assert.match((await page.locator('.caption .value').allTextContents()).join(' '), /1,083 ft.*656 ft/);
      await page.locator('.play-bar [aria-label="Mute"]').click();
      assert.equal((await get(page, 'settings:v1')).sound, false);
      await round(page);
      await next(page);
      await page.locator('.play-bar .icon-button').first().click();
      await page.locator('.hero-nav [aria-label="Settings"]').click();
      await button(page, 'Clear history').click();
      await page.getByText('They may then come up again').waitFor();
      await button(page, 'Keep it').click();
      await page.getByText('will not come up again').waitFor();
      await button(page, 'Clear history').click();
      await page.locator('.danger-button').click();
      await page.getByText('Your history is empty').waitFor();
      await button(page, 'Close').click();
      assert.equal(await page.locator('dialog').count(), 0);
    },
  },
  {
    name: 'when every pair was seen, the game says so and offers a reset', on: ['desktop', 'phone'],
    async run({ page, url, shot }) {
      await home(page, url);
      await put(page, 'session:v1', { mode: 'classic', categories: [], length: 5, rounds: [{ kind: 'size', reference: 'giraffe', target: 'house-cat', start: 1, guess: 0.5, score: { ratio: 1.09, accuracy: 90, points: 900, tier: 'great' } }], gaps: [], finished: false, exhausted: 'history' });
      await page.goto('about:blank');
      await page.goto(`${url}#play`);
      await page.getByRole('heading', { name: 'You have seen every pair here' }).waitFor();
      await shot('09-exhausted');
      await button(page, 'Clear history and go on').click();
      await page.getByText('Round 2 of 5').first().waitFor();
      await page.locator('.stage-canvas').waitFor();
    },
  },
  {
    name: 'library: search, categories, sorting and details', on: ['desktop', 'phone'],
    async run({ page, url, objects, shot }) {
      await home(page, url);
      await page.fill('#home-search', 'giraffe');
      await button(page, 'Search library').click();
      await page.locator('.things a').first().waitFor();
      assert.match(await page.locator('.things a').first().textContent(), /Giraffe/);
      await page.fill('#library-search', '');
      await page.getByText(`${objects.length.toLocaleString('en-US')} things`).waitFor();
      const first = async () => page.locator('.things a strong').first().textContent();
      const sorted = [...objects].sort((a, b) => a.meters - b.meters);
      assert.equal(await first(), sorted[0].name);
      await page.selectOption('#library-order', 'large');
      await page.waitForFunction((n) => document.querySelector('.things a strong')?.textContent === n, sorted.at(-1).name);
      for (const [label, id] of [['Animals', 'animals'], ['Space', 'space'], ['Curiosities', 'oddities']]) {
        await page.locator('.chips button', { hasText: label }).click();
        await page.getByText(`${objects.filter((o) => o.category === id).length} things`).waitFor();
      }
      await shot('10-library');
      await page.locator('.chips button', { hasText: 'No size at all' }).click();
      await page.locator('.things button', { hasText: 'The Big Bang' }).click();
      await page.getByRole('heading', { name: 'The Big Bang' }).waitFor();
      await page.keyboard.press('Escape');
      await page.locator('.chips button', { hasText: 'Everything' }).click();
      await page.fill('#library-search', 'zzzz');
      await page.getByText('Nothing here by that name').waitFor();
      await button(page, 'Show everything').click();
      // Scrolling loads the rest.
      const before = await page.locator('.things li').count();
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForFunction((n) => document.querySelectorAll('.things li').length > n, before);
      // A direct link to one thing, with sources.
      await page.goto(`${url}#thing-blue-whale`);
      await page.getByRole('heading', { name: 'Blue whale' }).waitFor();
      await shot('11-thing');
      assert(await page.locator('.thing-dialog .sources a').count() >= 1);
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => location.hash === '#library');
      await page.goto(`${url}#thing-does-not-exist`);
      await page.waitForFunction(() => location.hash === '#library');
      assert.equal(await overflow(page), 0);
    },
  },
  {
    name: 'every button of the home screen', on: ['desktop', 'phone'],
    async run({ page, url }) {
      await home(page, url);
      assert.equal(await overflow(page), 0);
      for (const [name, title] of [['How to play', 'How to play'], ['Credits and sources', 'Credits and sources'], ['Settings', 'Settings']]) {
        for (const b of await page.getByRole('button', { name, exact: true }).all()) {
          await b.click();
          await page.getByRole('dialog').getByRole('heading', { name: title }).waitFor();
          await button(page, 'Close').click();
          await page.locator('dialog').waitFor({ state: 'detached' });
        }
      }
      await page.locator('.hero-nav button', { hasText: 'Library' }).click();
      await page.getByRole('heading', { name: 'Library' }).waitFor();
      await button(page, 'Home').click();
      for (const m of ['endless', 'extreme', 'challenge', 'weigh']) {
        await page.locator(`.mode-${m}`).click();
        await page.locator('.play').waitFor();
        await page.locator('.play-bar .icon-button').first().click();
        await page.locator('.home').waitFor();
      }
    },
  },
  {
    name: 'both shapes keep their true proportions on the board', on: ['desktop', 'phone'],
    async run({ page, url, byId }) {
      await home(page, url);
      // These fill their measured stretch, so pixels can be compared with metres.
      for (const [a, b] of [['earth', 'the-moon'], ['jupiter', 'neptune'], ['basketball', 'football'], ['us-penny', 'golf-ball'], ['the-moon', 'algeria'], ['giraffe', 'average-man'], ['eiffel-tower', 'burj-khalifa'], ['london-double-decker-bus', 'blue-whale'], ['titanic', 'eiffel-tower']]) {
        const pair = [byId.get(a), byId.get(b)];
        const wanted = pair[1].meters / pair[0].meters;
        const side = (o) => (o.dimension === 'height' ? 'h' : 'w');
        await stage(page, url, { reference: a, target: b, start: pair[1].meters });
        const seen = await shapes(page);
        seen.forEach((s, i) => {
          const { box } = s;
          assert(s[side(pair[i])] > 40, `${pair[i].name} is large enough to measure`);
          const off = [s.left - box.x, s.top - box.y, box.x + box.w - s.right, box.y + box.h - s.bottom];
          // A hair-thin spire or a black shoe is too faint to be counted, hence the small allowance.
          assert(off.every((d) => Math.abs(d) < 2 + Math.max(box.w, box.h) * 0.03), `${pair[i].name} fills its place on the board: ${off.map((d) => d.toFixed(1))}`);
          assert(s.spill < 0.12, `${pair[i].name} stays within its place: ${s.spill.toFixed(2)}`);
        });
        const ratio = seen[1][side(pair[1])] / seen[0][side(pair[0])];
        assert(Math.abs(ratio / wanted - 1) < 0.05, `${b} next to ${a}: ${ratio.toFixed(3)} on screen, ${wanted.toFixed(3)} in reality`);
        // After a wrong guess the result shows the true sizes again.
        await round(page, { keys: 2 });
        const [r, t] = (await shapes(page)).map((s, i) => s.box[side(pair[i])]);
        assert(Math.abs(t / r / wanted - 1) < 0.01, `${b} next to ${a} in the result: ${(t / r).toFixed(3)}, ${wanted.toFixed(3)} in reality`);
      }
    },
  },
  {
    name: 'pictures appear without background workers', on: ['phone'],
    async run({ page, url, shot }) {
      await page.addInitScript(() => { delete window.Worker; });
      await home(page, url);
      await page.locator('.mode-endless').scrollIntoViewIfNeeded();
      // The last one, the whale, lies beyond the edge of a phone.
      await page.waitForFunction(() => document.querySelectorAll('.mode-endless .picture[data-shown]').length === 4);
      await stage(page, url, { reference: 'house-cat', target: 'giraffe', start: 2 });
      const [cat, giraffe] = await shapes(page);
      assert(cat.n > 300 && giraffe.n > 3000, `both are painted: ${cat.n}, ${giraffe.n}`);
      await shot('13-without-workers');
    },
  },
  {
    name: 'pictures appear when the browser hides pixels from pages',
    async run({ page, url, shot }) {
      await page.addInitScript(() => {
        delete window.Worker;
        const { getImageData } = CanvasRenderingContext2D.prototype;
        // Only canvases outside the page are falsified, so that the test itself can still read the board.
        CanvasRenderingContext2D.prototype.getImageData = function (...at) {
          const d = getImageData.apply(this, at);
          if (!this.canvas.isConnected) for (let i = 0; i < d.data.length; i++) d.data[i] = (i * 73) % 256;
          return d;
        };
      });
      await home(page, url);
      await stage(page, url, { reference: 'house-cat', target: 'giraffe', start: 2 });
      const [cat, giraffe] = await shapes(page);
      assert(cat.n > 300 && giraffe.n > 3000, `both are painted: ${cat.n}, ${giraffe.n}`);
      assert([giraffe.left - giraffe.box.x, giraffe.top - giraffe.box.y].every((d) => Math.abs(d) < 2.4), 'and in the right place');
      await shot('14-hidden-pixels');
    },
  },
  {
    name: 'a wild guess is revealed without heavy drawing', motion: true,
    async run({ page, url }) {
      // Counts the pixels copied from one hidden canvas to another: that is how the outline of the guess is made.
      await page.addInitScript(() => {
        const draw = CanvasRenderingContext2D.prototype.drawImage;
        window.copied = 0;
        CanvasRenderingContext2D.prototype.drawImage = function (image, ...at) {
          if (image instanceof HTMLCanvasElement && at.length === 2) window.copied += image.width * image.height;
          return draw.call(this, image, ...at);
        };
      });
      await home(page, url);
      await stage(page, url, { reference: 'buckingham-palace', target: 'baby-cot', start: 513 });
      await page.locator('.stage-canvas[data-waiting="0"]').waitFor();
      await page.evaluate(() => { window.copied = 0; });
      await round(page, { keys: 0 });
      await page.waitForTimeout(800);
      const millions = await page.evaluate(() => window.copied / 1e6);
      assert(millions > 1 && millions < 250, `${Math.round(millions)} million pixels copied for the outline of the guess`);
    },
  },
  {
    name: 'start page has room for its text at every width',
    async run({ page, url, shot }) {
      await home(page, url);
      for (const [w, h] of [[320, 568], [390, 844], [768, 1024], [1024, 768], [1299, 800], [1300, 800], [1536, 730], [1707, 960], [1920, 950], [2560, 1300], [3840, 2000]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.waitForFunction((width) => innerWidth === width, w);
        await page.evaluate(() => document.fonts.ready.then(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))));
        const at = `at ${w} by ${h}`;
        const lines = (sel) => page.locator(sel).evaluate((e) => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)));
        for (const [sel, most] of [['.tagline', 2], ['.hero .lead', 4]]) {
          const n = await lines(sel);
          assert(n <= most, `${sel} takes ${n} lines ${at}`);
        }
        const cut = await page.locator('.hero-actions').evaluate((box) => [...box.querySelectorAll('button')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent));
        assert.deepEqual(cut, [], `buttons cut off ${at}`);
        assert.equal(await overflow(page), 0, `no sideways scrolling ${at}`);
        await shot(`12-home-${w}`);
      }
    },
  },
  {
    name: 'fits every screen',
    async run({ page, url, shot }) {
      await home(page, url);
      for (const [w, h] of [[320, 568], [360, 640], [412, 915], [768, 1024], [844, 390], [900, 600], [1024, 700], [1920, 1080]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.goto(url);
        assert.equal(await overflow(page), 0, `home at ${w} by ${h}`);
        await stage(page, url, { reference: 'african-bush-elephant', target: 'statue-of-liberty-with-its-pedestal', start: 1.4 });
        await page.waitForTimeout(250);
        const inside = async (sel) => {
          const r = await page.locator(sel).boundingBox();
          assert(r && r.x >= -0.5 && r.y >= -0.5 && r.x + r.width <= w + 0.5 && r.y + r.height <= h + 0.5, `${sel} is on screen at ${w} by ${h}: ${JSON.stringify(r)}`);
          return r;
        };
        for (const s of ['.play-score', '.knobs .main-button', '.dial-canvas', '.caption.yours .value', '.caption.known .value']) await inside(s);
        const board = await inside('.stage-canvas');
        assert(board.height >= h * 0.28, `room for the board at ${w} by ${h}: ${board.height}`);
        await shot(`12-fit-${w}x${h}-guess`);
        await round(page);
        await page.waitForTimeout(500);
        await inside('.outcome-next .main-button');
        await inside('.outcome h2');
        assert((await inside('.stage-canvas')).height >= Math.max(150, h * 0.3), 'the board stays visible with the result');
        assert.equal(await overflow(page), 0, `result at ${w} by ${h}`);
        await shot(`12-fit-${w}x${h}-result`);
      }
    },
  },
  {
    name: 'works without storage',
    async run({ page, url }) {
      await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }));
      await page.goto(url);
      await button(page, 'Play Classic').click();
      await button(page, 'Start playing').click();
      for (let i = 0; i < 5; i++) { await round(page); await next(page); }
      await page.locator('.results h1').waitFor();
    },
  },
];
