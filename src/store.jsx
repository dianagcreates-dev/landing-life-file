import { createContext, useContext, useEffect, useReducer } from 'react';
import { seedState, REQUIRED, LEVELS } from './data.js';

const KEY = 'sidekick-demo-v3'; // v3: demo people have photos
const Ctx = createContext(null);
const uid = () => Math.random().toString(36).slice(2, 9);

function log(state, text) {
  return [{ id: uid(), at: Date.now(), text }, ...state.activity].slice(0, 60);
}

function reducer(state, a) {
  switch (a.type) {
    case 'reset':
      return seedState();
    case 'profile':
      return { ...state, profile: { ...state.profile, ...a.values } };
    case 'saveRecord': {
      const exists = state.records.some((r) => r.id === a.record.id);
      const record = exists ? a.record : { ...a.record, id: uid() };
      return {
        ...state,
        records: exists ? state.records.map((r) => (r.id === record.id ? record : r)) : [...state.records, record],
        activity: exists ? state.activity : log(state, `You added "${record.title}" to your Sidekick${record.source === 'ai' ? ' from a document' : ''}.`),
      };
    }
    case 'deleteRecord':
      return { ...state, records: state.records.filter((r) => r.id !== a.id) };
    case 'markReviewed':
      return {
        ...state,
        records: state.records.map((r) =>
          r.id === a.id ? { ...r, reviewDate: new Date(Date.now() + 180 * 86400000).toISOString().slice(0, 10) } : r),
      };
    case 'invite': {
      const c = { id: uid(), status: 'invited', invitedAt: Date.now(), lastViewed: null, perms: { ...LEVELS[a.contact.level].perms }, canDownload: false, expires: '', ...a.contact };
      return {
        ...state,
        contacts: [...state.contacts, c],
        plan: { ...state.plan, callOrder: [...state.plan.callOrder, c.id] },
        activity: log(state, `You invited ${c.name} as ${LEVELS[c.level].name}.`),
      };
    }
    case 'accept': {
      const c = state.contacts.find((x) => x.id === a.id);
      return {
        ...state,
        contacts: state.contacts.map((x) => (x.id === a.id ? { ...x, status: 'active' } : x)),
        activity: log(state, `${c.name} accepted and verified their identity (demo).`),
      };
    }
    case 'revoke': {
      const c = state.contacts.find((x) => x.id === a.id);
      return {
        ...state,
        contacts: state.contacts.filter((x) => x.id !== a.id),
        plan: { ...state.plan, callOrder: state.plan.callOrder.filter((id) => id !== a.id) },
        activity: log(state, `You removed ${c.name}. They can no longer see anything.`),
      };
    }
    case 'setAccess': {
      const c = state.contacts.find((x) => x.id === a.id);
      return {
        ...state,
        contacts: state.contacts.map((x) => (x.id === a.id ? { ...x, ...a.values } : x)),
        activity: log(state, `You updated what ${c.name} can see.`),
      };
    }
    case 'viewed': {
      const c = state.contacts.find((x) => x.id === a.id);
      if (!c) return state;
      return {
        ...state,
        contacts: state.contacts.map((x) => (x.id === a.id ? { ...x, lastViewed: Date.now() } : x)),
        activity: log(state, a.emergency
          ? `${c.name} opened your Sidekick during a verified emergency (demo).`
          : `${c.name} viewed what you shared with them.`),
      };
    }
    case 'plan':
      return { ...state, plan: { ...state.plan, ...a.values } };
    case 'missedCheckIn': {
      const c = state.contacts.find((x) => x.id === state.plan.checkIn.notify);
      return {
        ...state,
        activity: log(state, `Missed check-in (demo): ${c ? c.name : 'your contact'} was asked to reach out. No records were shared.`),
      };
    }
    case 'settings':
      return { ...state, settings: { ...state.settings, ...a.values } };
    case 'addLetter': {
      const id = uid();
      const todos = (a.todos || []).map((t) => ({ id: uid(), letterId: id, done: false, ...t }));
      return {
        ...state,
        letters: [{ id, receivedAt: Date.now(), ...a.letter }, ...state.letters],
        todos: [...todos, ...state.todos],
        activity: log(state, `You added a letter from ${a.letter.sender} to your mailbox${todos.length ? ` (${todos.length} to-do${todos.length > 1 ? 's' : ''})` : ''}.`),
      };
    }
    case 'deleteLetter':
      return { ...state, letters: state.letters.filter((l) => l.id !== a.id), todos: state.todos.filter((t) => t.letterId !== a.id) };
    case 'toggleTodo':
      return { ...state, todos: state.todos.map((t) => (t.id === a.id ? { ...t, done: !t.done } : t)) };
    case 'contactPhoto':
      return { ...state, contacts: state.contacts.map((x) => (x.id === a.id ? { ...x, photo: a.photo } : x)) };
    case 'step':
      return { ...state, step: a.step };
    default:
      return state;
  }
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const seed = seedState();
      const saved = JSON.parse(raw);
      return { ...seed, ...saved, letters: saved.letters || seed.letters, todos: saved.todos || seed.todos, step: saved.step || 'welcome' };
    }
  } catch { /* ignore */ }
  return seedState();
}

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(state)); }, [state]);
  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);

// ---------- derived helpers ----------

export function daysUntil(date) {
  if (!date) return Infinity;
  const d = new Date(date + 'T12:00:00');
  return Math.round((d - Date.now()) / 86400000);
}

export function recordStatus(r) {
  const missing = REQUIRED.filter((f) => !String(r[f] || '').trim());
  if (missing.length) return { key: 'missing', label: 'Missing info', missing };
  const d = daysUntil(r.reviewDate);
  if (d < 0) return { key: 'overdue', label: 'Review overdue', missing };
  if (d <= 30) return { key: 'review', label: `Review in ${d} day${d === 1 ? '' : 's'}`, missing };
  return { key: 'ok', label: 'Up to date', missing };
}

const FIELD_NAMES = { provider: 'provider', phone: 'phone number', docLocation: 'where the document is kept' };
export const fieldName = (f) => FIELD_NAMES[f] || f;

// The essentials that make Sidekick useful in a crisis.
export function essentials(state) {
  const has = (kind, check = () => true) => state.records.some((r) => r.kind === kind && check(r));
  const active = state.contacts.filter((c) => c.status === 'active');
  return [
    { id: 'health', label: 'Health insurance with an assistance number', done: has('health-insurance', (r) => r.phone), section: 'health', step: 'cat:health' },
    { id: 'liability', label: 'Liability insurance (Haftpflicht)', done: has('liability-insurance'), section: 'health', step: 'cat:health', go: 'reader', hint: 'Most students in Germany have one. Add yours from the confirmation letter.' },
    { id: 'bank', label: 'Bank details (never passwords or PINs)', done: has('bank'), section: 'money', step: 'cat:money' },
    { id: 'home', label: 'Rental agreement and landlord contact', done: has('rental', (r) => r.phone), section: 'home', step: 'cat:home' },
    { id: 'study', label: 'University enrolment and advisor', done: has('enrolment'), section: 'study', step: 'cat:study' },
    { id: 'work', label: 'Employer contact and where the contract is', done: has('job', (r) => r.phone && r.docLocation), section: 'work', step: 'cat:work', hint: 'Add the phone number and where the contract is kept.' },
    { id: 'contact', label: 'At least one active emergency contact', done: active.length > 0, step: 'circle' },
    { id: 'local', label: 'A local contact in your city who has accepted', done: active.some((c) => c.local), step: 'circle',
      hint: state.contacts.some((c) => c.local && c.status === 'invited') ? 'Your local contact has not accepted the invitation yet.' : 'Someone nearby who can be there in person.' },
  ];
}

// Readiness: the essentials plus the to-dos from your letters, so ticking off a to-do moves it too.
export function completion(state) {
  const e = essentials(state);
  const done = e.filter((x) => x.done).length + state.todos.filter((t) => t.done).length;
  return Math.round((done / (e.length + state.todos.length)) * 100);
}

// What a contact can see in a given situation.
export function canSee(contact, sectionId, emergency) {
  const p = contact.perms[sectionId] || 'never';
  return p === 'now' || (p === 'emergency' && emergency);
}

export function timeAgo(t) {
  if (!t) return 'never';
  const s = Math.round((Date.now() - t) / 1000);
  if (s < 60) return 'just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return `${d} day${d === 1 ? '' : 's'} ago`;
}

export function fmtDate(date) {
  if (!date) return '';
  return new Date(date + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Steps for the emergency plan, built from the records.
export function planSteps(state) {
  const find = (kind) => state.records.find((r) => r.kind === kind);
  const contacts = state.plan.callOrder.map((id) => state.contacts.find((c) => c.id === id)).filter(Boolean);
  const steps = [];
  contacts.forEach((c, i) => steps.push({
    id: 'call-' + c.id, section: 'plan',
    title: i === 0 ? `Call ${c.name} first` : `Then call ${c.name}`,
    detail: `${c.relationship} · ${c.phone}${c.local ? ' · can be there in person' : ` · in ${c.location}`}`,
    ok: true,
  }));
  const h = find('health-insurance');
  steps.push(h
    ? { id: 'health', section: 'health', title: `Call the insurer's assistance line: ${h.provider}`, detail: `${h.phone || 'phone missing'} · ${h.reference}`, ok: !!h.phone }
    : { id: 'health', section: 'health', title: 'Health insurance', detail: 'No health insurance in your Sidekick yet.', ok: false });
  const u = find('enrolment');
  if (u) steps.push({ id: 'study', section: 'study', title: 'Tell the university', detail: `${u.contactPerson || u.provider} · ${u.phone}`, ok: !!u.phone });
  const j = find('job');
  if (j) steps.push({ id: 'work', section: 'work', title: `Let ${j.provider} know`, detail: j.phone ? `${j.contactPerson} · ${j.phone}` : `${j.contactPerson || ''} · phone number missing`, ok: !!j.phone });
  const r = find('rental');
  if (r) steps.push({ id: 'home', section: 'home', title: 'If it will be a long stay, inform the landlord', detail: `${r.contactPerson || r.provider} · ${r.phone}`, ok: !!r.phone });
  steps.push({ id: 'docs', section: 'plan', title: 'Where the paper documents are', detail: 'Blue folder in the desk drawer; passport in the locked drawer.', ok: true });
  return steps;
}
