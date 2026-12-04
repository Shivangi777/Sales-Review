'use client';
import { useMemo, useState } from 'react';
import clsx from 'clsx';
import { ArrowUpDown, ChevronLeft, ChevronRight, ExternalLink, X, Check, Minus, Lightbulb, Flag, Users, UserRound } from 'lucide-react';
import { Meeting, STATUS, STATUS_ORDER, CRITERIA, CRITERIA_DETAIL, CHECKLIST, fmtShort, fmtLong, parseDate } from '@/lib/data';
import { Card, CardHead, StatusChip, ScorePill, ScoreRing, Bar, Empty } from './ui';
import { SCRIPTS } from '@/lib/scripts';
import { FileText, Quote } from 'lucide-react';

/* ---------------- Meetings table ---------------- */
type SortKey = 'date' | 'client' | 'status' | 'lead' | 'score';
export function MeetingsView({ rows, onOpen }: { rows: Meeting[]; onOpen: (m: Meeting) => void }) {
  const [k, setK] = useState<SortKey>('date');
  const [dir, setDir] = useState(1);
  const sorted = useMemo(
    () => rows.slice().sort((a, b) => {
      const p = a[k] as string | number | null, q = b[k] as string | number | null;
      if (p == null) return 1; if (q == null) return -1;
      return (p > q ? 1 : p < q ? -1 : 0) * dir;
    }),
    [rows, k, dir],
  );
  const th = (key: SortKey, label: string, cls = '') => (
    <th className={clsx('px-4 py-3 text-left', cls)}>
      <button onClick={() => { setDir(k === key ? -dir : 1); setK(key); }} className="inline-flex items-center gap-1 text-xs font-semibold text-[#5C7380] hover:text-ink">
        {label}<ArrowUpDown size={12} className={k === key ? 'text-ocean' : 'opacity-40'} />
      </button>
    </th>
  );
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[32px] font-bold">Meetings</h1>
          <p className="text-[15px] text-[#5C7380]">Every recording in the November folder. Click a row for the full review.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {STATUS_ORDER.map((s) => <span key={s} className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold shadow-card"><span className="num">{rows.filter((r) => r.status === s).length}</span> {STATUS[s].label}</span>)}
        </div>
      </div>

      {/* desktop table */}
      <Card className="hidden overflow-hidden md:block">
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full min-w-[860px] text-[14px]">
            <thead className="bg-mist">
              <tr>{th('date', 'Date')}{th('client', 'Meeting')}{th('status', 'Status')}{th('lead', 'Lead rep')}<th className="px-4 py-3 text-left text-xs font-semibold text-[#5C7380]">Client attendees</th>{th('score', 'Script score', 'text-right')}<th className="px-4 py-3 text-left text-xs font-semibold text-[#5C7380]">Outcome</th></tr>
            </thead>
            <tbody>
              {sorted.map((m) => (
                <tr key={m.id} onClick={() => onOpen(m)} className="cursor-pointer border-t border-line transition hover:bg-[#F2F8F9]">
                  <td className="num whitespace-nowrap px-4 py-3.5 text-[#2B3F4A]">{fmtShort(m.date)}</td>
                  <td className="px-4 py-3.5"><div className="font-semibold text-ink">{m.client}</div><div className="text-xs text-[#7D919C]">{m.type}</div></td>
                  <td className="px-4 py-3.5"><StatusChip s={m.status} /></td>
                  <td className="px-4 py-3.5">{m.lead || <span className="text-[#9FB3BF]">—</span>}</td>
                  <td className="px-4 py-3.5 text-[#2B3F4A]">{m.clientAttendees || '—'}</td>
                  <td className="px-4 py-3.5 text-right"><ScorePill v={m.score} /></td>
                  <td className="max-w-[280px] px-4 py-3.5 text-[13px] text-[#2B3F4A]">{m.outcome}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!sorted.length && <Empty text="No meetings match these filters" />}
        </div>
      </Card>

      {/* mobile cards */}
      <div className="grid gap-3 md:hidden">
        {sorted.map((m) => (
          <button key={m.id} onClick={() => onOpen(m)} className="rounded-2xl border border-line bg-white p-4 text-left shadow-card">
            <div className="flex items-start justify-between gap-3">
              <div><div className="font-semibold">{m.client}</div><div className="text-xs text-[#7D919C]">{fmtShort(m.date)} · {m.type}</div></div>
              <ScorePill v={m.score} />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2"><StatusChip s={m.status} />{m.lead && <span className="text-xs text-[#5C7380]">Lead: {m.lead}</span>}</div>
            <p className="mt-2 text-[13px] text-[#2B3F4A]">{m.outcome}</p>
          </button>
        ))}
        {!sorted.length && <Empty text="No meetings match these filters" />}
      </div>
    </div>
  );
}

/* ---------------- Calendar ---------------- */
export function CalendarView({ rows, months, initialMonth, onPickDay, onOpen }: { rows: Meeting[]; months: string[]; initialMonth: string; onPickDay: (d: string) => void; onOpen: (m: Meeting) => void }) {
  const [cur, setCur] = useState(() => parseDate((initialMonth || months[months.length - 1]) + '-01'));
  const y = cur.getFullYear(), mo = cur.getMonth();
  const first = (new Date(y, mo, 1).getDay() + 6) % 7, n = new Date(y, mo + 1, 0).getDate();
  const cells: (string | null)[] = [...Array(first).fill(null), ...Array.from({ length: n }, (_, i) => `${y}-${String(mo + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`)];
  while (cells.length % 7) cells.push(null);
  const monthRows = rows.filter((r) => r.date.startsWith(`${y}-${String(mo + 1).padStart(2, '0')}`));
  const busiest = Math.max(1, ...cells.map((c) => (c ? rows.filter((r) => r.date === c).length : 0)));
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[32px] font-bold">{cur.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h1>
          <p className="text-[15px] text-[#5C7380]">{monthRows.length} meetings this month · {monthRows.filter((r) => r.status === 'A').length} with a client. Click a day to list it, or a meeting to open it.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setCur(new Date(y, mo - 1, 1))} className="flex h-11 items-center gap-1 rounded-xl border border-line bg-white px-3 font-semibold text-ocean shadow-card"><ChevronLeft size={18} />Prev</button>
          <button onClick={() => setCur(new Date(y, mo + 1, 1))} className="flex h-11 items-center gap-1 rounded-xl border border-line bg-white px-3 font-semibold text-ocean shadow-card">Next<ChevronRight size={18} /></button>
        </div>
      </div>
      <Card className="overflow-hidden p-3 sm:p-4">
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <div key={d} className="px-1 pb-1 text-xs font-semibold text-[#5C7380]">{d}</div>)}
          {cells.map((c, i) => {
            if (!c) return <div key={i} className="min-h-[70px] rounded-xl bg-mist/60 sm:min-h-[118px]" />;
            const ev = rows.filter((r) => r.date === c);
            const heat = ev.length / busiest;
            return (
              <div key={c} role="button" tabIndex={0} onClick={() => ev.length && onPickDay(c)} onKeyDown={(e) => e.key === 'Enter' && ev.length && onPickDay(c)}
                className={clsx('group flex min-h-[70px] flex-col gap-1 rounded-xl border p-1.5 text-left transition sm:min-h-[118px] sm:p-2', ev.length ? 'cursor-pointer border-line hover:border-ocean' : 'border-transparent bg-mist/40')}
                style={ev.length ? { background: `rgba(130,200,181,${0.08 + heat * 0.22})` } : undefined}>
                <div className="flex items-center justify-between"><span className="num text-[13px] font-bold">{parseDate(c).getDate()}</span>{ev.length > 0 && <span className="num rounded-full bg-brand px-1.5 text-[10px] font-bold text-white">{ev.length}</span>}</div>
                <div className="hidden flex-col gap-1 sm:flex">
                  {ev.slice(0, 3).map((r) => (
                    <button key={r.id} onClick={(e) => { e.stopPropagation(); onOpen(r); }} className="truncate rounded-md px-1.5 py-0.5 text-left text-[11px] font-medium" style={{ background: STATUS[r.status].soft, color: STATUS[r.status].text }} title={r.client}>
                      {r.client.split(' (')[0]}
                    </button>
                  ))}
                  {ev.length > 3 && <span className="px-1 text-[11px] text-[#5C7380]">+{ev.length - 3} more</span>}
                </div>
                <div className="flex flex-wrap gap-0.5 sm:hidden">{ev.map((r) => <span key={r.id} className="h-1.5 w-1.5 rounded-full" style={{ background: STATUS[r.status].color }} />)}</div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

/* ---------------- Scripts & scoring ---------------- */
export function ScriptsView() {
  const [tab, setTab] = useState(SCRIPTS[0].id);
  const doc = SCRIPTS.find((d) => d.id === tab)!;
  const goto = (id: string) => { setTab(id); document.getElementById('ref')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-3xl bg-abyss p-6 text-white sm:p-8">
        <div className="grid-glow pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative max-w-3xl">
          <div className="text-[13px] font-semibold text-mint">Methodology</div>
          <h1 className="mt-2 font-display text-[32px] font-bold leading-tight">How each call is scored</h1>
          <p className="mt-3 text-white/75">Every client call is marked 1–5 on six sections taken from the four scripts: Triage Notes, New Appointments, Objection Handling Framework and Post-Triage. The script score is the total divided by 3, out of 10. No-shows are checked against the appointment confirmation steps instead and aren’t scored.</p>
        </div>
      </section>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {CRITERIA_DETAIL.map((c, i) => (
          <Card key={c.source} className="p-5">
            <div className="flex items-center gap-3">
              <div className="num grid h-10 w-10 place-items-center rounded-xl bg-brand font-display font-bold text-mint">{i + 1}</div>
              <div><h3 className="text-[17px] font-semibold">{CRITERIA[i]}</h3><div className="text-xs text-ocean">{c.source}</div></div>
            </div>
            <p className="mt-3 text-[14px] text-[#2B3F4A]">{c.what}</p>
            <ul className="mt-3 space-y-1.5">{c.looks.map((l) => <li key={l} className="flex gap-2 text-[13px] text-[#2B3F4A]"><Check size={16} className="mt-0.5 shrink-0 text-[#2E9E83]" />{l}</li>)}</ul>
            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-line pt-3">
              {SCRIPTS.filter((d) => d.crit.includes(i)).map((d) => (
                <button key={d.id} onClick={() => goto(d.id)} className="inline-flex items-center gap-1 rounded-full bg-mist px-2.5 py-1 text-[11px] font-semibold text-ocean hover:bg-[#E3F0F3]"><FileText size={12} />{d.title}</button>
              ))}
            </div>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHead title="The 11-step checklist" sub="Ticked or crossed inside every call review" />
          <ol className="grid gap-2 p-5 sm:grid-cols-2">
            {CHECKLIST.map((c, i) => <li key={c} className="flex items-center gap-2.5 rounded-xl bg-mist px-3 py-2.5 text-[13px]"><span className="num grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ocean text-[11px] font-bold text-white">{i + 1}</span>{c}</li>)}
          </ol>
        </Card>
        <Card>
          <CardHead title="Score bands & no-shows" />
          <div className="space-y-3 p-5 text-[14px]">
            {[['#2E9E83', '6.0 and above', 'Script mostly followed'], ['#F2A65A', '4.5 – 5.9', 'Partly followed; clear coaching points'], ['#E4572E', 'Below 4.5', 'Off-script; needs a call review']].map(([c, r, d]) => (
              <div key={r} className="flex items-center gap-3"><span className="h-3 w-10 rounded-full" style={{ background: c }} /><b className="w-28">{r}</b><span className="text-[#5C7380]">{d}</span></div>
            ))}
            <div className="mt-4 rounded-xl bg-mist p-4 text-[13px] text-[#2B3F4A]"><b className="text-ink">No-shows (New Appointments script):</b> call twice, leave the voicemail, send the SMS / WhatsApp asking for “CONFIRM”, then a 24-hour “reply YES or we give the slot away” reminder. Each no-show logs the follow-up the transcript shows.</div>
          </div>
        </Card>
      </div>
      <section id="ref" className="scroll-mt-28 space-y-4">
        <div>
          <h2 className="font-display text-[26px] font-bold">Reference scripts</h2>
          <p className="text-[15px] text-[#5C7380]">The four documents every call is scored against. Pick one to read it.</p>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {SCRIPTS.map((d) => (
            <button key={d.id} onClick={() => setTab(d.id)}
              className={clsx('flex h-11 shrink-0 items-center gap-2 rounded-xl border px-4 text-[14px] font-semibold transition', tab === d.id ? 'border-brand bg-brand text-white' : 'border-line bg-white text-ink hover:border-ocean')}>
              <FileText size={16} className={tab === d.id ? 'text-mint' : 'text-ocean'} />{d.title}
            </button>
          ))}
        </div>
        <Card className="overflow-hidden">
          <div className="grid gap-4 bg-gradient-to-r from-abyss to-brand p-6 text-white md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <div className="text-xs font-semibold text-mint">Source document</div>
              <h3 className="mt-1 font-display text-[22px] font-bold">{doc.title}</h3>
              <p className="mt-1 text-sm text-white/75">{doc.when}</p>
            </div>
            <div className="space-y-2 md:text-right">
              <div className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 text-xs"><FileText size={14} />{doc.file}</div>
              <div className="flex flex-wrap gap-1.5 md:justify-end">{doc.crit.map((c) => <span key={c} className="rounded-full bg-mint/90 px-2.5 py-1 text-[11px] font-semibold text-abyss">Scores: {CRITERIA[c]}</span>)}</div>
            </div>
          </div>
          <div className="grid gap-4 p-5 lg:grid-cols-2">
            {doc.blocks.map((b) => (
              <div key={b.heading} className="rounded-2xl border border-line p-4">
                <h4 className="font-display text-[16px] font-semibold text-ink">{b.heading}</h4>
                {b.note && <p className="mt-1 rounded-lg bg-[#FDF0E2] px-2.5 py-1.5 text-[12px] font-medium text-[#8A4E12]">{b.note}</p>}
                <ul className="mt-3 space-y-2">
                  {b.lines.map((l) => <li key={l} className="flex gap-2.5 text-[14px] leading-relaxed text-[#2B3F4A]"><Quote size={14} className="mt-1 shrink-0 text-mint" />{l}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
}

/* ---------------- Drawer ---------------- */
export function MeetingDrawer({ m, onClose }: { m: Meeting | null; onClose: () => void }) {
  if (!m) return null;
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="dtitle">
      <div className="absolute inset-0 bg-abyss/60 backdrop-blur-[2px]" onClick={onClose} />
      <div className="slidein absolute inset-y-0 right-0 flex w-full max-w-[720px] flex-col overflow-y-auto bg-mist shadow-2xl scrollbar-thin">
        <div className="relative bg-gradient-to-br from-brand to-ocean p-6 text-white">
          <button onClick={onClose} autoFocus className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-xl bg-white/10 hover:bg-white/20" aria-label="Close"><X size={20} /></button>
          <span className="inline-flex rounded-full bg-white/95"><StatusChip s={m.status} size="md" /></span>
          <h2 id="dtitle" className="mt-3 pr-12 font-display text-[26px] font-bold leading-tight">{m.client}</h2>
          <div className="mt-1 text-sm text-white/75">{fmtLong(m.date)} · {m.type}</div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-2 rounded-xl bg-white/10 p-3 text-sm"><Users size={16} className="mt-0.5 text-mint" /><div><div className="text-xs text-white/60">Company</div>{m.team || 'Unknown'}</div></div>
            <div className="flex items-start gap-2 rounded-xl bg-white/10 p-3 text-sm"><UserRound size={16} className="mt-0.5 text-mint" /><div><div className="text-xs text-white/60">Client</div>{m.clientAttendees || 'Unknown'}</div></div>
          </div>
        </div>

        <div className="space-y-4 p-5">
          {m.scores && (
            <Card className="grid gap-5 p-5 sm:grid-cols-[auto_1fr] sm:items-center">
              <div className="mx-auto"><ScoreRing v={m.score} size={132} /></div>
              <div>{CRITERIA.map((c, i) => <Bar key={c} label={c} value={m.scores![i]} max={5} display={`${m.scores![i]}/5`} color={m.scores![i] >= 4 ? '#2E9E83' : m.scores![i] >= 3 ? '#F2A65A' : '#E4572E'} />)}</div>
            </Card>
          )}
          <Section title="Summary"><p>{m.summary}</p></Section>
          {m.need && <Section title="What the client needs"><p>{m.need}</p></Section>}
          <Section title="Outcome & next steps"><p className="font-medium">{m.outcome}</p></Section>
          {m.checklist && (
            <Section title="Script checklist">
              <div className="grid gap-2 sm:grid-cols-2">
                {CHECKLIST.map((c, i) => {
                  const ok = m.checklist![i] === '1';
                  return (
                    <div key={c} className={clsx('flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px]', ok ? 'bg-[#E3F4EE] text-[#17604F]' : 'bg-[#FCEDE8] text-[#9A2E12]')}>
                      <span className={clsx('grid h-5 w-5 shrink-0 place-items-center rounded-full text-white', ok ? 'bg-[#2E9E83]' : 'bg-coral')}>{ok ? <Check size={12} strokeWidth={3} /> : <Minus size={12} strokeWidth={3} />}</span>{c}
                    </div>
                  );
                })}
              </div>
            </Section>
          )}
          {m.followUp && <Section title="No-show follow-up shown in the transcript"><p className="font-medium">{m.followUp}</p></Section>}
          {m.coaching && (
            <div className="flex gap-3 rounded-2xl border border-[#BFE3DA] bg-[#ECF7F3] p-4 text-[14px] text-[#17473D]"><Lightbulb size={18} className="mt-0.5 shrink-0 text-[#2E9E83]" /><div><div className="mb-1 text-xs font-semibold uppercase tracking-wide text-[#2E9E83]">Coaching against the scripts</div>{m.coaching}</div></div>
          )}
          {m.flags && (
            <div className="flex gap-3 rounded-2xl border border-[#F5CDBF] bg-[#FDF1EC] p-4 text-[14px] text-[#7A2A12]"><Flag size={18} className="mt-0.5 shrink-0 text-coral" /><div><div className="mb-1 text-xs font-semibold uppercase tracking-wide text-coral">Flags</div>{m.flags}</div></div>
          )}
          <a href={m.url} target="_blank" rel="noopener noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-xl bg-ocean font-semibold text-white hover:bg-brand">Open transcript in Google Drive <ExternalLink size={16} /></a>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="p-5 text-[14px] leading-relaxed text-[#2B3F4A]">
      <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-ocean">{title}</div>
      {children}
    </Card>
  );
}
