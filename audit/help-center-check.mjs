/* The help center, driven (brief HELP-CENTER-AND-VIDEOS-2026-12-24):
   node help-center-check.mjs        dev server on 4321, override with PORT

   What no static check sees: the search narrowing the index as it is typed,
   the sections folding on a phone, an article leading to the next without a
   reload, a video that plays only when pressed, and the 404 for a slug no
   article has. */
import puppeteer from 'puppeteer-core';
import { mock, TEAM_SUMMARY } from './mocks.mjs';

const PORT = process.env.PORT || 4321;
const BASE = `http://localhost:${PORT}`;
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'OK  ' : 'FAIL'} ${what}`); if (!ok) failed++; };

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox', '--autoplay-policy=document-user-activation-required'] });
const open = async (path, width) => {
  const page = await browser.newPage();
  await page.setViewport({ width, height: 900 });
  await page.goto(BASE + path, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('main');
  await sleep(1500);
  return page;
};
const count = (page, sel) => page.$$eval(sel, (els) => els.length);

// ── Desktop: the index and its search ──
let page = await open('/help', 1440);
check(await count(page, '.hc-section') === 4, 'the index has four sections');
check(await count(page, '.hc-card') === 31, 'and 31 articles');
check(await page.$eval('.hv__video', (v) => v.paused && v.preload === 'none'), 'the tour does not play or load unasked');

await page.type('#help-search', 'export');
await sleep(300);
check(await count(page, '.hc-section') === 0 && await count(page, '.hc-hit') > 3, 'typing a word replaces the sections with its matches');
check((await page.$eval('.hc-hit', (a) => a.getAttribute('href'))) === '/help/export', 'a title match comes first');
await page.click('.hc-results__head button');
await sleep(200);
check(await count(page, '.hc-section') === 4, '"Clear the search" brings the sections back');

await page.type('#help-search', 'zzzz');
await sleep(300);
check((await page.$eval('.hc-results__count', (p) => p.textContent)).includes('Nothing mentions'), 'a word nothing mentions says so');
await page.close();

// ── Desktop: an article ──
page = await open('/help/tutorial-treatments', 1440);
check((await page.$eval('h1', (h) => h.textContent)) === 'Treatments', 'a tutorial article opens');
check(await count(page, '.hc-step') === 3, 'with its three steps');
check((await page.$eval('.hc-step__link', (a) => a.getAttribute('href'))) === '/user/treatments?add=type', 'a step links to its form in the account');
check((await page.$eval('.hc-side__link.is-current', (a) => a.textContent.trim())) === 'Treatments', 'the side list marks the article');
await page.click('.hv__play');
await sleep(1200);
check(await page.$eval('.hv__video', (v) => !v.paused && v.controls), 'pressing the poster plays the video with its controls');
await page.click('.hc-pager__link--next');
await sleep(800);
check(page.url().endsWith('/help/tutorial-inspection') && (await page.$eval('h1', (h) => h.textContent)) === 'Inspection and diagnosis', '"Next" leads to the next article');
check((await page.title()).startsWith('Inspection and diagnosis'), 'and the title follows');
await page.close();

page = await open('/help/inspections', 1440);
check(await count(page, '.prose__def') === 6 && await count(page, '.hc-danger') === 1, 'a page article lists its six actions, one in the danger colour');
check((await page.$eval('.hc-box', (a) => a.getAttribute('href'))) === '/help/tutorial-inspection', 'and leads to its tutorial');
await page.close();

page = await open('/help/no-such-article', 1440);
check((await page.$eval('h1', (h) => h.textContent)).includes('nothing at this address'), 'a slug no article has is the 404');
await page.close();

// ── Phone: the sections fold ──
page = await open('/help', 375);
check(await count(page, '.hc-section__toggle') === 4, 'on a phone every section is a button');
check(await count(page, '.hc-card') === 7, 'and only the first is open');
await page.click('#pages .hc-section__toggle');
await sleep(200);
check(await count(page, '.hc-card') === 22, 'a press opens another');
check(await page.evaluate(() => document.documentElement.scrollWidth <= 375), 'nothing is wider than the screen');
await page.close();

page = await open('/help/inspections', 375);
check(await page.$eval('.hc-side', (n) => getComputedStyle(n).display === 'none'), 'a phone article has no side list');
await page.close();

// ── Signed in: the two ways in from the app ──
const API = 'http://localhost:8000/api/';
const USER = { id: 10, name: 'Nikos', surname: 'Lymperis', email: 'nikos@beehivemind.tech', role: 'user', country: 'Greece', unit: 'kg', show_hints: true, two_factor_enabled: false, has_password: true, onboarding: 'dismissed', team: TEAM_SUMMARY };
const SEED = {
  auth: { token: null, loading: false, error: null, twoFactorToken: null, twoFactorPending: null, pendingUser: null, pendingToken: null, retryAfterMinutes: null, user: USER },
  employeeAuth: { token: null, loading: false, error: null, twoFactorToken: null, twoFactorStep: null, employee: null },
};
page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.setRequestInterception(true);
page.on('request', (req) => {
  const url = req.url();
  if (url.startsWith(API)) {
    const res = req.method() === 'GET' ? mock('GET', url.slice(API.length)) : { success: true, data: {} };
    return req.respond({ status: 200, headers: { 'Access-Control-Allow-Origin': BASE, 'Access-Control-Allow-Credentials': 'true', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Content-Type': 'application/json' }, body: JSON.stringify(res) });
  }
  if (url === BASE + '/cdn-cgi/trace') return req.respond({ status: 200, body: 'loc=US\n' });
  if (url.startsWith(BASE) || url.startsWith('data:') || url.startsWith('blob:')) return req.continue();
  return req.abort();
});
await page.evaluateOnNewDocument((seed) => localStorage.setItem('bhm_auth', JSON.stringify(seed)), SEED);
await page.goto(BASE + '/user/inspections', { waitUntil: 'networkidle0' });
check(await page.$$eval('.sidebar__link', (links) => links.some((a) => a.getAttribute('href') === '/help' && a.textContent.trim() === 'Help')), 'the sidebar has "Help"');
await page.click('.user-header__help-label');
await page.waitForSelector('.cdk-overlay-container app-page-help-modal');
await sleep(500);
check((await page.$eval('.ph__more', (a) => a.getAttribute('href'))) === '/help/inspections', "the drawer links to the page's article");
await page.click('.ph__more');
await sleep(1500);
check(page.url().endsWith('/help/inspections') && await count(page, '.cdk-overlay-container app-page-help-modal') === 0, 'pressing it closes the drawer and opens the article');
await page.close();

await browser.close();
console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
