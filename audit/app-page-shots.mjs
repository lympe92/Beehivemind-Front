/* The four website screens the public /app page shows (src/assets/img/app/web-*.webp).
   node app-page-shots.mjs          dev server on 4321, override with PORT

   Taken from the signed-in app with the audit's mocked API, the place and
   people names swapped for ones an English-speaking visitor would have. Writes
   PNGs to audit/shots/app-page/; turn them into WebP with the line it prints. */
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import { mock, TEAM_SUMMARY } from './mocks.mjs';

const BASE = `http://localhost:${process.env.PORT || 4321}`;
const API = 'http://localhost:8000/api/';
const NAMES = [['Kalamos North', 'Cedar Hill'], ['Parnitha Ridge', 'Maple Ridge'], ['Evia Coast', 'Lake Road'], ['Kalamos, Attica', 'Cedar Hill, Vermont'], ['Parnitha, Attica', 'Maple Ridge, Vermont'], ['Nea Artaki, Evia', 'Lake Road, Vermont'], ['Nikos Lymperis', 'Daniel Hart'], ['Nikos', 'Daniel'], ['Lymperis', 'Hart'], ['nikos@', 'daniel@']];
const english = (body) => NAMES.reduce((text, [from, to]) => text.split(from).join(to), JSON.stringify(body));
const USER = JSON.parse(english({ id: 10, name: 'Nikos', surname: 'Lymperis', email: 'nikos@beehivemind.tech', role: 'user', country: 'United States', unit: 'lb', show_hints: false, two_factor_enabled: false, has_password: true, onboarding: 'dismissed', team: TEAM_SUMMARY }));
const SEED = { auth: { token: null, loading: false, error: null, twoFactorToken: null, twoFactorPending: null, pendingUser: null, pendingToken: null, retryAfterMinutes: null, user: USER }, employeeAuth: { token: null, loading: false, error: null, twoFactorToken: null, twoFactorStep: null, employee: null } };
const SHOTS = [['dashboard', '/user/dashboard'], ['inspections', '/user/inspections'], ['treatments', '/user/treatments/details'], ['financial', '/user/financial']];

mkdirSync('shots/app-page', { recursive: true });
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 810, deviceScaleFactor: 1 });
await page.setRequestInterception(true);
page.on('request', (req) => {
  const url = req.url();
  if (url.startsWith(API)) {
    const headers = { 'Access-Control-Allow-Origin': BASE, 'Access-Control-Allow-Credentials': 'true', 'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With, X-XSRF-TOKEN', 'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS', 'Content-Type': 'application/json' };
    const path = url.slice(API.length);
    // The guide's popup and the bell's count are not what these pictures are about.
    if (path.startsWith('user/onboarding')) return req.respond({ status: 200, headers, body: JSON.stringify({ success: true, data: null }) });
    return req.respond({ status: 200, headers, body: english(mock(req.method(), path)) });
  }
  if (url === BASE + '/cdn-cgi/trace') return req.respond({ status: 200, body: 'loc=US\n' });
  if (url.startsWith(BASE) || url.startsWith('data:') || url.startsWith('blob:')) return req.continue();
  return req.abort();
});
await page.evaluateOnNewDocument((seed) => localStorage.setItem('bhm_auth', JSON.stringify(seed)), SEED);

for (const [name, path] of SHOTS) {
  await page.goto(BASE + path, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 1500));
  await page.screenshot({ path: `shots/app-page/web-${name}.png` });
  console.log('wrote', name, new URL(page.url()).pathname);
}

// The public pages' product pictures: one card of a page alone, no sidebar, at
// twice the density because each is drawn at half a column.
//   home-inspections   the home page's "Everything you recorded, in one row"
//   web-feeding-table, web-harvest-table, web-harvest-form   /harvestandfeeding
//   web-costs, web-costs-pies                                /financial
async function cardShot(name, path, { keep, dialog, title, row, width = 1200 } = {}) {
  await page.setViewport({ width, height: 900, deviceScaleFactor: 2 });
  await page.goto(BASE + path, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 1500));
  if (dialog) {
    await page.evaluate((label) => [...document.querySelectorAll('button')].find((b) => b.textContent.includes(label)).click(), dialog);
    await new Promise((r) => setTimeout(r, 1200));
    // A white ground behind the dialog: its round corners would otherwise show the dimmed page.
    await page.evaluate(() => { document.activeElement?.blur(); for (const el of document.querySelectorAll('.cdk-overlay-backdrop')) { el.style.background = '#fff'; el.style.opacity = '1'; } });
    await new Promise((r) => setTimeout(r, 400));
  }
  const box = await page.evaluate((keep, dialog, title, row) => {
    // `title` names a card by its heading; `row` takes the whole row of cards it sits in.
    const named = title && [...document.querySelectorAll('app-card')].find((c) => c.querySelector('.card__title, .card__header')?.textContent.trim().toLowerCase().startsWith(title.toLowerCase()));
    const card = dialog ? document.querySelector('.modal-panel') : named ? (row ? named.parentElement : named.querySelector('.card')) : document.querySelector('.dt__table').closest('.card');
    card.scrollIntoView({ block: 'start' });
    // Rows that say nothing in a picture (an inspection with no reading).
    if (keep) for (const row of card.querySelectorAll('tbody tr')) if (!row.textContent.includes(keep)) row.remove();
    const r = card.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  }, keep ?? null, dialog ?? null, title ?? null, row ?? false);
  await page.screenshot({ path: `shots/app-page/${name}.png`, clip: box, captureBeyondViewport: false });
  console.log('wrote', name, Math.round(box.width), Math.round(box.height));
}
await cardShot('home-inspections', '/user/inspections', { keep: 'Diagnosis' });
await cardShot('web-feeding-table', '/user/feeding');
await cardShot('web-harvest-table', '/user/harvest');
await cardShot('web-harvest-form', '/user/harvest', { dialog: 'Add Record' });
// The two cards side by side need the room of a wide window.
await cardShot('web-costs', '/user/financial', { title: 'Cost Categories', row: true, width: 1560 });
await cardShot('web-costs-pies', '/user/financial', { title: 'Income by Category', row: true });
await browser.close();
console.log('then: python -c "from PIL import Image; [Image.open(f\'shots/app-page/{n}.png\').convert(\'RGB\').save(f\'../src/assets/img/app/{n}.webp\', quality=82, method=6) for n in [\'web-dashboard\',\'web-inspections\',\'web-treatments\',\'web-financial\',\'home-inspections\',\'web-feeding-table\',\'web-harvest-table\',\'web-harvest-form\',\'web-costs\',\'web-costs-pies\']]"');
