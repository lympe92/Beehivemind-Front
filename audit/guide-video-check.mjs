/* The videos the "Getting started" guide offers (brief WATCH-IN-GUIDE-2026-12-25):
   the tour's row above the tutorials, "Watch the video" inside one, and on a
   phone the bar's third button. Each opens the player, which starts at once;
   the guide steps aside whole while it is open and comes back after it.
   Usage: dev server on 4321 (`PORT` overrides), then `node guide-video-check.mjs`.
   `SHOTS=<folder>` also saves a picture of each state. */
import puppeteer from 'puppeteer-core';
import path from 'node:path';
import { mock, ONBOARDING_SUMMARY, TEAM_SUMMARY } from './mocks.mjs';

const BASE = `http://localhost:${process.env.PORT || 4321}`;
const API = 'http://localhost:8000/api/';
const GUIDE = { onboarding: 'active', onboarding_progress: { seen: ['wizard'], panel: 'open' } };
// A new account: nothing recorded, the guide open.
Object.assign(ONBOARDING_SUMMARY, { apiaries: 0, beehives: 0, inspections: 0, feedings: 0, harvests: 0, treatment_types: 0, treatment_sessions: 0, treatment_doses_done: 0, costs: 0, cost_categories: 0, team_members: 0, pending_invitations: 0 }, GUIDE);
const USER = { id: 10, name: 'Nikos', surname: 'Lymperis', email: 'nikos@beehivemind.tech', role: 'user', country: 'Greece', unit: 'kg', show_hints: true, two_factor_enabled: false, has_password: true, ...GUIDE, team: TEAM_SUMMARY };
const SEED = {
  auth: { token: null, loading: false, error: null, twoFactorToken: null, twoFactorPending: null, pendingUser: null, pendingToken: null, retryAfterMinutes: null, user: USER },
  employeeAuth: { token: null, loading: false, error: null, twoFactorToken: null, twoFactorStep: null, employee: null },
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--autoplay-policy=document-user-activation-required'] });
let failed = false;
const check = (ok, what) => { if (!ok) failed = true; console.log(`${ok ? 'OK  ' : 'FAIL'} ${what}`); };

async function open(width, height) {
  const page = await browser.newPage();
  await page.setViewport({ width, height });
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const url = req.url();
    if (url.startsWith(API)) {
      const res = req.method() === 'GET' ? mock('GET', url.slice(API.length)) : { success: true, data: GUIDE };
      return req.respond({ status: 200, headers: { 'Access-Control-Allow-Origin': BASE, 'Access-Control-Allow-Credentials': 'true', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Content-Type': 'application/json' }, body: JSON.stringify(res) });
    }
    if (url === BASE + '/cdn-cgi/trace') return req.respond({ status: 200, body: 'loc=US\n' });
    if (url.startsWith(BASE) || url.startsWith('data:') || url.startsWith('blob:')) return req.continue();
    return req.abort();
  });
  await page.evaluateOnNewDocument((seed) => localStorage.setItem('bhm_auth', JSON.stringify(seed)), SEED);
  await page.goto(BASE + '/user/dashboard', { waitUntil: 'networkidle0' });
  await page.waitForSelector('app-getting-started .gs-panel, app-getting-started .gs-bar', { timeout: 15000 });
  return page;
}

/** A real press, so the browser counts it as the person asking for sound. */
async function press(page, name) {
  const at = await page.evaluate((n) => {
    const b = [...document.querySelectorAll('button')].find((e) => e.getBoundingClientRect().width && (e.getAttribute('aria-label') || e.textContent).replace(/\s+/g, ' ').trim() === n);
    if (!b) return null;
    b.scrollIntoView({ block: 'center' });
    const r = b.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  }, name);
  if (at) await page.mouse.click(at.x, at.y);
  return !!at;
}
const state = (page) => page.evaluate(() => {
  const dialog = document.querySelector('.cdk-overlay-container app-video-modal');
  const video = dialog?.querySelector('video');
  return {
    title: dialog?.querySelector('.mshell__title')?.textContent.trim() ?? null,
    src: video?.getAttribute('src') ?? null,
    playing: video ? !video.paused : null,
    footer: dialog?.querySelector('.mshell__footer button')?.textContent.trim() ?? null,
    guide: !!document.querySelector('app-getting-started .gs-panel, app-getting-started .gs-bar, app-getting-started .gs-hint, app-getting-started .gs-folded'),
    tutorial: document.querySelector('app-getting-started .gs-head__title')?.textContent.trim() ?? null,
    count: document.querySelector('app-getting-started .gs-count')?.textContent.trim() ?? null,
  };
});
const shot = async (page, name) => { if (process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, `${name}.png`) }); };

try {
  // ── Desktop: the tour's row, its player, the way into tutorial 1 ──
  let page = await open(1440, 900);
  await shot(page, '1-list');
  let s = await state(page);
  check(s.count === '0 of 7', `the tour's row does not count: the list says "${s.count}"`);
  check(await press(page, 'Watch the tour of BeehiveMind'), 'the list has the tour\'s Watch button');
  await page.waitForSelector('app-video-modal video', { timeout: 10000 });
  await sleep(1500);
  s = await state(page);
  await shot(page, '2-player');
  check(s.title === 'A tour of BeehiveMind' && s.src === '/assets/help/welcome.mp4', `the player shows the tour (${s.title}, ${s.src})`);
  check(s.playing === true, 'it starts playing at once');
  check(s.guide === false, 'the guide steps aside while the player is open');
  check(s.footer === 'Start the first tutorial', `the footer leads into the first tutorial ("${s.footer}")`);
  await page.keyboard.press('Escape');
  await sleep(600);
  s = await state(page);
  check(s.title === null && s.guide === true, 'Escape closes the player and the guide is back');

  await press(page, 'Watch the tour of BeehiveMind');
  await page.waitForSelector('app-video-modal video', { timeout: 10000 });
  await press(page, 'Start the first tutorial');
  await sleep(600);
  s = await state(page);
  check(s.title === null && s.tutorial === 'Apiary and hive', `its footer button opens the first tutorial ("${s.tutorial}")`);

  // ── Inside a tutorial ──
  await shot(page, '3-tutorial');
  check(await press(page, 'Watch the video of the Apiary and hive tutorial'), 'an open tutorial has "Watch the video"');
  await page.waitForSelector('app-video-modal video', { timeout: 10000 });
  await sleep(1200);
  s = await state(page);
  await shot(page, '4-tutorial-player');
  check(s.title === 'Apiary and hive' && s.src === '/assets/help/tutorial-apiary.mp4' && s.footer === null, `its player is the tutorial's video, with no footer (${s.title}, ${s.src}, ${s.footer})`);
  check(s.guide === false, 'the guide shows no line about a form over the player');
  await page.close();

  // ── Phone ──
  page = await open(375, 780);
  await shot(page, '5-phone-bar');
  check(await press(page, 'Watch the tour of BeehiveMind'), 'on a phone the bar offers the tour');
  await page.waitForSelector('app-video-modal video', { timeout: 10000 });
  await sleep(1200);
  await shot(page, '6-phone-player');
  const fits = await page.evaluate(() => { const r = document.querySelector('.cdk-overlay-pane').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; });
  check(fits, 'the player stays inside a phone\'s width');
  await page.keyboard.press('Escape');
  await sleep(500);
  await press(page, 'See all tutorials');
  await sleep(500);
  await shot(page, '7-phone-list');
  check(await page.evaluate(() => !!document.querySelector('app-getting-started .gs-tour')), 'the phone\'s list has the tour\'s row');
  await press(page, 'Start the Apiary and hive tutorial');
  await sleep(500);
  await shot(page, '8-phone-tutorial');
  await page.close();
} finally {
  await browser.close();
}
process.exitCode = failed ? 1 : 0;
