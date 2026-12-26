/* The sign-in page brings a signed-out visitor back to where they were going
   (core/utils/return-to.ts): a help-center link into the app, a bookmark.
   node return-to-check.mjs          dev server on 4321, override with PORT

   Three walks, each from signed out: the form alone, the form and the
   two-step code, and a plain visit to the sign-in page, which still ends on
   the dashboard. */
import puppeteer from 'puppeteer-core';
import { mock, TEAM_SUMMARY } from './mocks.mjs';

const BASE = `http://localhost:${process.env.PORT || 4321}`;
const API = 'http://localhost:8000/api/';
const USER = { id: 10, name: 'Nikos', surname: 'Lymperis', email: 'nikos@beehivemind.tech', role: 'user', country: 'Greece', unit: 'kg', show_hints: true, two_factor_enabled: false, has_password: true, onboarding: 'dismissed', team: TEAM_SUMMARY };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'OK  ' : 'FAIL'} ${what}`); if (!ok) failed++; };

const browser = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] });

async function visitor({ twoStep }) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.setRequestInterception(true);
  if (process.env.DEBUG) { page.on('console', (m) => console.log('CON', m.text().slice(0, 200))); page.on('pageerror', (e) => console.log('ERR', e.message)); }
  page.on('request', (req) => {
    if (process.env.DEBUG && req.url().startsWith(API)) console.log('API', req.method(), req.url().slice(API.length));
    const url = req.url();
    if (url.startsWith(API)) {
      const path = url.slice(API.length);
      let data = {};
      if (req.method() === 'GET') return respond(req, mock('GET', path));
      if (path === 'user/login') data = twoStep ? { requires_2fa: true, two_factor_token: 'tok' } : { user: USER };
      if (path === 'user/2fa/verify') data = { user: USER };
      return respond(req, { success: true, data });
    }
    if (url === BASE + '/cdn-cgi/trace') return req.respond({ status: 200, body: 'loc=US\n' });
    if (url.startsWith(BASE) || url.startsWith('data:') || url.startsWith('blob:')) return req.continue();
    return req.abort();
  });
  return page;
}
// With credentials a preflight may not be answered with `*`: the headers asked for are named back.
const respond = (req, body) => req.respond({ status: 200, headers: { 'Access-Control-Allow-Origin': BASE, 'Access-Control-Allow-Credentials': 'true', 'Access-Control-Allow-Headers': req.headers()['access-control-request-headers'] || 'content-type', 'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS', 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

async function signIn(page) {
  await page.waitForSelector('#email');
  await page.type('#email', 'nikos@beehivemind.tech');
  await page.type('input[type="password"]', 'Password1');
  await page.click('button[type="submit"]');
}
const path = (page) => new URL(page.url()).pathname;

// ── The form alone ──
let page = await visitor({ twoStep: false });
await page.goto(BASE + '/user/treatments?add=type', { waitUntil: 'domcontentloaded' });
await page.waitForSelector('#email');
check(path(page) === '/auth/login' && !page.url().includes('?'), 'signed out, a link into the app stops at the sign-in page, with nothing in its address');
await signIn(page);
await page.waitForFunction(() => location.pathname === '/user/treatments', { timeout: 15000 }).catch(() => {});
check(path(page) === '/user/treatments', 'signing in goes on to that page');
await page.waitForSelector('.cdk-overlay-container .mshell', { timeout: 10000 }).catch(() => {});
check(await page.$('.cdk-overlay-container .mshell') !== null, 'and its form opens, as the link asked');
check(await page.evaluate(() => sessionStorage.getItem('bhm_return_to')) === null, 'the place is forgotten once used');
await page.close();

// ── The form and the two-step code ──
page = await visitor({ twoStep: true });
await page.goto(BASE + '/user/profile?show=data', { waitUntil: 'domcontentloaded' });
await signIn(page);
await page.waitForSelector('#tfa-code', { timeout: 15000 });
check(path(page) === '/auth/2fa', 'with two-step on, the code is asked for');
await page.type('#tfa-code', '123456');
await page.click('button[type="submit"]');
await page.waitForFunction(() => location.pathname === '/user/profile', { timeout: 15000 }).catch(() => {});
check(path(page) === '/user/profile', 'and the right code goes on to that page');
await page.close();

// ── A plain sign-in ──
page = await visitor({ twoStep: false });
await page.goto(BASE + '/auth/login', { waitUntil: 'domcontentloaded' });
await signIn(page);
await page.waitForFunction(() => location.pathname.startsWith('/user/'), { timeout: 15000 }).catch(() => {});
check(path(page) === '/user/dashboard', 'a sign-in that was going nowhere ends on the dashboard');
await page.close();

page = await visitor({ twoStep: true });
await page.goto(BASE + '/auth/login', { waitUntil: 'domcontentloaded' });
await signIn(page);
await page.waitForSelector('#tfa-code', { timeout: 15000 });
await page.type('#tfa-code', '123456');
await page.click('button[type="submit"]');
await page.waitForFunction(() => location.pathname.startsWith('/user/'), { timeout: 15000 }).catch(() => {});
check(path(page) === '/user/dashboard', 'and so does one that asked for the code');
await page.close();

await browser.close();
console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
