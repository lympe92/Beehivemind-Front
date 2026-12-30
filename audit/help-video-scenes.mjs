/* The scenes of the "How this page works" videos, one per PAGE_HELP entry
   (core/help/page-help.ts), keyed by the same id. A scene is the page it opens,
   what it does there with the director (`v`: say, point, click, type, choose,
   date, scroll, wait, el, field, inside), and, when it saves something,
   `write`: where the new row goes so the page lists it (the API is mocked). */

const D = '.cdk-overlay-container';
const TODAY = '2026-11-19';
const READ = 3200;

const row = (v, text) => v.el('.dt__table tbody tr', text, { has: true });
const dialogButton = (v, text) => v.el(`${D} button`, text);
const next = (rows) => Math.max(0, ...rows.map((r) => r.id)) + 1;

/** Edit and Delete, shown on one row without changing anything. */
async function editAndDelete(v, rowText, { edit, del }) {
  const r = await row(v, rowText);
  await v.say(edit);
  await v.point(await v.inside(r, 'button', 'Edit'));
  await v.wait(READ);
  await v.say(del);
  await v.point(await v.inside(r, 'button', 'Delete'));
  await v.wait(READ + 600);
}

async function filterAndExport(v) {
  await v.say('The filter narrows the table to one apiary, then one hive.');
  await v.choose('app-filter-bar select', 'Kalamos North');
  await v.wait(2400);
  await v.say('"Download" exports what the filter shows.');
  await v.point(await v.el('app-export-menu button'));
  await v.wait(2800);
}

/* Beehive 14 of the films is a hive that exists (see mocks.mjs): the three answers below are what the API's own
   model gave about it on the owner's machine (2026-12-30), word for word. */
/** The day the questions are asked in the film. */
const ASKED_ON = '2026-11-12';
const TALK = [
  { asks: 'What should I do first for this hive?', answer: `According to the app's diagnosis, the first action is to apply a Nosema treatment. This is because Nosema infection is a medium-risk issue, and treating it promptly is crucial to prevent further damage to the colony.

Here are the app's recommended actions, in order, as stated:

1. Apply Nosema treatment
2. Consult experienced beekeeper or veterinarian
3. Replace old/dark combs
4. Schedule follow-up inspection in 7 days
5. Insulate hive for winter
6. Pollen substitute feeding
7. Reduce hive entrance
8. Sugar syrup feeding

As for why Nosema treatment is the first priority, it's because the infection can weaken the colony and reduce its chances of survival over winter. Treating it now will help to mitigate this risk.

My view is that applying a Nosema treatment as soon as possible is essential to give the colony the best chance of recovery.`, shows: 'Apply Nosema treatment' },
  { asks: 'Is it good practice to renew the queen now?', answer: `The app's diagnosis is status survival, colony mode survival, and the queen is from 2025, which means she is a bit old. However, there is no indication that the queen is failing or that the colony is raising its own queen. In fact, the latest inspection shows that the queenright status is "yes", which means the colony is queenright and the queen is present.

Renewing the queen now might not be necessary, especially considering the colony's current status and the risks listed by the app (Nosema infection, Colony collapse, Colony starvation, and Winter colony loss). The priority should be to address the Nosema infection and ensure the colony's survival over winter.

If you do decide to renew the queen, it's essential to do so after the Nosema treatment has taken effect and the colony's population has stabilized.`, shows: 'Renewing the queen now' },
  { asks: 'Is it good practice to leave this colony with the 1 frame of honey, without any other support?', answer: `No, it's not good practice to leave the colony with only 1 frame of honey, especially considering the colony's current status and the risks listed by the app (Colony starvation and Winter colony loss). The app's recommended actions include feeding sugar syrup, which is a critical step to ensure the colony's survival over winter.

According to the app's diagnosis, the colony needs 15-20 kg of honey to survive winter, which is equivalent to 8-10 full frames. With only 1 frame of honey, the colony is at high risk of starvation. Feeding sugar syrup immediately, as recommended by the app, will help to supplement the colony's energy reserves and support its survival over winter.`, shows: '15-20 kg' },
];

export const SCENES = {
  dashboard: {
    path: '/user/dashboard',
    write(method, route, body, list) {
      if (method !== 'POST' || route !== 'ai/chat') return {};
      const turn = TALK.findIndex((t) => t.asks === body.message);
      // Asked two days after the last inspection, not on the day the film was recorded.
      const now = `${ASKED_ON}T09:3${turn}:00Z`;
      // The first question starts the conversation: it is in the list under that question, as the API titles it.
      if (turn === 0) list('ai/conversations').unshift({ ...list('ai/conversations')[0], id: 3, title: body.message, beehive_id: body.beehive_id, last_message_at: now, created_at: now });
      // The page reads the conversation back once the reply is in: it carries the same day.
      Object.assign(list('ai/conversations/3'), { last_message_at: now, created_at: `${ASKED_ON}T09:30:00Z` });
      const reply = { id: 10 + turn * 2, conversation_id: 3, role: 'assistant', status: 'pending', content: '', error: null, user_feedback: null, created_at: now };
      // The reply the page will fetch for this question.
      Object.assign(list(`ai/messages/${reply.id}`), reply, { status: 'done', content: TALK[turn].answer });
      return {
        conversation_id: 3,
        message: { id: 9 + turn * 2, conversation_id: 3, role: 'user', status: 'done', content: body.message, error: null, user_feedback: null, created_at: now },
        reply,
        quota: list('ai/quota'),
      };
    },
    async run(v) {
      await v.say('The dashboard: the hives that need you, and what your inspections recorded.', 3600);
      await v.say('"Hives needing attention" lists every hive with a serious diagnosis.');
      await v.point('[aria-label="Open the diagnosis of Beehive 14"]');
      await v.wait(2800);
      // The hive first: the viewer has to know which colony is asked about, and what time of year it is.
      await v.go('/user/inspections');
      await v.choose('app-filter-bar select', 'Kalamos North');
      await v.choose(await v.el('app-filter-bar select', undefined, { nth: 1 }), '14');
      await v.wait(900);
      await v.say('Take Beehive 14. It was inspected in September, October and November, and every visit found fewer bees and less honey.');
      await v.point(await row(v, 'Sep 5'));
      await v.wait(1500);
      await v.point(await row(v, 'Oct 10'));
      await v.wait(1500);
      await v.point(await row(v, 'Nov 10'));
      await v.wait(2600);
      // Back on the dashboard, its own button opens the reading.
      await v.go('/user/dashboard');
      await v.say('"Diagnosis" opens the risks, what to do, what to avoid and why.');
      await v.click('[aria-label="Open the diagnosis of Beehive 14"]');
      await v.wait(5200);
      await v.say('"Ask Aristaeus" opens a chat about this hive, with its readings and this diagnosis in front of it.');
      await v.point(await dialogButton(v, 'Ask Aristaeus'));
      await v.wait(3600);
      await v.click(await dialogButton(v, 'Ask Aristaeus'));
      await v.el('textarea[aria-label="Message"]');
      await v.wait(1400);
      // Each question is typed and sent; the wait for the reply is cut from the film (owner, 2026-12-30).
      const ask = async ({ asks, shows }) => {
        await v.type('textarea[aria-label="Message"]', asks);
        await v.click(await v.el('button', 'Send'));
        await v.wait(450);
        const reply = await v.cut(() => v.el('.app-msg--assistant', shows, { has: true, timeout: 15000 }));
        // The page keeps its place when a reply lands; the film brings the whole reply into view.
        await reply.evaluate((e) => e.scrollIntoView({ block: 'end', behavior: 'smooth' }));
        await v.wait(1100);
      };
      await v.say('Ask what you want to know about the hive, in your own words.');
      await ask(TALK[0]);
      await v.say('The answer explains the diagnosis and what to do first. It does not replace it.');
      await v.wait(7000);
      await v.say('Then ask what a beekeeper would ask next: is it a good idea to change the queen now?');
      await ask(TALK[1]);
      await v.wait(8500);
      await v.say('Or whether the colony can be left as it is, with one frame of honey.');
      await ask(TALK[2]);
      await v.say('Each answer comes from this hive\u2019s own inspections and its diagnosis.');
      await v.wait(8500);
      await v.go('/user/dashboard');
      await v.say('The filter narrows the list and every chart to one apiary, then one hive.');
      await v.choose('app-filter-bar select', 'Kalamos North');
      await v.wait(2800);
      await v.say('The charts are drawn from your inspections.');
      await v.scroll(420);
      await v.wait(2600);
      await v.scroll(1100);
      await v.wait(2600);
    },
  },

  todoList: {
    path: '/user/todo/list',
    write(method, route, body, list) {
      // A ticked dose is done: it leaves the open list.
      const id = Number(route.split('/')[1]);
      const agenda = list('agenda');
      const i = agenda.findIndex((a) => a.entity_type === 'treatment_instance' && a.entity_id === id);
      if (i >= 0) agenda.splice(i, 1);
      return { id, status: 'done' };
    },
    async run(v) {
      await v.say('The To-Do list: what is scheduled and what is late, in date order.', 3600);
      await v.say('A date that has passed stays red until the dose is ticked.');
      await v.point('.todo-row__date--overdue');
      await v.wait(READ);
      await v.say('Tick a dose on the day you give it.');
      await v.click('.todo-row__check');
      await v.wait(READ);
      await v.say('New entries come from the treatments you apply: one for each dose.', 4000);
    },
  },

  calendar: {
    path: '/user/todo/calendar',
    async run(v) {
      await v.say('The calendar: your inspections, feedings, harvests and treatments, each on its day.', 3400);
      await v.say('The arrows move through time. "Today" brings you back.');
      const previous = await v.named('Previous');
      // Back to the last month that has an entry, however long ago the mock's dates now are.
      for (let i = 0; i < 12; i++) {
        await v.click(previous);
        await v.wait(700);
        if (await v.page.$('.cal-event')) break;
      }
      await v.wait(1900);
      await v.say('The row above names the colours. Untick a kind to take it off the calendar.');
      const kind = await v.el('.cal-kinds label', 'Inspections');
      await v.click(kind);
      await v.wait(1600);
      await v.click(kind);
      await v.wait(1200);
      // On to the month that holds a dose still planned.
      for (let i = 0; i < 12 && !(await v.page.$('.cal-event[title*="planned"]')); i++) {
        await v.click(previous);
        await v.wait(700);
      }
      await v.say('A treatment dose still to come is here too, on the day it is due.');
      await v.point(await v.el('.cal-event[title*="planned"]'));
      await v.wait(3000);
      // One month further back the mock has all four colours on screen.
      await v.click(previous);
      await v.wait(2600);
      await v.say('"Month", "Week" and "Day" change how much time is on screen.');
      await v.click(await v.el('button', 'Week'));
      await v.wait(2400);
      await v.click(await v.el('button', 'Month'));
      await v.wait(1400);
      await v.say('Press an entry to open its own page: an inspection opens Inspections.');
      await v.click(await v.el('.cal-event[title^="Inspection"]'));
      await v.wait(3400);
    },
  },

  apiaries: {
    path: '/user/apiary',
    write(method, route, body, list) {
      if (method !== 'POST') return {};
      const created = { id: next(list('apiaries')), last_visited: null, ...body };
      list('apiaries').push(created);
      return created;
    },
    async run(v) {
      await v.say('Apiaries: every place where your hives stand.', READ);
      await v.say('"+ Add" opens the form for a new apiary.');
      await v.click(await v.el('button', '+ Add'));
      await v.wait(1500);
      await v.say('Give it a name, the date it was set up, and how many hives stand there.');
      await v.type(await v.field('Name', D), 'Hillside yard');
      await v.type(await v.field('Number of hives', D), '6');
      await v.date(await v.field('Date Established', D), TODAY);
      await v.wait(1200);
      await v.say('Press its spot on the map. The place is written for you, and you can change it.');
      await v.el(`${D} google-map .gm-style`, null, { timeout: 20000 });
      await v.wait(1200);
      await v.click(await v.el(`${D} .apiary-form__map`), { dx: 0.47, dy: 0.42 });
      await v.wait(1600);
      await v.point(await v.field('Location', D));
      await v.wait(2200);
      await v.say('Save. The apiary is listed, and its hives are created with it.');
      await v.click(await dialogButton(v, 'Add'));
      const added = await row(v, 'Hillside yard');
      await v.wait(READ);
      await v.say('"Edit" changes the name, the place, the date or the position.');
      await v.click(await v.inside(added, 'button', 'Edit'));
      await v.wait(READ);
      await v.click(await dialogButton(v, 'Cancel'));
      await v.wait(700);
      await v.say('"Delete" removes the apiary with every hive and record in it. It cannot be undone.');
      await v.click(await v.inside(await row(v, 'Hillside yard'), 'button', 'Delete'));
      await v.wait(4000);
      await v.click(await dialogButton(v, 'Cancel'));
      await v.wait(700);
      await v.say('Press a name to open that apiary\'s own page.');
      await v.click(await v.el('.dt__table a.app-link', 'Kalamos North'));
      await v.wait(3800);
    },
  },

  apiaryCards: {
    path: '/user/apiary/details',
    async run(v) {
      await v.say('Apiaries Details: the same apiaries as the list, one card each.', 3600);
      await v.say('A card shows where the apiary is, when you last visited, and its open to-dos.');
      await v.point(await v.el('.app-badge, [class*="badge"]', '2 pending to-dos', { has: true }));
      await v.wait(3600);
      await v.say('"+ Add Apiary" opens the same form as the list: name, hives and position.');
      await v.point(await v.el('button', '+ Add Apiary'));
      await v.wait(READ);
      await v.say('"Edit" changes the name, the place, the date or the position.');
      await v.point(await v.el('button', 'Edit'));
      await v.wait(READ);
      await v.say('"Delete" removes the apiary with every hive and record in it. It cannot be undone.');
      await v.point(await v.el('button', 'Delete'));
      await v.wait(3800);
    },
  },

  apiaryMap: {
    path: '/user/apiary/map',
    async run(v) {
      await v.el('.gm-style', null, { timeout: 20000 });
      await v.wait(1500);
      await v.say('The map: every apiary that has a position.', 3400);
      await v.say('Each pin is one apiary.');
      for (const name of ['Evia Coast', 'Kalamos North', 'Parnitha Ridge']) {
        await v.point(await v.el(`[role="button"][aria-label="${name}"], [title="${name}"]`));
        await v.wait(900);
      }
      await v.wait(900);
      await v.say('An apiary gets its position in its Add or Edit form, by pressing the spot on the map there.', 4600);
      await v.say('If one is missing here, it has no position yet. Edit it from Apiaries.', 4200);
    },
  },

  apiaryView: {
    path: '/user/apiary/1',
    async run(v) {
      await v.say('One apiary\'s page: the weather there, its hives and its open to-dos.', 3800);
      await v.say('"Today\'s hourly" opens the forecast hour by hour.');
      await v.click(await v.el('button', 'Today\'s hourly', { has: true }));
      await v.wait(READ);
      await v.say('"Hive status": each hive\'s latest diagnosis, its last inspection and its main risk.');
      const first = await row(v, 'Survival');
      await v.point(first);
      await v.wait(READ);
      await v.say('Press a row for the full reading.');
      await v.click(first);
      await v.wait(4600);
      await v.click(await dialogButton(v, 'Close'));
      await v.say('Further down: the latest inspections and the treatments applied here.');
      await v.scroll(900);
      await v.wait(3600);
      await v.scroll(0);
      await v.say('"Edit" changes the apiary\'s name, place, date or position.');
      await v.point(await v.el('button', 'Edit'));
      await v.wait(READ);
    },
  },

  beehives: {
    path: '/user/beehives',
    write(method, route, body, list) {
      if (method !== 'POST' || route !== 'beehives') return {};
      const hives = list('beehives');
      const last = Math.max(0, ...hives.filter((h) => h.apiary_id === body.apiary_id).map((h) => h.number));
      const created = Array.from({ length: Number(body.hives_number) || 0 }, (_, i) => ({ id: next(hives) + i, uuid: `bhm-new-${i}`, number: last + 1 + i, apiary_id: body.apiary_id, queen: null }));
      hives.push(...created);
      return created;
    },
    async run(v) {
      await v.say('Beehives: every hive, by apiary. A hive has a number, not a name.', 3800);
      await v.say('To add hives, choose their apiary in the filter first.');
      await v.choose('app-filter-bar select', 'Kalamos North');
      await v.wait(2200);
      await v.say('Enter how many to add. They are created at once, numbered after the last one.');
      await v.type('#bh-count', '2');
      await v.click(await v.el('button', 'Create'));
      await v.wait(3600);
      await v.say('Status is what the rules made of the hive\'s latest inspection. "Diagnosis" opens the full reading.');
      await v.click(await v.named('Open the diagnosis of Beehive 14'));
      await v.wait(4600);
      await v.click(await dialogButton(v, 'Close'));
      await v.wait(600);
      const first = await row(v, 'Beehive 11');
      await v.say('"QR" shows the hive\'s code, which you can download as a picture.');
      await v.click(await v.inside(first, 'button', 'QR'));
      await v.wait(3600);
      await v.click(await dialogButton(v, 'Close'));
      await v.say('"Move" takes the hive to another apiary, with its number and everything recorded on it.');
      await v.click(await v.inside(await row(v, 'Beehive 11'), 'button', 'Move'));
      await v.wait(4400);
      await v.click(await dialogButton(v, 'Cancel'));
      await v.wait(600);
      await v.say('"Edit" changes the hive\'s number. One that another hive already has is refused.');
      await v.point(await v.inside(await row(v, 'Beehive 11'), 'button', 'Edit'));
      await v.wait(3600);
      await v.say('"Delete" removes the hive with all its records, and asks what happened to its queen.');
      await v.click(await v.inside(await row(v, 'Beehive 11'), 'button', 'Delete'));
      await v.wait(4600);
      await v.click(await dialogButton(v, 'Cancel'));
      await v.wait(600);
    },
  },

  treatments: {
    path: '/user/treatments',
    write(method, route, body, list) {
      if (method !== 'POST' || route !== 'treatment-types') return {};
      const created = { is_recurring: false, notes: '', ...body, id: next(list('treatment-types')) };
      list('treatment-types').push(created);
      return created;
    },
    async run(v) {
      await v.say('Treatments: write a treatment down once, then apply it as often as you need.', 3800);
      await v.say('"+ New Type": a name, the disease, the product and the dose.');
      await v.click(await v.el('button', '+ New Type'));
      await v.wait(900);
      await v.type(await v.field('Name', D), 'Thymol gel');
      await v.choose(await v.field('Disease', D), 'Varroa');
      await v.type(await v.field('Product', D), 'Thymol 25%');
      await v.type(await v.field('Dose', D), '1 tray');
      await v.say('A recurring type also holds the days between doses and how often it repeats.');
      await v.point(await v.el(`${D} button, ${D} label`, 'Recurring treatment', { has: true }));
      await v.wait(3600);
      await v.say('Save, and the type has its own card.');
      await v.click(await dialogButton(v, 'Create'));
      const card = await v.el('.app-tile, [class*="tile"]', 'Thymol gel', { has: true });
      await v.wait(2600);
      await v.say('"Apply Treatment" starts a session: this type, the hives you tick and a start date.');
      await v.click(await v.inside(card, 'button', 'Apply Treatment'));
      await v.wait(4200);
      await v.say('One dose is scheduled for each date the type calls for, and each appears on the To-Do list.', 4600);
      await v.click(await dialogButton(v, 'Cancel'));
      await v.wait(600);
      await v.say('"Edit" changes the type. "Delete" removes it with every session started from it.');
      await v.point(await v.el('button', 'Delete'));
      await v.wait(4000);
    },
  },

  treatmentSessions: {
    path: '/user/treatments/details',
    write(method, route, body, list) {
      if (method !== 'POST' || route !== 'treatment-sessions') return {};
      const sessions = list('treatment-sessions');
      const type = list('treatment-types').find((t) => t.id === Number(body.treatment_type_id));
      const id = next(sessions);
      const created = {
        id, notes: '', ...body, treatment_type: type,
        apiary_id: body.apiary_id ?? list('beehives').find((h) => h.id === body.beehive_ids?.[0])?.apiary_id ?? 2,
        instances: [{ id: 50, treatment_session_id: id, scheduled_date: body.start_date, actual_date: null, status: 'planned', notes: '' }],
      };
      sessions.unshift(created);
      return created;
    },
    async run(v) {
      await v.say('Treatment sessions: each one is a type applied to a set of hives from a start date.', 3800);
      await v.say('A session lists its doses and how many of them are done.');
      await v.point(await v.el('span, div', '2/3 done', { has: true, nth: await count(v, '2/3 done', 'span, div') - 1 }));
      await v.wait(3600);
      await v.say('Each dose is a point on a line: green once it is given, with the next one named.');
      await v.point(await v.el('.dose-line__next'));
      await v.wait(3600);
      await v.say('"+ Apply Treatment": the type, the start date and the hives.');
      await v.click(await v.el('button', '+ Apply Treatment'));
      await v.wait(900);
      await v.choose(await v.field('Treatment type', D), 'Fumagillin');
      await v.date(await v.field('Start date', D), TODAY);
      await v.choose(await v.field('Apiary', D), 'Parnitha Ridge');
      await v.wait(2200);
      await v.say('Save. The session is listed with its doses, and each dose appears on the To-Do list.');
      await v.click(await dialogButton(v, 'Apply treatment'));
      await v.wait(4400);
      await v.say('A dose is ticked on the To-Do list, on the day you give it. The count here follows.', 4200);
      await v.say('"Delete" removes the session and its doses, from here and from the To-Do list.');
      await v.point(await v.el('button', 'Delete'));
      await v.wait(4000);
    },
  },

  inspections: {
    path: '/user/inspections',
    write(method, route, body, list) {
      if (method !== 'POST') return {};
      const rows = list('inspections');
      const created = { ...rows[0], added_by: undefined, ...body, id: next(rows) };
      rows.unshift(created);
      // The rules read it at once: a healthy reading, so the new row has its Status.
      const readings = list('diagnosis/records');
      const healthy = readings.find((d) => d.level === 'ok');
      const hive = list('beehives').find((h) => h.id === created.beehive_id);
      readings.push({ ...healthy, id: next(readings), record_id: created.id, date: created.date, beehive: { id: hive.id, number: hive.number, apiary_id: hive.apiary_id } });
      return created;
    },
    async run(v) {
      await v.say('Inspections: what you saw in one hive on one visit.', 3400);
      await v.say('The fastest way to inspect is by voice, with the phone app at the hive. This page is for the desk.');
      await v.point(await v.el('.card-band__link'));
      await v.wait(4200);
      await v.say('"+ Add Record": one hive, one date, and what you counted.');
      await v.click(await v.el('button', '+ Add Record'));
      await v.wait(900);
      await v.choose(await v.field('Apiary', D), 'Kalamos North');
      await v.choose(await v.field('Beehive', D), '12');
      await v.date(await v.field('Date', D), TODAY);
      for (const [label, value] of [['Frames', '10'], ['Population', '7'], ['Pollen', '2'], ['Honey', '5'], ['Egg', '3'], ['Closed Brood', '3']]) {
        await v.type(await v.field(label, D), value);
      }
      await v.say('The switches record the queen and any sign of disease.');
      await v.point(await v.el(`${D} button, ${D} label`, 'Queenright', { has: true }));
      await v.wait(3000);
      await v.say('Save. Each inspection is read by rules at once, and that reading is its Status.');
      await v.click(await dialogButton(v, 'Save'));
      await v.wait(3800);
      await v.say('"Diagnosis" opens the risks, what to do, what to avoid and why.');
      await v.click(await v.inside(await row(v, 'Survival'), 'button', 'Open the diagnosis of this inspection'));
      await v.wait(5200);
      await v.click(await dialogButton(v, 'Close'));
      await editAndDelete(v, 'Survival', {
        edit: '"Edit" corrects a reading. The diagnosis is read again.',
        del: '"Delete" removes the inspection and its diagnosis. It cannot be undone.',
      });
      await filterAndExport(v);
    },
  },

  feeding: {
    path: '/user/feeding',
    write(method, route, body, list) {
      if (method !== 'POST') return {};
      const rows = list('feeding');
      const apiary = Number(route.split('/')[2]);
      const hives = apiary ? list('beehives').filter((h) => h.apiary_id === apiary).map((h) => h.id) : [body.beehive_id];
      const created = hives.map((beehive_id, i) => ({ ...body, beehive_id, id: next(rows) + i }));
      rows.unshift(...created);
      return created;
    },
    async run(v) {
      await v.say('Feeding: what you gave on one day, the kind of food and the quantity per hive.', 3800);
      await v.say('"+ Add Record": the apiary, the date, the food and the quantity per hive.');
      await v.click(await v.el('button', '+ Add Record'));
      await v.wait(900);
      await v.choose(await v.field('Apiary', D), 'Kalamos North');
      await v.date(await v.field('Date', D), TODAY);
      await v.choose(await v.field('Feeding Type', D), 'Stimulation');
      await v.choose(await v.field('Food Type', D), 'Sugar Syrup');
      await v.type(await v.field('Qty / Beehive', D), '2');
      await v.choose(await v.field('Unit', D), 'Lt');
      await v.say('Leave the hive on "All beehives" to record it for the whole apiary.');
      await v.point(await v.field('Beehive', D));
      await v.wait(3400);
      await v.say('Save. Every hive of the apiary gets its own record.');
      await v.click(await dialogButton(v, 'Save'));
      await v.wait(4200);
      await editAndDelete(v, '#11', {
        edit: '"Edit" corrects a record.',
        del: '"Delete" removes it. It cannot be undone.',
      });
      await filterAndExport(v);
    },
  },

  harvest: {
    path: '/user/harvest',
    write(method, route, body, list) {
      if (method !== 'POST') return {};
      const rows = list('harvest');
      const apiary = Number(route.split('/')[2]);
      const hives = apiary ? list('beehives').filter((h) => h.apiary_id === apiary).map((h) => h.id) : [body.beehive_id];
      const created = hives.map((beehive_id, i) => ({ ...body, beehive_id, food_quantity: body.food_quantity / hives.length, id: next(rows) + i }));
      rows.unshift(...created);
      return created;
    },
    async run(v) {
      await v.say('Harvest: what you took on one day, the product and the total quantity.', 3800);
      await v.say('"+ Add Record": the apiary, the date, the product and the total quantity.');
      await v.click(await v.el('button', '+ Add Record'));
      await v.wait(900);
      await v.choose(await v.field('Apiary', D), 'Kalamos North');
      await v.date(await v.field('Date', D), TODAY);
      await v.choose(await v.field('Type', D), 'Honey');
      await v.type(await v.field('Honey variety', D), 'Thyme');
      await v.type(await v.field('Total Quantity', D), '48');
      await v.choose(await v.field('Unit', D), 'Kg');
      await v.say('Choose a hive and the quantity is that hive\'s alone. Leave it on "All beehives" for the whole apiary.');
      await v.point(await v.field('Beehive', D));
      await v.wait(3400);
      await v.say('Save. The total is shared out among the hives of the apiary.');
      await v.click(await dialogButton(v, 'Save'));
      await v.wait(4200);
      await editAndDelete(v, '#11', {
        edit: '"Edit" corrects a record.',
        del: '"Delete" removes it. It cannot be undone.',
      });
      await v.say('The phone app has a Harvest mode: say the kilos each hive gave, and each hive is credited with its own.');
      await v.point(await v.el('.card-band'));
      await v.wait(4600);
      await filterAndExport(v);
    },
  },

  financial: {
    path: '/user/financial',
    write(method, route, body, list) {
      if (method !== 'POST') return {};
      if (route === 'cost-categories') {
        const created = { description: '', ...body, id: next(list('cost-categories')) };
        list('cost-categories').push(created);
        return created;
      }
      if (route === 'costs') {
        const category = list('cost-categories').find((c) => c.id === Number(body.cost_category_id ?? body.category_id));
        const created = { ...body, category_name: category?.name, id: next(list('costs')) };
        list('costs').unshift(created);
        return created;
      }
      return {};
    },
    async run(v) {
      await v.say('Financials: what the bees cost and what they bring in.', 3400);
      await v.say('Start with a category: a name, and whether it is income or outgoing.');
      await v.click(await v.el('button', '+ Add', { nth: 0 }));
      await v.wait(900);
      await v.type(await v.field('Name', D), 'Queens');
      await v.choose(await v.field('Type', D), 'Outgoing');
      await v.wait(1400);
      await v.click(await dialogButton(v, 'Save'));
      await v.wait(2600);
      await v.say('Then the entries: a date, a name, a category and an amount.');
      await v.click(await v.el('button', '+ Add', { nth: 1 }));
      await v.wait(900);
      await costForm(v);
      await v.click(await dialogButton(v, 'Save'));
      await v.wait(3200);
      await v.say('Money coming in is entered the same way, under an income category.', 3800);
      await v.say('"Export" downloads the entries.');
      await v.point(await v.el('app-export-menu button'));
      await v.wait(2600);
      await v.say('The charts follow your entries: by month, for the year, and by category.');
      await v.scroll(520);
      await v.wait(3000);
      await v.scroll(1200);
      await v.wait(3000);
      await v.scroll(0);
      await v.say('Deleting a category removes every entry under it.');
      await v.point(await v.inside(await row(v, 'Tools'), 'button', 'Delete'));
      await v.wait(3600);
    },
  },

  profile: {
    path: '/user/profile',
    async run(v) {
      await v.say('Profile: your details, how you sign in, your team, your plan and your data.', 3800);
      await v.say('Your country sets the season your hive advice follows.');
      await v.point('#prof-country');
      await v.wait(READ);
      await v.say('Security: change the password, or turn on two-step sign-in.');
      await v.point(await v.el('button', 'Enable 2FA'));
      await v.wait(READ);
      await v.say('Team members: invite someone by email. They get their own account in your team.');
      await v.click(await v.el('button', 'Invite member'));
      await v.wait(3800);
      await v.click(await dialogButton(v, 'Cancel'));
      await v.say('A member can view and edit everything except the plan and billing.');
      await v.point(await v.el('button', 'Invite member'));
      await v.wait(3600);
      await v.say('"Your data" downloads the account\'s records: choose the sections, the dates and the format.');
      await v.point(await v.el('#your-data button', 'Export'));
      await v.wait(4000);
      await v.scroll(99999);
      await v.say('"Delete account" removes the team, its members\' accounts and every record. It cannot be undone.', 0, { top: true });
      await v.point(await v.el('button', 'Delete account'));
      await v.wait(4400);
    },
  },
};

/** How many visible elements carry `text` (to take the innermost: the last). */
async function count(v, text, selector = 'app-card') {
  return v.page.evaluate((s, t) => [...document.querySelectorAll(s)].filter((e) => e.getBoundingClientRect().width && e.textContent.replace(/\s+/g, ' ').trim().includes(t)).length, selector, text);
}

async function costForm(v) {
  await v.date(await v.field('Date', D), TODAY);
  await v.type(await v.field('Name', D), 'Two mated queens');
  await v.choose(await v.field('Category', D), 'Queens');
  await v.type(await v.field('Amount', D), '70');
  await v.wait(1400);
}

/* ── The tutorials of "Getting started" ─────────────────────
   One scene per tutorial (core/onboarding/tutorials.ts), `tutorial-<id>`. Where a
   page's scene shows every control of one page, these follow the guide: the panel
   in the corner, its step's button, the real form, the tick. Each starts from the
   account that tutorial meets (`account`): the ones before it done, itself not.
   Captions sit left of centre, clear of the panel. */

const ORDER = ['apiary', 'feeding', 'treatments', 'inspection', 'harvest', 'costs', 'around'];
const NOTHING = { apiaries: 0, beehives: 0, inspections: 0, feedings: 0, harvests: 0, treatment_types: 0, treatment_sessions: 0, treatment_doses_done: 0, costs: 0, cost_categories: 0, team_members: 0, pending_invitations: 0 };
const HAS = {
  apiary: { apiaries: 3, beehives: 6 },
  feeding: { feedings: 3 },
  treatments: { treatment_types: 3, treatment_sessions: 2, treatment_doses_done: 2 },
  inspection: { inspections: 6 },
  harvest: { harvests: 3 },
  costs: { costs: 4, cost_categories: 4 },
};

/** The account a tutorial starts from; `empty` names the lists its pages must find empty. */
const before = (id, empty = []) => ({ list, summary, user }) => {
  const seen = ['wizard', ...(ORDER.indexOf(id) > ORDER.indexOf('inspection') ? ['diagnosis'] : [])];
  Object.assign(summary, NOTHING, ...ORDER.slice(0, ORDER.indexOf(id)).map((t) => HAS[t]), { onboarding: 'active', onboarding_progress: { seen, panel: 'open' } });
  Object.assign(user, { onboarding: 'active', onboarding_progress: { seen: [...seen], panel: 'open' } });
  for (const route of empty) list(route).length = 0;
};

const EVERYTHING = ['apiaries', 'beehives', 'inspections', 'inspections/avg', 'diagnosis/records', 'feeding', 'harvest', 'treatment-types', 'treatment-sessions', 'agenda', 'costs', 'cost-categories'];
/** No inspection yet: the dashboard has nothing to list or chart. */
const UNINSPECTED = ['inspections', 'inspections/avg', 'diagnosis/records'];
const guide = (v, text) => v.el('app-getting-started button', text);

Object.assign(SCENES, {
  'tutorial-apiary': {
    path: '/user/dashboard',
    captions: 'aside',
    account: before('apiary', EVERYTHING),
    write(method, route, body, list, summary) {
      if (method !== 'POST') return {};
      if (route === 'apiaries') {
        const created = SCENES.apiaries.write(method, route, body, list);
        // The API creates the hives the form asks for with the apiary.
        const hives = list('beehives');
        const count = Number(body.hives_number) || 0;
        hives.push(...Array.from({ length: count }, (_, i) => ({ id: 100 + hives.length + i, uuid: `bhm-new-${hives.length + i}`, number: hives.length + i + 1, apiary_id: created.id, queen: null })));
        summary.apiaries += 1;
        summary.beehives += count;
        return created;
      }
      if (route === 'beehives') {
        const created = SCENES.beehives.write(method, route, body, list);
        summary.beehives += created.length;
        return created;
      }
      return {};
    },
    async run(v) {
      await v.say('A new account opens with Getting started in the corner: seven short tutorials.', 4200);
      await v.say('The first one sets up an apiary and its hive.');
      await v.click(await v.named('Start the Apiary and hive tutorial'));
      await v.wait(2600);
      await v.say('An apiary is the place where your hives stand. The step\'s button opens the real form.');
      await v.click(await guide(v, 'Add apiary'));
      await v.wait(1500);
      await v.say('Give it a name, one hive and the date, and click the map to mark where it is.');
      await v.type(await v.field('Name', D), 'Hillside yard');
      await v.type(await v.field('Number of hives', D), '1');
      await v.date(await v.field('Date Established', D), TODAY);
      await v.el(`${D} google-map .gm-style`, null, { timeout: 20000 });
      await v.wait(1200);
      await v.click(await v.el(`${D} .apiary-form__map`), { dx: 0.47, dy: 0.42 });
      await v.wait(1600);
      await v.say('Save. The apiary is listed, and its first hive is created with it.');
      await v.click(await dialogButton(v, 'Add'));
      await row(v, 'Hillside yard');
      await v.wait(3200);
      await v.say('Both steps tick themselves, and the guide suggests the next tutorial.');
      await v.point(await v.el('app-getting-started .gs-finished'));
      await v.wait(4000);
      await v.say('More hives are added on Beehives: choose the apiary, enter how many, press Create.');
      await v.click(await v.el('.user-sidebar a, nav a', 'Beehives', { has: true }));
      await v.wait(1400);
      await v.choose('app-filter-bar select', 'Hillside yard');
      await v.type('#bh-count', '2');
      await v.click(await v.el('button', 'Create'));
      await v.wait(4200);
    },
  },
});

/** The guide's list is on screen: say which tutorial this is and open it. */
async function startTutorial(v, title, intro) {
  await v.say(intro);
  await v.point(await v.named(`Start the ${title} tutorial`));
  await v.wait(1800);
  await v.click(await v.named(`Start the ${title} tutorial`));
  await v.wait(1600);
}

Object.assign(SCENES, {
  'tutorial-feeding': {
    path: '/user/dashboard',
    captions: 'aside',
    account: before('feeding', ['feeding', ...UNINSPECTED]),
    write(method, route, body, list, summary) {
      const created = SCENES.feeding.write(method, route, body, list);
      if (method === 'POST') summary.feedings += created.length;
      return created;
    },
    async run(v) {
      await startTutorial(v, 'Feeding', 'The Feeding tutorial is one step: record what you gave your hives.');
      await v.say('A feeding is what you gave on one day: the kind of food and the quantity per hive.');
      await v.point(await guide(v, 'Add feeding'));
      await v.wait(3200);
      await v.click(await guide(v, 'Add feeding'));
      await v.wait(1200);
      await v.say('Choose the apiary and the date, then the food and how much each hive got.');
      await v.choose(await v.field('Apiary', D), 'Kalamos North');
      await v.date(await v.field('Date', D), TODAY);
      await v.choose(await v.field('Feeding Type', D), 'Stimulation');
      await v.choose(await v.field('Food Type', D), 'Sugar Syrup');
      await v.type(await v.field('Qty / Beehive', D), '2');
      await v.choose(await v.field('Unit', D), 'Lt');
      await v.say('Leave the hive on "All beehives" to record it for the whole apiary.');
      await v.point(await v.field('Beehive', D));
      await v.wait(3000);
      await v.say('Save. Every hive of the apiary gets its own record, and the step ticks itself.');
      await v.click(await dialogButton(v, 'Save'));
      await v.wait(4200);
      await v.say('Feeding lists every record by date. The filter at the top narrows it to one apiary or one hive.');
      await v.point('app-filter-bar select');
      await v.wait(4200);
    },
  },

  'tutorial-treatments': {
    path: '/user/dashboard',
    captions: 'aside',
    account: before('treatments', ['treatment-types', 'treatment-sessions', 'agenda', ...UNINSPECTED]),
    write(method, route, body, list, summary) {
      if (method === 'POST' && route === 'treatment-types') {
        summary.treatment_types += 1;
        return SCENES.treatments.write(method, route, body, list);
      }
      if (method === 'POST' && route === 'treatment-sessions') {
        const created = SCENES.treatmentSessions.write(method, route, body, list);
        const apiary = list('apiaries').find((a) => a.id === created.apiary_id);
        // Its one dose is on the To-Do list, as the API would put it.
        list('agenda').push({ type: 'treatment', title: `${created.treatment_type.name} — dose 1`, subtitle: `${apiary?.name} · ${created.beehive_ids?.length ?? 2} hives`, scheduled_date: created.start_date, is_overdue: false, entity_type: 'treatment_instance', entity_id: created.instances[0].id, session_id: created.id, apiary_id: created.apiary_id });
        summary.treatment_sessions += 1;
        return created;
      }
      if (route.startsWith('treatment-instances/')) {
        summary.treatment_doses_done += 1;
        return SCENES.todoList.write(method, route, body, list);
      }
      return {};
    },
    async run(v) {
      await startTutorial(v, 'Treatments', 'The Treatments tutorial has three steps: describe a treatment, apply it, and tick a dose.');
      await v.say('A treatment type is the treatment written down once: its name, the disease, the product and the dose.');
      await v.click(await guide(v, 'Add treatment type'));
      await v.wait(1200);
      await v.type(await v.field('Name', D), 'Thymol gel');
      await v.choose(await v.field('Disease', D), 'Varroa');
      await v.type(await v.field('Product', D), 'Thymol 25%');
      await v.type(await v.field('Dose', D), '1 tray');
      await v.wait(1000);
      await v.click(await dialogButton(v, 'Create'));
      await v.wait(2600);
      await v.say('A session is that type applied to the hives you tick, from a start date.');
      await v.click(await guide(v, 'Apply treatment'));
      await v.wait(1200);
      await v.date(await v.field('Start date', D), TODAY);
      await v.choose(await v.field('Apiary', D), 'Parnitha Ridge');
      await v.wait(2000);
      await v.click(await dialogButton(v, 'Apply treatment'));
      await v.wait(2600);
      await v.say('Every dose still to give is on the To-Do list with its date.');
      await v.click(await guide(v, 'Open To-Do'));
      await v.wait(2600);
      await v.say('Tick it there once the hives are treated. That was the last step.');
      await v.click('.todo-row__check');
      await v.wait(4000);
      await v.say('Treatment Sessions shows each session, its doses and how many are done.');
      await v.point(await v.el('app-getting-started .gs-finished'));
      await v.wait(4200);
    },
  },

  'tutorial-inspection': {
    path: '/user/dashboard',
    captions: 'aside',
    account(ctx) {
      // The reading the mock answers with is hive 14's, so that is the hive inspected.
      this.kept = { inspection: { ...ctx.list('inspections')[3] }, reading: { ...ctx.list('diagnosis/records')[0] } };
      before('inspection', UNINSPECTED)(ctx);
      // The reading it opens is of the inspection just saved.
      const full = ctx.list('diagnosis/records/504');
      Object.assign(full, { date: TODAY, record: { ...full.record, date: TODAY } });
    },
    write(method, route, body, list, summary) {
      if (method !== 'POST') return {};
      const created = { ...this.kept.inspection, added_by: undefined, ...body };
      list('inspections').unshift(created);
      list('diagnosis/records').push({ ...this.kept.reading, date: created.date });
      summary.inspections += 1;
      return created;
    },
    async run(v) {
      await startTutorial(v, 'Inspection and diagnosis', 'Inspection and diagnosis: record what you saw in a hive, then read what it needs.');
      await v.say('At the hive, the phone app records an inspection by voice. At a desk, the form takes the same readings.');
      await v.point(await v.el('app-getting-started .gs-box'));
      await v.wait(4600);
      await v.say('One hive, one date, and what you counted on its frames.');
      await v.click(await guide(v, 'Add inspection'));
      await v.wait(1200);
      await v.choose(await v.field('Apiary', D), 'Kalamos North');
      await v.choose(await v.field('Beehive', D), '14');
      await v.date(await v.field('Date', D), TODAY);
      for (const [label, value] of [['Frames', '8'], ['Population', '3'], ['Pollen', '1'], ['Honey', '1'], ['Egg', '1'], ['Closed Brood', '1']]) {
        await v.type(await v.field(label, D), value);
      }
      await v.wait(800);
      await v.click(await dialogButton(v, 'Save'));
      await v.wait(2600);
      await v.say('The inspection is read by rules the moment it is saved. "Diagnosis" on its row opens the reading.');
      await v.point(await v.named('Open the diagnosis of this inspection'));
      await v.wait(3400);
      await v.click(await guide(v, 'Open the diagnosis'));
      await v.wait(1600);
      await v.say('The risks, what to do, what to avoid and why.');
      await v.wait(5200);
      await v.click(await dialogButton(v, 'Close'));
      await v.wait(1400);
      await v.say('Every inspection is read the same way. Hives that need you are listed on the dashboard.');
      await v.point(await v.el('app-getting-started .gs-finished'));
      await v.wait(4400);
    },
  },

  'tutorial-harvest': {
    path: '/user/dashboard',
    captions: 'aside',
    account: before('harvest', ['harvest']),
    write(method, route, body, list, summary) {
      const created = SCENES.harvest.write(method, route, body, list);
      if (method === 'POST') summary.harvests += created.length;
      return created;
    },
    async run(v) {
      await startTutorial(v, 'Harvest', 'The Harvest tutorial is one step: record what you took.');
      await v.say('A harvest is what you took on one day: honey, pollen, royal jelly or propolis, and the total quantity.');
      await v.point(await guide(v, 'Add harvest'));
      await v.wait(3600);
      await v.click(await guide(v, 'Add harvest'));
      await v.wait(1200);
      await v.say('Choose the apiary and the date, then the product and the total you took.');
      await v.choose(await v.field('Apiary', D), 'Kalamos North');
      await v.date(await v.field('Date', D), TODAY);
      await v.choose(await v.field('Type', D), 'Honey');
      await v.type(await v.field('Honey variety', D), 'Thyme');
      await v.type(await v.field('Total Quantity', D), '48');
      await v.choose(await v.field('Unit', D), 'Kg');
      await v.wait(1200);
      await v.say('Save. The total is shared out among the hives of the apiary.');
      await v.click(await dialogButton(v, 'Save'));
      await v.wait(4200);
      await v.say('Harvest lists every record by date, and Export downloads what the filter shows.');
      await v.point(await v.el('app-export-menu button'));
      await v.wait(4200);
    },
  },

  'tutorial-costs': {
    path: '/user/dashboard',
    captions: 'aside',
    account: before('costs', ['costs', 'cost-categories']),
    write(method, route, body, list, summary) {
      const created = SCENES.financial.write(method, route, body, list);
      if (method === 'POST' && route === 'cost-categories') summary.cost_categories += 1;
      if (method === 'POST' && route === 'costs') summary.costs += 1;
      return created;
    },
    async run(v) {
      await startTutorial(v, 'Costs', 'The Costs tutorial has two steps: a category, then an entry under it.');
      await v.say('A category groups entries and marks them as income or outgoing.');
      await v.click(await guide(v, 'Add category'));
      await v.wait(1200);
      await v.type(await v.field('Name', D), 'Queens');
      await v.choose(await v.field('Type', D), 'Outgoing');
      await v.wait(1400);
      await v.click(await dialogButton(v, 'Save'));
      await v.wait(2800);
      await v.say('An entry is a date, a name, a category and an amount.');
      await v.click(await guide(v, 'Add cost'));
      await v.wait(1200);
      await costForm(v);
      await v.click(await dialogButton(v, 'Save'));
      await v.wait(3200);
      await v.say('Money coming in is entered the same way, under an income category.', 3800);
      await v.say('The charts on Financials are drawn from these entries.');
      await v.scroll(520);
      await v.wait(4200);
    },
  },

  'tutorial-around': {
    path: '/user/inspections',
    captions: 'aside',
    account(ctx) {
      before('around')(ctx);
      // A team of one: inviting someone is still to do.
      const team = ctx.list('team');
      team.members.length = 0;
      team.invitations.length = 0;
      Object.assign(ctx.user.team, { member_count: 0 });
    },
    async run(v) {
      await startTutorial(v, 'Around the app', 'The last tutorial is a walk around the app: where to look each day, and how to share your data or take it out.');
      await v.say('The dashboard lists every hive whose latest diagnosis is serious. The charts under it follow your inspections.');
      await v.click(await guide(v, 'Open the dashboard'));
      await v.wait(4600);
      await v.say('The calendar shows your inspections, feedings, harvests and treatments on their days.');
      await v.click(await guide(v, 'Open the calendar'));
      await v.wait(4200);
      await v.say('Your data, on Profile, downloads the whole account. Each records page has its own Export as well.');
      await v.click(await guide(v, 'Open Your data'));
      await v.wait(2400);
      // The card's button is under the panel: Fold is what a person would press too.
      await v.click(await v.named('Fold the getting started panel'));
      await v.wait(900);
      await v.click(await v.el('#your-data button.app-btn--primary'));
      await v.wait(2600);
      await v.click(await v.named('Open the getting started panel'));
      await v.wait(1400);
      await v.say('The data belongs to your team. A person you invite by email gets their own account in it.');
      await v.click(await guide(v, 'Invite member'));
      await v.wait(4200);
      await v.click(await dialogButton(v, 'Cancel'));
      await v.wait(1400);
      await v.say('All seven tutorials are done. They stay under Getting started in the sidebar.');
      await v.point(await v.el('app-getting-started .gs-finished'));
      await v.wait(4600);
    },
  },
});

/* ── The welcome video ───────────────────────────────────────
   One minute across the whole app, for the first row of "Getting started" and
   the top of the public help center (brief HELP-CENTER-AND-VIDEOS-2026-12-24).
   The account has records to show, and a guide that has not been started. */

Object.assign(SCENES, {
  welcome: {
    path: '/user/dashboard',
    account({ summary, user }) {
      Object.assign(summary, NOTHING, { onboarding: null, onboarding_progress: { seen: ['wizard'], panel: 'open' } });
      Object.assign(user, { onboarding: null, onboarding_progress: { seen: ['wizard'], panel: 'open' } });
    },
    write: (...args) => SCENES.inspections.write(...args),
    async run(v) {
      await v.say('This is BeehiveMind: one place for everything you know about your bees.', 4600);
      await v.go('/user/apiary');
      await v.say('Start with your apiaries, and the hives in each one.', 2600);
      await v.go('/user/apiary/1');
      await v.wait(1600);
      await v.go('/user/inspections');
      await v.click(await v.el('button', '+ Add Record'));
      await v.wait(500);
      await v.say('Record what you saw in each hive: by voice on the phone at the hive, or here afterwards.');
      await v.choose(await v.field('Apiary', D), 'Kalamos North');
      await v.choose(await v.field('Beehive', D), '12');
      await v.date(await v.field('Date', D), TODAY);
      for (const [label, value] of [['Frames', '10'], ['Population', '7'], ['Pollen', '2'], ['Honey', '5'], ['Egg', '3'], ['Closed Brood', '3']]) {
        // Set, not typed key by key: this video only passes through the form.
        await v.date(await v.field(label, D), value);
      }
      await v.click(await dialogButton(v, 'Save'));
      await v.wait(1600);
      await v.say('The app reads every inspection, and tells you which hives need attention and what to do first.');
      await v.click(await v.inside(await row(v, 'Survival'), 'button', 'Open the diagnosis of this inspection'));
      await v.wait(4400);
      await v.click(await dialogButton(v, 'Close'));
      await v.go('/user/treatments');
      await v.say('Plan a treatment once, and every dose still to give waits on your to-do list.', 2400);
      await v.go('/user/todo/list');
      await v.wait(2600);
      await v.go('/user/feeding');
      await v.say('Feeding, harvests and costs are kept the same way, so you can see what the bees gave and what they cost.', 1700);
      await v.go('/user/harvest');
      await v.wait(1700);
      await v.go('/user/financial');
      await v.wait(2400);
      await v.go('/app');
      await v.say('In the field, the phone app records an inspection from your voice, while your hands stay on the frames.', 5400, { top: true });
      await v.go('/user/dashboard');
      await v.say('Getting started, in the corner, takes you through all of this, one step at a time.', 0, { aside: true });
      await v.click(await v.el('.user-sidebar a, .user-sidebar button, nav a, nav button', 'Getting started', { has: true }));
      await v.point(await v.named('Start the Apiary and hive tutorial'));
      await v.wait(4800);
    },
  },
});
