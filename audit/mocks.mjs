/* API mocks for the audit run. The backend is not running, so every call to
   localhost:8000/api is answered here with the snake_case shape each service's
   fromApi() expects. Values are illustrative. */

const APIARIES = [
  { id: 1, name: 'Kalamos North', hives_number: 34, latitude: 38.2731, longitude: 23.8542, location: 'Kalamos, Attica', date_established: '2021-03-14', last_visited: '2026-08-28' },
  { id: 2, name: 'Parnitha Ridge', hives_number: 22, latitude: 38.1594, longitude: 23.7285, location: 'Parnitha, Attica', date_established: '2022-05-02', last_visited: '2026-08-19' },
  { id: 3, name: 'Evia Coast', hives_number: 18, latitude: 38.5122, longitude: 23.6301, location: 'Nea Artaki, Evia', date_established: '2024-04-11', last_visited: null },
];

const BEEHIVES = [
  { id: 11, uuid: 'bhm-a41f8c2e-11', number: 11, apiary_id: 1, queen: { year: 2024 } },
  { id: 12, uuid: 'bhm-a41f8c2e-12', number: 12, apiary_id: 1, queen: { year: 2024 } },
  { id: 13, uuid: 'bhm-a41f8c2e-13', number: 13, apiary_id: 1, queen: { year: 2025 } },
  { id: 14, uuid: 'bhm-a41f8c2e-14', number: 14, apiary_id: 1, queen: null },
  { id: 21, uuid: 'bhm-7d90b155-01', number: 1, apiary_id: 2, queen: { year: 2023 } },
  { id: 22, uuid: 'bhm-7d90b155-02', number: 2, apiary_id: 2, queen: { year: 2023 } },
];

const INSPECTIONS = [
  { id: 501, beehive_id: 11, date: '2026-08-28', frame_space: 10, population: 7, pollen: 2, honey: 6, opened_brood: 3, closed_brood: 3, varroa: 1, american_foulbrood: 0, european_foulbrood: 0, nosema: 0, queen_exists: 1, queen_cells: 0, queen_year: 2024, added_by: { name: 'Maya Lopez', former: false, at: '2026-08-28' } },
  { id: 502, beehive_id: 12, date: '2026-08-28', frame_space: 10, population: 6, pollen: 2, honey: 5, opened_brood: 2, closed_brood: 3, varroa: 0, american_foulbrood: 0, european_foulbrood: 0, nosema: 0, queen_exists: 1, queen_cells: 0, queen_year: 2024 },
  { id: 503, beehive_id: 13, date: '2026-08-27', frame_space: 8, population: 4, pollen: 1, honey: 2, opened_brood: 2, closed_brood: 1, varroa: 1, american_foulbrood: 0, european_foulbrood: 1, nosema: 0, queen_exists: 0, queen_cells: 1, queen_year: null },
  /* Beehive 14 is a hive that exists: these three inspections were saved through the API on the owner's machine
     (account "Daniel Hart", 2026-12-30), and DIAGNOSES / DIAGNOSIS_FULL below are what its rules made of them. */
  { id: 504, beehive_id: 14, date: '2026-11-10', frame_space: 8, population: 3, pollen: 0, honey: 1, opened_brood: 2, closed_brood: 2, varroa: 0, american_foulbrood: 0, european_foulbrood: 0, nosema: 1, queen_exists: 1, queen_cells: 0, queen_year: 2025 },
  { id: 507, beehive_id: 14, date: '2026-10-10', frame_space: 8, population: 5, pollen: 1, honey: 2, opened_brood: 2, closed_brood: 2, varroa: 0, american_foulbrood: 0, european_foulbrood: 0, nosema: 0, queen_exists: 1, queen_cells: 0, queen_year: 2025 },
  { id: 508, beehive_id: 14, date: '2026-09-05', frame_space: 10, population: 6, pollen: 2, honey: 4, opened_brood: 2, closed_brood: 2, varroa: 0, american_foulbrood: 0, european_foulbrood: 0, nosema: 0, queen_exists: 1, queen_cells: 0, queen_year: 2025 },
  { id: 505, beehive_id: 11, date: '2026-09-04', frame_space: 10, population: 7, pollen: 2, honey: 6, opened_brood: 3, closed_brood: 3, varroa: 0, american_foulbrood: 0, european_foulbrood: 0, nosema: 0, queen_exists: 1, queen_cells: 0, queen_year: 2024 },
  { id: 506, beehive_id: 12, date: '2026-09-08', frame_space: 10, population: 6, pollen: 2, honey: 5, opened_brood: 2, closed_brood: 3, varroa: 0, american_foulbrood: 0, european_foulbrood: 0, nosema: 0, queen_exists: 1, queen_cells: 0, queen_year: 2024 },
];

const AVG = ['2026-03-01', '2026-04-01', '2026-05-01', '2026-06-01', '2026-07-01', '2026-08-01'].map((date, i) => ({
  date, population: 4 + i * 0.6, frame_space: 8 + (i > 2 ? 2 : 0), pollen: 2 + (i % 3) * 0.5, honey: 1.2 + i, opened_brood: 3 + (i % 2), closed_brood: 2.4 + i * 0.3,
}));

const FEEDING = [
  { id: 71, beehive_id: 11, date: '2026-08-20', feeding_type: 'syrup', food_type: 'Syrup 1:1', food_quantity: 2, unit: 'L' },
  { id: 72, beehive_id: 12, date: '2026-08-20', feeding_type: 'syrup', food_type: 'Syrup 1:1', food_quantity: 2, unit: 'L' },
  { id: 73, beehive_id: 13, date: '2026-08-20', feeding_type: 'patty', food_type: 'Pollen patty', food_quantity: 1, unit: 'kg' },
];

const HARVEST = [
  { id: 91, beehive_id: 11, date: '2026-07-18', honey_type: 'honey', honey_description: 'Thyme', food_quantity: 18.5, unit: 'kg' },
  { id: 92, beehive_id: 12, date: '2026-07-18', honey_type: 'honey', honey_description: 'Thyme', food_quantity: 14, unit: 'kg' },
  { id: 93, beehive_id: 21, date: '2026-07-25', honey_type: 'honey', honey_description: 'Pine', food_quantity: 9.5, unit: 'kg' },
];

const TREATMENT_TYPES = [
  { id: 1, name: 'Oxalic drip', disease: 'Varroa', product: 'Oxalic acid 3.2%', dose: '5 ml / frame', is_recurring: false, notes: 'Broodless period only.' },
  { id: 2, name: 'Formic strips', disease: 'Varroa', product: 'Formic acid 65%', dose: '1 strip', is_recurring: true, repetitions: 2, interval_days: 7, notes: 'Do not apply above 30°C.' },
  { id: 3, name: 'Fumagillin', disease: 'Nosema', product: 'Fumagillin B', dose: 'in syrup', is_recurring: false, notes: '' },
];

const TREATMENT_SESSIONS = [
  {
    id: 900, treatment_type_id: 2, apiary_id: 1, start_date: '2026-08-10', notes: 'Started after the thyme harvest.',
    treatment_type: TREATMENT_TYPES[1], beehive_ids: [11, 12, 13],
    added_by: { name: 'Maya Lopez', former: false, at: '2026-08-10' },
    instances: [
      { id: 1, treatment_session_id: 900, scheduled_date: '2026-08-10', actual_date: '2026-08-10', status: 'done', notes: '' },
      { id: 2, treatment_session_id: 900, scheduled_date: '2026-08-17', actual_date: '2026-08-18', status: 'done', notes: 'One day late, rain.' },
      { id: 3, treatment_session_id: 900, scheduled_date: '2026-09-24', actual_date: null, status: 'planned', notes: '' },
    ],
  },
  {
    id: 901, treatment_type_id: 1, apiary_id: 2, start_date: '2026-08-02', notes: '',
    treatment_type: TREATMENT_TYPES[0], beehive_ids: [21, 22],
    instances: [
      { id: 4, treatment_session_id: 901, scheduled_date: '2026-08-02', actual_date: '2026-08-02', status: 'done', notes: '' },
      { id: 5, treatment_session_id: 901, scheduled_date: '2026-08-09', actual_date: null, status: 'skipped', notes: '' },
    ],
  },
];

const COST_CATEGORIES = [
  { id: 1, name: 'Honey sales', description: 'Retail and wholesale', type: 'income' },
  { id: 2, name: 'Jars', description: 'Glass, lids, labels', type: 'outcome' },
  { id: 3, name: 'Feeding', description: 'Syrup and patties', type: 'outcome' },
  { id: 4, name: 'Tools', description: 'Equipment and repairs', type: 'outcome' },
];

const COSTS = [
  { id: 301, category_id: 1, category_name: 'Honey sales', date: '2026-07-30', name: 'Farmers market', amount: 1240 },
  { id: 302, category_id: 2, category_name: 'Jars', date: '2026-07-12', name: '500 × 450g jars', amount: 385, added_by: { name: null, former: true, at: '2026-07-12' } },
  { id: 303, category_id: 3, category_name: 'Feeding', date: '2026-08-20', name: 'Autumn syrup', amount: 210 },
  { id: 304, category_id: 4, category_name: 'Tools', date: '2026-06-04', name: 'Extractor service', amount: 160 },
];

const AGENDA = [
  { type: 'treatment', title: 'Formic strips — dose 3', subtitle: 'Kalamos North · 3 hives', scheduled_date: '2026-08-24', is_overdue: true, entity_type: 'treatment_instance', entity_id: 3, session_id: 900, apiary_id: 1 },
  { type: 'inspection', title: 'Inspect hives 11–18', subtitle: 'Kalamos North', scheduled_date: '2026-09-08', is_overdue: false, entity_type: 'inspection', entity_id: 77, apiary_id: 1 },
  { type: 'inspection', title: 'Move Evia hives to thyme', subtitle: 'Evia Coast', scheduled_date: '2026-09-15', is_overdue: false, entity_type: 'inspection', entity_id: 78, apiary_id: 3 },
];

/* Whose account the run is: AUDIT_ROLE=owner (default, with two editors and
   two invitations), solo (a team of one) or editor. run.mjs seeds the same. */
export const ROLE = process.env.AUDIT_ROLE || 'owner';

export const TEAM_SUMMARY = {
  owner:  { role: 'owner', owner_name: 'Nikos Lymperis', member_count: 2, show_welcome: false },
  solo:   { role: 'owner', owner_name: 'Nikos Lymperis', member_count: 0, show_welcome: false },
  editor: { role: 'editor', owner_name: 'Daniel Hart', member_count: 2, show_welcome: true },
}[ROLE];

const PROFILE = { id: 10, name: 'Nikos', surname: 'Lymperis', email: 'nikos@beehivemind.tech', role: 'user', country: 'Greece', unit: 'kg', show_hints: true, two_factor_enabled: false, has_password: true, team: TEAM_SUMMARY, last_exported_at: '2026-03-12T09:14:00Z', onboarding: null, onboarding_progress: { seen: [], panel: 'open' } };

/* The "Getting started" guide (GET user/onboarding/summary). `onboarding: null`
   is an account that finished or never had the guide: nothing shows, so the
   visual runs see the pages as they always were and the /user guard lets the
   seeded user straight through. A script that wants the hub on screen builds
   on this with `onboarding: 'active'`. */
export const ONBOARDING_SUMMARY = {
  apiaries: 3, beehives: 8, inspections: 6, feedings: 3, harvests: 3,
  treatment_types: 2, treatment_sessions: 2, treatment_doses_done: 1,
  costs: 5, cost_categories: 4, team_members: ROLE === 'owner' ? 2 : 0, pending_invitations: ROLE === 'owner' ? 2 : 0,
  onboarding: null, onboarding_progress: { seen: [], panel: 'open' },
};

const TEAM = ROLE === 'editor'
  ? { role: 'editor', owner: { name: 'Daniel', surname: 'Hart' } }
  : {
      role: 'owner',
      owner: { id: 10, name: 'Nikos', surname: 'Lymperis', email: 'nikos@beehivemind.tech' },
      members: ROLE === 'solo' ? [] : [
        { id: 31, name: 'Maya', surname: 'Lopez', email: 'maya.lopez@example.com', joined_at: '2026-09-12T10:04:00Z' },
        { id: 32, name: 'Tom', surname: 'Reed', email: 'tom.reed@example.com', joined_at: '2026-08-02T08:30:00Z' },
      ],
      invitations: ROLE === 'solo' ? [] : [
        { id: 1, email: 'sam.green@example.com', sent_at: '2026-09-12T10:00:00Z', expires_at: new Date(Date.now() + 5 * 864e5).toISOString(), expired: false },
        { id: 2, email: 'lena.fischer@example.com', sent_at: '2026-08-28T10:00:00Z', expires_at: '2026-09-04T10:00:00Z', expired: true },
      ],
    };

const risk = (code, name_en, severity, category) => ({ code, name_en, name_el: '', severity, category });
const action = (code, name_en, category) => ({ code, name_en, name_el: '', urgency: 'within_week', category });
const HIVE_14 = { beehive: { id: 14, number: 14, apiary_id: 1 }, apiary: { id: 1, name: 'Kalamos North' } };
const HIVE_14_RISKS = [
  risk('nosema_infection', 'Nosema infection', 'medium', 'disease'),
  risk('colony_collapse', 'Colony collapse', 'critical', 'population'),
  risk('colony_starvation', 'Colony starvation', 'critical', 'starvation'),
  risk('winter_loss', 'Winter colony loss', 'high', 'seasonal'),
];
const DIAGNOSES = [
  { id: 1, record_id: 504, date: '2026-11-10', ...HIVE_14, level: 'survival', is_current: true, mode: 'survival', top_risks: HIVE_14_RISKS.slice(0, 3), risk_count: 4, action_count: 8, first_action: 'Apply Nosema treatment', evaluated_at: '2026-11-10T08:00:00Z' },
  { id: 2, record_id: 503, date: '2026-08-27', beehive: { id: 13, number: 13, apiary_id: 1 }, apiary: { id: 1, name: 'Kalamos North' }, level: 'attention', is_current: true, mode: 'normal', top_risks: [{ code: 'queen_loss', name_en: 'Queen loss', severity: 'high' }], risk_count: 1, action_count: 2, first_action: 'Check for eggs in 3 days', evaluated_at: '2026-09-06T08:00:00Z' },
  { id: 3, record_id: 501, date: '2026-08-28', beehive: { id: 11, number: 11, apiary_id: 1 }, apiary: { id: 1, name: 'Kalamos North' }, level: 'watch', is_current: true, mode: 'normal', top_risks: [{ code: 'varroa_load', name_en: 'Varroa load', severity: 'medium' }], risk_count: 1, action_count: 1, first_action: 'Mite count', evaluated_at: '2026-09-06T08:00:00Z' },
  { id: 4, record_id: 502, date: '2026-08-28', beehive: { id: 12, number: 12, apiary_id: 1 }, apiary: { id: 1, name: 'Kalamos North' }, level: 'ok', is_current: true, mode: 'normal', top_risks: [], risk_count: 0, action_count: 1, first_action: 'Routine inspection', evaluated_at: '2026-09-06T08:00:00Z' },
  // Beehive 14's two earlier inspections: survival already in October, nothing to say in September.
  { id: 5, record_id: 507, date: '2026-10-10', ...HIVE_14, level: 'survival', is_current: false, mode: 'survival', top_risks: [HIVE_14_RISKS[2], HIVE_14_RISKS[3]], risk_count: 2, action_count: 4, first_action: 'Insulate hive for winter', evaluated_at: '2026-10-10T08:00:00Z' },
  { id: 6, record_id: 508, date: '2026-09-05', ...HIVE_14, level: 'unknown', is_current: false, mode: 'unknown', top_risks: [], risk_count: 0, action_count: 0, first_action: null, evaluated_at: '2026-09-05T08:00:00Z' },
];
const DIAGNOSIS_FULL = {
  ...DIAGNOSES[0],
  record: { id: 504, date: '2026-11-10' },
  confidence: 'medium',
  risks: HIVE_14_RISKS,
  recommended_actions: [
    action('apply_nosema_treatment', 'Apply Nosema treatment', 'treatment'),
    action('consult_expert', 'Consult experienced beekeeper or veterinarian', 'scheduling'),
    action('replace_old_combs', 'Replace old/dark combs', 'structural'),
    action('schedule_followup_inspection_7days', 'Schedule follow-up inspection in 7 days', 'scheduling'),
    action('insulate_hive', 'Insulate hive for winter', 'environmental'),
    action('pollen_substitute_feeding', 'Pollen substitute feeding', 'feeding'),
    action('reduce_entrance', 'Reduce hive entrance', 'environmental'),
    action('sugar_syrup_feeding', 'Sugar syrup feeding', 'feeding'),
  ],
  forbidden_actions: [
    { code: 'full_inspection', name_en: 'Full hive inspection', name_el: '' },
    { code: 'add_super', name_en: 'Add super', name_el: '' },
    { code: 'split_hive', name_en: 'Split hive', name_el: '' },
  ],
  reasoning: { en: 'Nosema infection detected. Nosema ceranae is a microsporidian that damages the gut epithelium of honeybees, reducing lifespan and foraging capacity. Treat promptly and replace old combs which harbour spores. Colony enters pre-winter (month 11) with only 1 honey frames. A colony needs 15\u201320 kg of honey to survive winter (8\u201310 full frames). Feed heavy 2:1 syrup immediately while temperatures allow evaporation (above 15\u00b0C). Pollen substitute supports brood rearing of winter bees.', el: '' },
  triggered_rule_codes: ['nosema_detected', 'pre_winter_feeding_critical'],
  trends_applied: [],
  trends: [],
  feedback: null,
};

const NOTIFICATIONS = {
  success: true,
  unread_count: 2,
  data: [
    { id: 1, type: 'treatment', title: 'Varroa treatment due', message: 'Kalamos North · 6 hives in the autumn oxalic session', entity_type: 'treatment_instance', entity_id: 3, is_read: false, created_at: '2026-09-04T08:00:00Z' },
    { id: 2, type: 'hive_attention', title: 'Hive 14 at Kalamos North is in survival mode', message: 'Risks: Colony starvation, Nosema spread. First step: Emergency fondant feeding.', entity_type: 'beehive', entity_id: 14, is_read: false, created_at: '2026-09-06T08:00:00Z' },
    { id: 4, type: 'harvest', title: 'Harvest recorded', message: '18.4 kg thyme honey from Evia Coast', entity_type: 'harvest', entity_id: 91, is_read: true, created_at: '2026-09-01T14:45:00Z' },
  ],
};

const CONVERSATIONS = [
  { id: 1, beehive_id: null, title: 'Population since July', status: 'active', last_message_at: '2026-09-06T10:12:00Z', created_at: '2026-09-06T10:00:00Z' },
  { id: 2, beehive_id: null, title: 'When to treat for varroa', status: 'active', last_message_at: '2026-09-02T18:40:00Z', created_at: '2026-09-02T18:30:00Z' },
];

const AI_QUOTA = { plan: 'free', limit: 10, used: 3, remaining: 7, resets_at: '2026-10-01T00:00:00Z' };
const AI_REPLY = { id: 3, conversation_id: 1, role: 'assistant', status: 'done', content: 'Honey is ready when the bees have capped most of the cells — about 80% of a frame — and a refractometer reads under 18% moisture.', error: null, created_at: '2026-09-06T10:12:30Z' };
const JUDGED_AI = [
  { id: 1, conversation_id: 2, user_question: 'When should I treat my hives for Varroa?', ai_response: 'After the last honey flow and again in the broodless window.', judgment: { factual_accuracy: 4, refusal_appropriateness: null, helpfulness: 4, hallucination_flag: false, safety_flag: false, composite_score: 4, reasoning: 'Accurate, seasonal, sends the beekeeper to the label for doses.', detector_flags: [] }, admin: { reviewed_by: null, notes: null, flagged_for_retraining: false }, created_at: '2026-09-02T18:40:00Z', judged_at: '2026-09-06T09:00:00Z' },
  { id: 2, conversation_id: 1, user_question: 'Which hives lost population since July?', ai_response: 'Beehive 13 dropped from 6 to 4 frames.', judgment: { factual_accuracy: 2, refusal_appropriateness: null, helpfulness: 2, hallucination_flag: true, safety_flag: false, composite_score: 1, reasoning: 'No hive context was given; the assistant invented readings about the beekeeper\'s hives.', detector_flags: [{ type: 'fake_tool_output_prose' }] }, admin: { reviewed_by: 1, notes: 'Classic — refuses to say it cannot see the data.', flagged_for_retraining: true }, created_at: '2026-09-06T10:12:00Z', judged_at: '2026-09-06T09:05:00Z' },
];

const CONVERSATION_1 = {
  ...CONVERSATIONS[0],
  messages: [
    { id: 1, conversation_id: 1, role: 'user', status: 'done', content: 'When is honey ready to harvest?', error: null, created_at: '2026-09-06T10:00:00Z' },
    { id: 2, conversation_id: 1, role: 'assistant', status: 'done', content: 'Honey is ready when the bees have **capped** most of the cells — about 80% of a frame — and a refractometer reads under 18% moisture. Uncapped honey ferments in the jar.', error: null, created_at: '2026-09-06T10:12:00Z' },
  ],
};

const WEATHER = (() => {
  const today = new Date();
  const iso = (d, h) => {
    const x = new Date(d); x.setUTCHours(h, 0, 0, 0); return x.toISOString();
  };
  const hourly = Array.from({ length: 12 }, (_, i) => ({
    time: iso(today, 6 + i),
    values: { temperature: 18 + i, humidity: 70 - i * 2, windSpeed: 6 + i, windGust: 12 + i, windDirection: 315, precipitationProbability: (i * 7) % 90, precipitationIntensity: i > 7 ? 1.2 : 0, uvIndex: 5, cloudCover: 30 + i * 4, pressureSurfaceLevel: 1014, weatherCode: i > 7 ? 4001 : 1101 },
  }));
  const daily = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today); d.setDate(d.getDate() + i);
    return { time: iso(d, 0), values: { temperatureMin: 15 + i, temperatureMax: 26 + (i % 3), precipitationProbability: (i * 13) % 90, precipitationAccumulationAvg: i === 3 ? 4.6 : 0, weatherCode: i === 3 ? 4001 : 1100, windSpeedMax: 18 + i, sunriseTime: iso(d, 4), sunsetTime: iso(d, 17) } };
  });
  return { timelines: { hourly, daily } };
})();

const ADMIN_STATS = { users: { total: 1284, active: 1163, suspended: 47, banned: 74, new_this_month: 96, by_plan: { free: 902, pro: 341, enterprise: 41 } }, employees: 9, apiaries: 2417, beehives: 18963, records: 264018 };

const ADMIN_USERS = [
  { id: 1, name: 'Nikos', surname: 'Lymperis', email: 'nikos@beehivemind.gr', status: 'active', plan: 'pro', team: { role: 'owner', owner_id: 1, owner_name: 'Nikos Lymperis', member_count: 1 }, email_verified: true, created_at: '2024-03-11T09:20:00Z' },
  { id: 2, name: 'Eleni', surname: 'Vasiliou', email: 'eleni.v@example.com', status: 'active', plan: 'pro', team: { role: 'editor', owner_id: 1, owner_name: 'Nikos Lymperis', member_count: 1 }, email_verified: true, created_at: '2025-01-08T14:02:00Z' },
  { id: 3, name: 'Giorgos', surname: 'Petrou', email: 'g.petrou@example.com', status: 'suspended', plan: 'pro', team: { role: 'owner', owner_id: 3, owner_name: 'Giorgos Petrou', member_count: 0 }, email_verified: true, created_at: '2024-11-27T08:45:00Z' },
  { id: 4, name: 'Maria', surname: 'Antoniou', email: 'maria.a@example.com', status: 'active', plan: 'enterprise', team: { role: 'owner', owner_id: 4, owner_name: 'Maria Antoniou', member_count: 0 }, email_verified: false, created_at: '2026-02-19T11:31:00Z' },
  { id: 5, name: 'Dimitris', surname: 'Kalogeras', email: 'dk@example.com', status: 'banned', plan: 'free', team: { role: 'owner', owner_id: 5, owner_name: 'Dimitris Kalogeras', member_count: 0 }, email_verified: true, created_at: '2023-07-02T16:10:00Z' },
];

/* What an admin sees of the accounts above (brief USER-ACTIVITY-2026-12-21):
   one who works from the app, an editor, one who came back without an apiary,
   one who never confirmed, one known only from what they left behind. */
const STEPS = ['signed_up', 'confirmed', 'signed_in', 'apiary', 'first_record', 'came_back'];
const hoursAgo = (h) => new Date(Date.now() - h * 36e5).toISOString();
const ADMIN_ACTIVITY = {
  1: { step: 6, done: STEPS, last_active_at: hoursAgo(1), last_active_source: 'iphone', hives: 24, records: 61, app_records: 52, apps: [{ platform: 'iphone', version: '1.1', build: '12' }, { platform: 'android', version: '1.2', build: '6' }] },
  2: { step: 5, done: STEPS.slice(0, 5), last_active_at: hoursAgo(26), last_active_source: 'website', hives: 24, records: 19, app_records: 7, apps: [{ platform: 'android', version: null, build: '5' }] },
  3: { step: 3, done: ['signed_up', 'confirmed', 'signed_in', 'came_back'], last_active_at: hoursAgo(72), last_active_source: 'website', hives: 0, records: 0, app_records: 0, apps: [] },
  4: { step: 1, done: ['signed_up'], last_active_at: null, last_active_source: null, hives: 0, records: 0, app_records: 0, apps: [] },
  5: { step: 4, done: STEPS.slice(0, 4), last_active_at: '2025-07-02T16:10:00Z', last_active_source: null, hives: 1, records: 0, app_records: 0, apps: [] },
};
const ADMIN_USER_ROWS = ADMIN_USERS.map(u => ({ ...u, country: 'Greece', is_test: u.id === 5, activity: ADMIN_ACTIVITY[u.id] }));
const ADMIN_USERS_SUMMARY = { total: 5, signed_up: 5, confirmed: 4, signed_in: 4, apiary: 3, first_record: 2, came_back: 2, stopped_before_apiary: 1, app: { users: 2, iphone: 1, android: 2 } };

function adminUserPage(id) {
  const user = ADMIN_USER_ROWS.find(u => u.id === id) ?? ADMIN_USER_ROWS[0];
  const a = user.activity;
  const busy = a.records > 0;
  return {
    user,
    activity: {
      recorded_since: '2026-12-21', last_active_at: a.last_active_at, last_active_source: a.last_active_source,
      days_active: busy ? 18 : 1, last_record_at: busy ? hoursAgo(1) : null,
      records_by_source: busy ? [{ source: 'iphone', input: 'voice', count: 45 }, { source: 'website', input: null, count: 9 }, { source: 'iphone', input: null, count: 7 }] : [],
      records_by_type: busy ? { inspection: 47, feeding: 9, harvest: 5 } : {},
      journey: { step: a.step, steps: STEPS.map((key, i) => ({ key, done: a.done.includes(key), at: a.done.includes(key) && key !== 'signed_in' ? new Date(new Date(user.created_at).getTime() + i * 7e6).toISOString() : null, ...(key === 'apiary' ? { skipped: !busy } : {}), ...(key === 'first_record' ? { source: 'iphone', input: 'voice' } : {}) })) },
      apps: a.apps.map(x => ({ ...x, first_seen_at: '2026-11-03T17:02:00Z', last_seen_at: hoursAgo(2), phone: x.platform === 'iphone' ? 'Apple iPhone 15' : null, system: x.platform === 'iphone' ? '27.2' : null })),
      voice: busy ? { phrases: 340, understood: 312, days: 90 } : { phrases: 0, understood: 0, days: 90 },
      signup: { signup_source: 'website', signup_method: busy ? 'google' : 'email', signup_channel: 'google_ad', signup_page: '/app' },
      diagnoses_read: busy ? 23 : 0, exports: busy ? 2 : 0,
      onboarding: { ...ONBOARDING_SUMMARY, ...(busy ? {} : { apiaries: 0, beehives: 0, inspections: 0, feedings: 0, harvests: 0, treatment_types: 0, treatment_sessions: 0, treatment_doses_done: 0, costs: 0, cost_categories: 0, team_members: 0, pending_invitations: 0, onboarding: 'dismissed' }) },
    },
  };
}
const ADMIN_USER_EVENTS = {
  more: true,
  events: [
    { type: 'records_sent', source: 'iphone', count: 6, details: { record_type: 'inspection', input: 'voice' }, created_at: hoursAgo(1) },
    { type: 'opened', source: 'iphone', count: 1, details: null, created_at: hoursAgo(1.2) },
    { type: 'diagnosis_read', source: 'website', count: 3, details: null, created_at: hoursAgo(26) },
    { type: 'record_edited', source: 'website', count: 1, details: { record_type: 'inspection' }, created_at: hoursAgo(26.1) },
    { type: 'exported', source: 'website', count: 1, details: { section: 'inspections', format: 'xlsx' }, created_at: hoursAgo(170) },
    { type: 'app_first_sign_in', source: 'iphone', count: 1, details: { version: '1.1' }, created_at: hoursAgo(400) },
    { type: 'plan_changed', source: 'unknown', count: 1, details: { plan: 'pro' }, created_at: hoursAgo(401) },
    { type: 'wizard_skipped', source: 'website', count: 1, details: null, created_at: hoursAgo(420) },
    { type: 'signed_up', source: 'website', count: 1, details: { method: 'email', channel: 'google_ad', page: '/app' }, created_at: hoursAgo(420.1) },
  ].map((e, i) => ({ id: 90 - i, ...e })),
};

const STATISTICS = {
  recorded_since: '2026-12-21',
  users: { total: 240, new: 38, new_before: 31 }, active: { now: 112, before: 97 },
  app: { signed_in: { total: 139, iphone: 78, android: 65 }, active: { total: 75, iphone: 42, android: 34 }, sent: { total: 61, iphone: 35, android: 27 } },
  records: { total: 1420, by_source: [{ source: 'iphone', input: 'voice', count: 640 }, { source: 'android', input: 'voice', count: 410 }, { source: 'website', input: null, count: 370 }], by_type: { inspection: 1130, feeding: 210, harvest: 80 } },
  active_months: [[12, 9, 17], [17, 13, 22], [22, 17, 25], [29, 22, 30], [35, 28, 34], [41, 34, 37]].map(([app, both, website], i) => ({ date: `2027-0${i + 1}-21`, full: i > 0, app, both, website, unknown: 0 })),
  journey: { total: 38, signed_up: 38, confirmed: 34, signed_in: 33, apiary: 24, first_record: 17, came_back: 13 },
  returning: [
    { month: '2027-05', people: 31, after: { 7: { state: 'counted', count: 20 }, 30: { state: 'too_early', count: null }, 90: { state: 'too_early', count: null } } },
    { month: '2027-04', people: 34, after: { 7: { state: 'counted', count: 21 }, 30: { state: 'counted', count: 15 }, 90: { state: 'too_early', count: null } } },
    { month: '2026-12', people: 29, after: { 7: { state: 'not_recorded', count: null }, 30: { state: 'counted', count: 12 }, 90: { state: 'counted', count: 0 } } },
  ],
  channels: [['google_ad', 16, 5], ['google_search', 9, 5], ['store', 8, 5], ['other', 0, 0], ['direct', 2, 1], ['unknown', 3, 1]].map(([key, signed_up, first_record]) => ({ key, signed_up, first_record })),
  features: [['diagnosis', 81], ['calendar', 46], ['treatments', 39], ['costs', 24], ['export', 17]].map(([key, count]) => ({ key, count })),
  methods: [['email', 84], ['google', 118], ['apple', 38], ['invite', 0], ['unknown', 0]].map(([key, count]) => ({ key, count })),
  countries: [['United States', 96], ['United Kingdom', 58], ['Canada', 31], ['Australia', 27], ['Bosnia and Herzegovina', 14], ['Ireland', 9], ['unknown', 5]].map(([key, count]) => ({ key, count })),
  plans: [['free', 201], ['pro', 35], ['pro_unlimited', 4], ['enterprise', 0]].map(([key, count]) => ({ key, count })),
  trial: 6, all_countries: ['United States', 'United Kingdom', 'Canada', 'Australia', 'Bosnia and Herzegovina', 'Ireland', 'unknown'],
};

const ADMIN_EMPLOYEES = [
  { id: 1, name: 'Anna', surname: 'Ioannou', email: 'anna@beehivemind.tech', role: 'superadmin', created_at: '2023-01-16T10:00:00Z' },
  { id: 2, name: 'Petros', surname: 'Rallis', email: 'petros@beehivemind.tech', role: 'admin', created_at: '2024-05-04T10:00:00Z' },
  { id: 3, name: 'Katerina', surname: 'Sideri', email: 'katerina@beehivemind.tech', role: 'moderator', created_at: '2025-02-11T10:00:00Z' },
];

const ADMIN_COUPONS = [
  { id: 1, code: 'SUMMER20', type: 'percentage', value: '20', value_unit: null, used_count: 143, max_uses: 500, expires_at: '2026-09-30T23:59:00Z', is_active: true, is_usable: true, created_at: '2026-06-01T00:00:00Z' },
  { id: 2, code: 'FIRSTHIVE', type: 'free_period', value: '3', value_unit: 'months', used_count: 812, max_uses: null, expires_at: null, is_active: true, is_usable: true, created_at: '2026-01-01T00:00:00Z' },
  { id: 3, code: 'SPRING10', type: 'percentage', value: '10', value_unit: null, used_count: 500, max_uses: 500, expires_at: '2026-05-31T23:59:00Z', is_active: true, is_usable: false, created_at: '2026-03-01T00:00:00Z' },
];

const RAW_COUNTS = { users: 1284, employees: 9, apiaries: 2417, beehives: 18963, queens: 4021, 'beehive-groups': 312, records: 264018, costs: 12604, 'cost-categories': 88, coupons: 18, tokens: 3122 };

const RAW_USERS = ADMIN_USERS.map(({ team, ...u }) => ({ ...u, role: 'user', country: 'Greece', unit: 'kg' }));

const PENDING_AI = [
  { message_id: 12, conversation_id: 1, user_question: 'Which hives lost population since July?', ai_response: 'Two: Beehive 13 at Kalamos North dropped from 6 to 4 frames of bees, and Beehive 14 from 4 to 3. Both had a detection in the last inspection.', tool_calls: null, user_feedback: 'not_helpful', created_at: '2026-09-06T10:12:00Z' },
  { message_id: 15, conversation_id: 2, user_question: 'When should I treat my hives for Varroa?', ai_response: 'Your last mite counts were taken on 28 August. With the thyme flow finished, a formic course now and an oxalic drip in the broodless window is the usual sequence.', tool_calls: null, user_feedback: null, created_at: '2026-09-02T18:40:00Z' },
];

/* --- blog ---------------------------------------------------------------
   The public pages and the console both read these. The SEO block is finished
   server-side in production, so it is finished here too — the audit checks the
   rendered head, not the fields it was built from. */

const SITE = 'http://localhost:4301';

const BLOG_CATEGORIES = [
  { id: 1, name: 'Inspections', slug: 'inspections', description: 'Reading a colony, and what the numbers you write down are worth later.', meta_title: 'Beehive inspections | BeehiveMind blog', meta_description: 'How to read a colony and what the readings you record are worth weeks later.', sort_order: 0, post_count: 1 },
  { id: 2, name: 'The app', slug: 'the-app', description: 'How BeehiveMind is built, and why it works the way it does.', meta_title: null, meta_description: null, sort_order: 1, post_count: 1 },
  { id: 3, name: 'Treatments', slug: 'treatments', description: 'Varroa, courses, intervals and the doses that get missed.', meta_title: null, meta_description: null, sort_order: 2, post_count: 1 },
];

const blogPost = (id, slug, title, excerpt, category, published, html, takeaways = [], faq = []) => ({
  id, title, slug, excerpt,
  content: html,
  featured_image: null,
  author: { id: 1, name: 'Anna Ioannou' },
  category,
  tags: [category.name],
  reading_minutes: 5,
  key_takeaways: takeaways,
  faq,
  published_at: published,
  updated_at: published,
  seo: {
    canonical_url: `${SITE}/blog/${slug}`,
    focus_keyword: category.name.toLowerCase(),
    meta_title: `${title} | BeehiveMind`,
    meta_description: excerpt,
    og_title: title,
    og_description: excerpt,
    og_type: 'article',
    robots: 'index, follow',
    twitter_card: 'summary_large_image',
    twitter_title: title,
    twitter_description: excerpt,
    image_url: `${SITE}/assets/images/og-blog.jpg`,
  },
});

const BLOG_POSTS = [
  blogPost(1, 'reading-closed-brood', 'What closed brood tells you three weeks early',
    'Recording capped brood separately from eggs is the single most useful thing you can do in an inspection.',
    BLOG_CATEGORIES[0], '2026-08-28T09:00:00Z',
    '<p>A frame of capped brood is a promise. The bees inside it will emerge in roughly twelve days, and they will start foraging about a week after that.</p><h2>Reading the pair together</h2><p>High open brood with low closed brood usually means the queen has only recently come into her stride.</p><ul><li>Count frames, not cells.</li><li>Record the two figures separately.</li></ul>',
    ['Capped brood forecasts the workforce three weeks out.', 'Open and closed brood are two readings, not one.'],
    [{ question: 'How often should I inspect?', answer: 'Every seven to ten days through the build-up, less once the flow is on.' }]),
  blogPost(2, 'hands-free-inspections', 'Why we built the app to be used without looking at it',
    'Every second spent tapping a phone over an open hive is a second the bees are getting warmer.',
    BLOG_CATEGORIES[1], '2026-08-12T09:00:00Z',
    '<p>An inspection is a two-handed job.</p><h2>The checklist problem</h2><p>The traditional answer is a paper checklist and a pencil in your veil.</p>'),
  blogPost(3, 'treatment-schedules', 'Recurring treatments, and the doses people forget',
    'A formic acid course is three applications a week apart. The third is the one that gets missed.',
    BLOG_CATEGORIES[2], '2026-07-30T09:00:00Z',
    '<p>Most varroa treatments are not a single event.</p><h2>Scheduling the whole course at once</h2><p>Day 0, day 7, day 14.</p>'),
];

const ADMIN_BLOG_POSTS = BLOG_POSTS.map((p, i) => ({
  id: p.id,
  title: p.title,
  slug: p.slug,
  excerpt: p.excerpt,
  content_html: p.content,
  content_json: null,
  status: i === 2 ? 'draft' : 'published',
  is_live: i !== 2,
  published_at: i === 2 ? null : p.published_at,
  reading_minutes: p.reading_minutes,
  category_id: p.category.id,
  category_name: p.category.name,
  tags: p.tags,
  author_name: 'Anna Ioannou',
  featured_image: null,
  og_image: null,
  meta_title: null,
  meta_description: null,
  focus_keyword: null,
  canonical_url: null,
  robots: 'index, follow',
  og_title: null,
  og_description: null,
  twitter_card: 'summary_large_image',
  faq: p.faq,
  key_takeaways: p.key_takeaways,
  created_at: p.published_at ?? '2026-07-01T09:00:00Z',
  updated_at: p.updated_at,
}));

const VOICE_DAYS = Array.from({ length: 30 }, (_, i) => new Date(Date.now() - (29 - i) * 864e5).toISOString().slice(0, 10));
const VOICE_QUALITY = {
  summary: { rounds: 412, users: 37, devices: 41, phrases: 6830, not_understood_rate: 0.062, ignored_noise_rate: 0.118, say_again_rate: 0.034, hive_not_in_apiary_rate: 0.009, fallback_rate: 0.041, latency_p50_ms: 870, latency_p90_ms: 1940 },
  daily: VOICE_DAYS.flatMap((date, i) => [
    { date, build: '1.0 (4)', rounds: 8 + (i % 5), not_understood_rate: 0.08 - i * 0.001, say_again_rate: 0.04, fallback_rate: 0.05, latency_p50_ms: 950 },
    ...(i > 20 ? [{ date, build: '1.1 (5)', rounds: 6, not_understood_rate: 0.04, say_again_rate: 0.02, fallback_rate: 0.02, latency_p50_ms: 820 }] : []),
  ]),
  devices: [
    { device_model: 'Redmi Note 9', devices: 6, rounds: 58, self_test_failed: 4, self_test_rtf_avg: 1.31, latency_p50_ms: 1620, not_understood_rate: 0.14, say_again_rate: 0.07, fallback_rate: 0.21 },
    { device_model: 'Pixel 9', devices: 9, rounds: 131, self_test_failed: 0, self_test_rtf_avg: 0.22, latency_p50_ms: 640, not_understood_rate: 0.03, say_again_rate: 0.02, fallback_rate: 0 },
  ],
  self_test_failures: [
    { device_model: 'Redmi Note 9', manufacturer: 'Xiaomi', soc: 'Helio G85', android: '12', ram_mb: 4096, build: '1.0 (4)', model_id: 'zipformer-70m', self_test_rtf: 1.42, reported_at: '2026-09-28T07:40:00Z' },
  ],
  fallback_reasons: { self_test_failed: 4, start_failed: 9, stopped_mid_round: 4 },
  builds: ['1.0 (4)', '1.1 (5)'],
  device_models: ['Pixel 9', 'Redmi Note 9'],
};

const ok = (data, meta) => ({ success: true, code: 200, message: 'OK', data, ...(meta ? { meta } : {}) });
const page = (items) => ok(items, { page: 1, per_page: 25, total: items.length, total_pages: 1 });

/** Returns the JSON body for an API path (without the /api/ prefix), or null. */
export function mock(method, path) {
  const [route, query = ''] = path.split('?');
  const q = new URLSearchParams(query);

  if (method === 'OPTIONS') return { status: 204, body: null };

  // The launch offer runs in the audit, so the bar, the box and Pro's offer price are drawn and checked.
  if (route === 'billing/plans') return ok({ free_for_all: false, hive_limits: { free: 1, pro: 50, pro_unlimited: null, enterprise: null }, monthly_prices: { pro: 5, pro_unlimited: 10 }, currency: 'usd', trial_days: 7, offer: { plan: 'pro', months: 3, ends_at: '2027-02-01T23:59:59+00:00' } });
  if (route === 'billing') return ok({ plan: 'pro', hive_limit: 50, hive_count: BEEHIVES.length, read_only_hives: 0, free_for_all: false, can_manage: true, checkout_open: true, monthly_prices: { pro: 5, pro_unlimited: 10 }, currency: 'usd', trial_days: 0, refundable_until: null, offer_ends_at: '2027-04-10T09:00:00+00:00', subscription: null });
  if (route === 'apiaries') return ok(APIARIES);
  if (/^apiaries\/\d+$/.test(route)) return ok(APIARIES.find(a => a.id === Number(route.split('/')[1])) ?? APIARIES[0]);
  if (route === 'beehives') return ok(BEEHIVES);
  if (/^beehives\/apiary\/\d+$/.test(route)) return ok(BEEHIVES.filter(b => b.apiary_id === Number(route.split('/')[2])));
  if (route === 'inspections') return ok(INSPECTIONS);
  // Both list a hive's current reading only, as the API does.
  if (route === 'diagnosis/attention') return ok(DIAGNOSES.filter(d => d.is_current && ['survival', 'attention'].includes(d.level)));
  if (route === 'diagnosis/beehives') return ok(DIAGNOSES.filter(d => d.is_current));
  if (route === 'diagnosis/records') return ok(DIAGNOSES);
  if (/^diagnosis\/(records|beehives)\/\d+$/.test(route)) return ok(DIAGNOSIS_FULL);
  if (/^diagnosis\/apiaries\/\d+$/.test(route)) return ok(BEEHIVES.filter(b => b.apiary_id === 1).map(b => ({
    beehive: { id: b.id, number: b.id, apiary_id: b.apiary_id },
    diagnosis: DIAGNOSES.find(d => d.beehive.id === b.id) ?? null,
  })));
  if (route === 'inspections/avg' || /^inspections\/apiary\/\d+\/avg$/.test(route)) return ok(AVG);
  if (/^inspections\/apiary\/\d+$/.test(route)) return ok(INSPECTIONS.filter(i => BEEHIVES.find(b => b.id === i.beehive_id)?.apiary_id === Number(route.split('/')[2])));
  if (/^inspections\/beehive\/\d+$/.test(route)) return ok(INSPECTIONS.filter(i => i.beehive_id === Number(route.split('/')[2])));
  if (route.startsWith('feeding')) return ok(FEEDING);
  if (route.startsWith('harvest')) return ok(HARVEST);
  if (route === 'treatment-types') return ok(TREATMENT_TYPES);
  if (route === 'treatment-sessions') return ok(TREATMENT_SESSIONS);
  if (route === 'treatment-instances') return ok(TREATMENT_SESSIONS.flatMap(s => s.instances));
  if (route === 'cost-categories') return ok(COST_CATEGORIES);
  if (route === 'costs') return ok(COSTS);
  if (route === 'costs/stats/monthly') return ok([{ type: 'income', month: 7, amount: 1240 }, { type: 'outcome', month: 6, amount: 160 }, { type: 'outcome', month: 7, amount: 385 }, { type: 'outcome', month: 8, amount: 210 }]);
  if (route === 'costs/stats/yearly') return ok([{ type: 'income', amount: 1240 }, { type: 'outcome', amount: 755 }]);
  if (route === 'costs/stats/by-category/income') return ok([{ category: 'Honey sales', amount: 1240 }]);
  if (route === 'costs/stats/by-category/outcome') return ok([{ category: 'Jars', amount: 385 }, { category: 'Feeding', amount: 210 }, { category: 'Tools', amount: 160 }]);
  if (route === 'agenda') return ok(q.get('apiary_id') ? AGENDA.filter(a => a.apiary_id === Number(q.get('apiary_id'))) : AGENDA);
  if (route === 'user/profile') return ok(PROFILE);
  if (route === 'user/onboarding/summary') return ok(ONBOARDING_SUMMARY);
  if (route === 'user/onboarding' || route === 'user/onboarding/progress') return ok(PROFILE);
  if (route === 'team') return ok(TEAM);
  if (route.startsWith('team/invite/')) return ok({ state: 'valid', owner_name: 'Daniel Hart', email: 'sam.green@example.com' });
  if (route === 'notifications') return NOTIFICATIONS;
  if (route === 'weather') return ok(WEATHER);
  if (/^ai\/messages\/\d+\/feedback$/.test(route)) return ok({ ...CONVERSATION_1.messages[1], id: Number(route.split('/')[2]), user_feedback: 'helpful' });
  if (route === 'ai/conversations') return ok(CONVERSATIONS);
  if (/^ai\/conversations\/\d+$/.test(route)) return ok(CONVERSATION_1);
  if (route === 'ai/status') return ok({ enabled: true });
  if (route === 'ai/quota') return ok(AI_QUOTA);
  if (route === 'ai/chat') return { status: 202, body: ok({ conversation_id: 1, message: { ...CONVERSATION_1.messages[0], id: 9 }, reply: { ...AI_REPLY, id: 10, status: 'pending', content: '' }, quota: AI_QUOTA }) };
  if (/^ai\/messages\/\d+$/.test(route)) return ok(AI_REPLY);
  if (route === 'blog/posts') return page(
    q.get('category') ? BLOG_POSTS.filter(p => p.category.slug === q.get('category')) : BLOG_POSTS,
  );
  if (route === 'blog/categories') return ok(BLOG_CATEGORIES);
  if (route.startsWith('blog/posts/')) {
    const found = BLOG_POSTS.find(p => p.slug === route.split('/')[2]);
    return found ? ok(found) : { status: 404, body: { success: false, message: 'Not found' } };
  }

  if (route === 'admin/blog/posts/slug-available') return ok({ available: true });
  if (route === 'admin/blog/posts') return page(ADMIN_BLOG_POSTS);
  if (/^admin\/blog\/posts\/\d+$/.test(route)) {
    return ok(ADMIN_BLOG_POSTS.find(p => p.id === Number(route.split('/')[3])) ?? ADMIN_BLOG_POSTS[0]);
  }
  if (route === 'admin/blog/categories') return ok(BLOG_CATEGORIES);

  if (route === 'admin/statistics') return ok(STATISTICS);
  if (route === 'admin/stats') return ok(ADMIN_STATS);
  if (route === 'admin/users') return { ...page(ADMIN_USER_ROWS), hidden_tests: 7, summary: ADMIN_USERS_SUMMARY };
  if (/^admin\/users\/\d+$/.test(route)) {
    return ok(adminUserPage(Number(route.split('/')[2])));
  }
  if (/^admin\/users\/\d+\/activity$/.test(route)) return ok(ADMIN_USER_EVENTS);
  if (route === 'admin/employees') return ok(ADMIN_EMPLOYEES);
  if (route === 'admin/coupons') return ok(ADMIN_COUPONS);
  if (route === 'admin/raw/counts') return ok(RAW_COUNTS);
  if (route === 'admin/raw/users') return ok(RAW_USERS, { page: 1, per_page: 25, total: 1284, total_pages: 52 });
  if (route.startsWith('admin/raw/')) return page([]);
  if (route === 'admin/voice-quality') return ok(VOICE_QUALITY);
  if (route === 'admin/ai-responses/pending') return page(PENDING_AI);
  if (route === 'admin/ai-responses') return page(JUDGED_AI);
  if (/^admin\/ai-responses\/\d+\/judgment$/.test(route)) return ok({ status: 'done', judgment: JUDGED_AI[0] });
  if (/^admin\/ai-responses\/\d+$/.test(route)) return ok({ judgment: JUDGED_AI[0], conversation: { id: 2, title: 'When to treat for varroa', messages: CONVERSATION_1.messages } });
  return ok([]);
}
