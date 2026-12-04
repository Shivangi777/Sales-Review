import raw from './meetings.json';

export type StatusCode = 'A' | 'N' | 'I' | 'F';
export type Meeting = {
  id: number;
  date: string;
  type: string;
  client: string;
  status: StatusCode;
  lead: string;
  team: string;
  clientAttendees: string;
  summary: string;
  need: string;
  outcome: string;
  flags: string;
  fileId: string;
  scores: number[] | null;
  checklist: string | null;
  coaching: string;
  followUp: string;
  score: number | null;
  url: string;
};

export const STATUS: Record<StatusCode, { label: string; color: string; soft: string; text: string }> = {
  A: { label: 'Client attended', color: '#2E9E83', soft: '#E3F4EE', text: '#17604F' },
  N: { label: 'No-show', color: '#F2A65A', soft: '#FDF0E2', text: '#8A4E12' },
  I: { label: 'Internal only', color: '#9FB3BF', soft: '#EDF2F5', text: '#46606E' },
  F: { label: 'Recording failed', color: '#E4572E', soft: '#FCE7E1', text: '#9A2E12' },
};
export const STATUS_ORDER: StatusCode[] = ['A', 'N', 'I', 'F'];

export const CRITERIA = [
  'Call framing',
  'Triage discovery',
  'Summary & confirm',
  'Objection handling',
  'Booking & confirmation',
  'Price discipline',
];

export const CRITERIA_DETAIL: { source: string; what: string; looks: string[] }[] = [
  { source: 'Triage notes · opener', what: 'Sets the 20-minute frame, says the goal is to check fit (not to pitch), and explains a custom plan follows on the next call.', looks: ['Purpose and time stated', 'Fit-check, not a pitch', 'Next call explained up front'] },
  { source: 'Triage notes · questions', what: 'Who they serve, revenue now and target in 3–6 months, CPA and LTV, current acquisition, why it isn’t working, other providers, past attempts.', looks: ['Revenue now / target', 'CPA & LTV', 'Current methods and why they fail', 'Other providers and past attempts'] },
  { source: 'Triage notes · summary', what: 'Goes back through their answers to confirm and asks whether anything was missed.', looks: ['Plays the goal back', 'Confirms the numbers', '“Did I miss anything?”'] },
  { source: 'Objection handling framework', what: 'Stall, partner, money, fear (of you, me, the past, the future) and logistics — each with its own question.', looks: ['Names the objection type', 'Uses the matching question', 'Offers a plan or a halfway option'] },
  { source: 'Triage close · Post-triage', what: 'Books the demo on the call, confirms it came through, moves to WhatsApp/iMessage and sends the two-message content follow-up the same day.', looks: ['Demo booked live', 'Invite confirmed', 'WhatsApp / iMessage group', 'Content sent same day'] },
  { source: 'New appointments · Post-triage', what: 'Answers questions about the offer but never gives the price before the demo.', looks: ['Price held for the demo', 'Price questions redirected to the plan call'] },
];

export const CHECKLIST = [
  'Set the triage frame',
  'Asked revenue now / target',
  'Asked CPA & LTV',
  'Asked current acquisition',
  'Asked why it isn’t working',
  'Asked about other providers',
  'Asked about past attempts',
  'Summarised back & confirmed',
  'Booked next call live',
  'Moved to WhatsApp / iMessage',
  'Held price until the demo',
];

export const REPS = ['Sabika', 'Supragya', 'Ajit', 'Prajjwal'];

export const MEETINGS: Meeting[] = (raw as Omit<Meeting, 'id' | 'score' | 'url'>[]).map((m, id) => ({
  ...m,
  status: m.status as StatusCode,
  id,
  score: m.scores ? Math.round((m.scores.reduce((a, b) => a + b, 0) / 3) * 10) / 10 : null,
  url: `https://drive.google.com/file/d/${m.fileId}/view`,
}));

export const parseDate = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const fmtShort = (s: string) => parseDate(s).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
export const fmtLong = (s: string) =>
  parseDate(s).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export const monthLabel = (ym: string) => parseDate(ym + '-01').toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
export const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
export const f1 = (v: number | null | undefined) => (v == null ? '—' : v.toFixed(1));
export const scoreColor = (v: number | null) => (v == null ? '#9FB3BF' : v >= 6 ? '#2E9E83' : v >= 4.5 ? '#F2A65A' : '#E4572E');

export type Filters = { month: string; from: string; to: string; status: string; rep: string; q: string };
export const EMPTY_FILTERS: Filters = { month: '', from: '', to: '', status: '', rep: '', q: '' };

export function applyFilters(list: Meeting[], f: Filters) {
  const q = f.q.trim().toLowerCase();
  return list.filter(
    (m) =>
      (!f.month || m.date.startsWith(f.month)) &&
      (!f.from || m.date >= f.from) &&
      (!f.to || m.date <= f.to) &&
      (!f.status || m.status === f.status) &&
      (!f.rep || m.team.includes(f.rep)) &&
      (!q || [m.client, m.summary, m.need, m.flags, m.outcome, m.clientAttendees, m.team].join(' ').toLowerCase().includes(q)),
  );
}

// Login: admin@gteams.ai. Only a SHA-256 hash of "email:password" ships in the page.
export const AUTH_HASH = '646876c56b6230eec0e7cbb3042e512c88a02d1f2d57618f595a380ccc66b01a';
export async function checkLogin(email: string, password: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(email.trim().toLowerCase() + ':' + password));
  const hex = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  return hex === AUTH_HASH;
}
