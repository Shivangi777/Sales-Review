'use client';
import { useMemo } from 'react';
import {
  ResponsiveContainer, BarChart, Bar as RBar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, AreaChart, Area,
} from 'recharts';
import { TrendingUp, Users, PhoneOff, AlertTriangle, CalendarCheck, BadgeDollarSign, ChevronRight } from 'lucide-react';
import { Meeting, STATUS, STATUS_ORDER, CRITERIA, CHECKLIST, REPS, avg, f1, fmtShort, scoreColor, parseDate } from '@/lib/data';
import { Card, CardHead, Bar, ScoreRing, Empty } from './ui';

const tip = { contentStyle: { borderRadius: 12, border: '1px solid #E2EAEE', boxShadow: '0 8px 24px -12px rgba(3,32,46,.3)', fontSize: 13 }, cursor: { fill: 'rgba(14,118,146,.06)' } };

export default function Dashboard({ rows, onOpen }: { rows: Meeting[]; onOpen: (m: Meeting) => void }) {
  const d = useMemo(() => {
    const A = rows.filter((r) => r.status === 'A');
    const ns = rows.filter((r) => r.status === 'N').length;
    const failed = rows.filter((r) => r.status === 'F').length;
    const sa = avg(A.map((r) => r.score!));
    const priceHeld = A.filter((r) => r.checklist![10] === '1').length;
    const booked = A.filter((r) => r.checklist![8] === '1').length;
    const days = Array.from(new Set(rows.map((r) => r.date))).sort();
    const daily = days.map((day) => {
      const o: Record<string, number | string> = { day: fmtShort(day) };
      STATUS_ORDER.forEach((s) => (o[s] = rows.filter((r) => r.date === day && r.status === s).length));
      return o;
    });
    const donut = STATUS_ORDER.map((s) => ({ name: STATUS[s].label, value: rows.filter((r) => r.status === s).length, color: STATUS[s].color })).filter((x) => x.value);
    const radar = CRITERIA.map((c, i) => ({ c: c.replace(' & ', ' & '), v: Number(f1(avg(A.map((r) => r.scores![i])))) || 0 }));
    const reps = REPS.map((p) => {
      const v = A.filter((r) => r.team.includes(p));
      return { p, n: v.length, s: avg(v.map((r) => r.score!)) };
    }).filter((x) => x.n);
    const checklist = CHECKLIST.map((c, i) => ({ c, pct: A.length ? (A.filter((r) => r.checklist![i] === '1').length / A.length) * 100 : 0 }));
    const trend = A.slice().sort((a, b) => a.date.localeCompare(b.date)).map((r) => ({ day: fmtShort(r.date), client: r.client.split(' (')[0], score: r.score }));
    const ranked = A.slice().sort((a, b) => b.score! - a.score!);
    const gaps = checklist.map((x) => ({ ...x, missed: A.length - Math.round((x.pct / 100) * A.length) })).sort((a, b) => b.missed - a.missed).slice(0, 5);
    return { A, ns, failed, sa, priceHeld, booked, daily, donut, radar, reps, checklist, trend, ranked, gaps };
  }, [rows]);

  const show = d.A.length + d.ns ? Math.round((d.A.length / (d.A.length + d.ns)) * 100) : 0;
  const dates = rows.map((r) => r.date).sort();
  const period = dates.length ? (dates[0].slice(0, 7) === dates[dates.length - 1].slice(0, 7) ? parseDate(dates[0]).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : `${fmtShort(dates[0])} – ${fmtShort(dates[dates.length - 1])}`) : 'No meetings in range';
  return (
    <div className="space-y-5">
      {/* Hero */}
      <section className="rise relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand via-brand to-ocean p-6 text-white sm:p-8">
        <div className="grid-glow pointer-events-none absolute inset-0 opacity-50" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-mint/25 blur-3xl" />
        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div>
            <h1 className="font-display text-[34px] font-bold leading-[1.05] sm:text-[44px]">Sales Review</h1>
            <p className="mt-2 text-[15px] text-white/70">{period}</p>
          </div>
          <div className="flex items-center gap-5 rounded-2xl bg-white/10 p-4 backdrop-blur">
            <div className="rounded-full bg-white p-1.5"><ScoreRing v={d.sa} size={112} stroke={11} label="avg / 10" /></div>
            <div className="space-y-1 text-sm">
              <div className="text-white/70">Show rate</div>
              <div className="num font-display text-3xl font-bold">{show}%</div>
              <div className="text-xs text-white/60">attended ÷ (attended + no-show)</div>
            </div>
          </div>
        </div>
      </section>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <Kpi icon={TrendingUp} label="Recordings" value={rows.length} tone="#0E7692" />
        <Kpi icon={Users} label="Client calls" value={d.A.length} tone="#2E9E83" />
        <Kpi icon={PhoneOff} label="No-shows" value={d.ns} tone="#F2A65A" />
        <Kpi icon={AlertTriangle} label="Recording failed" value={d.failed} tone="#E4572E" />
        <Kpi icon={CalendarCheck} label="Booked live" value={d.A.length ? `${Math.round((d.booked / d.A.length) * 100)}%` : '—'} tone="#063F5A" />
        <Kpi icon={BadgeDollarSign} label="Price held for demo" value={d.A.length ? `${Math.round((d.priceHeld / d.A.length) * 100)}%` : '—'} tone="#E4572E" />
      </div>

      {/* Row: daily + donut */}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Card>
          <CardHead title="Meetings by day" sub="Every recording in range, stacked by outcome" right={<Legend />} />
          <div className="h-[300px] px-2 pb-4 pt-2">
            {d.daily.length ? (
              <ResponsiveContainer>
                <BarChart data={d.daily} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#EDF2F5" />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#5C7380' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#5C7380' }} axisLine={false} tickLine={false} />
                  <Tooltip {...tip} />
                  {STATUS_ORDER.map((s, i) => (
                    <RBar key={s} dataKey={s} name={STATUS[s].label} stackId="a" fill={STATUS[s].color} radius={i === 3 ? [6, 6, 0, 0] : 0} maxBarSize={38} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            ) : <Empty text="No meetings" />}
          </div>
        </Card>
        <Card>
          <CardHead title="Where recordings went" sub="Share of all recordings by status" />
          <div className="relative h-[230px]">
            {d.donut.length ? (
              <>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={d.donut} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="88%" paddingAngle={2} stroke="none">
                      {d.donut.map((x) => <Cell key={x.name} fill={x.color} />)}
                    </Pie>
                    <Tooltip {...tip} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
                  <div><div className="num font-display text-4xl font-bold">{rows.length}</div><div className="text-xs text-[#5C7380]">recordings</div></div>
                </div>
              </>
            ) : <Empty text="No meetings" />}
          </div>
          <div className="grid grid-cols-2 gap-2 px-5 pb-5">
            {STATUS_ORDER.map((s) => {
              const n = rows.filter((r) => r.status === s).length;
              return (
                <div key={s} className="flex items-center justify-between rounded-xl bg-mist px-3 py-2 text-[13px]">
                  <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS[s].color }} />{STATUS[s].label}</span>
                  <b className="num">{n}</b>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Row: radar + trend */}
      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHead title="Script sections" sub="Average 1–5 across client calls — where the playbook is followed" />
          <div className="h-[320px] px-2 pb-2">
            {d.A.length ? (
              <ResponsiveContainer>
                <RadarChart data={d.radar} outerRadius="72%">
                  <PolarGrid stroke="#E2EAEE" />
                  <PolarAngleAxis dataKey="c" tick={{ fontSize: 12, fill: '#2B3F4A' }} />
                  <PolarRadiusAxis domain={[0, 5]} tickCount={6} tick={{ fontSize: 10, fill: '#9FB3BF' }} axisLine={false} />
                  <Radar dataKey="v" name="Avg score" stroke="#0E7692" fill="#82C8B5" fillOpacity={0.45} strokeWidth={2} />
                  <Tooltip {...tip} />
                </RadarChart>
              </ResponsiveContainer>
            ) : <Empty text="No client calls" />}
          </div>
        </Card>
        <Card>
          <CardHead title="Script score over time" sub="Each client call, in date order" />
          <div className="h-[320px] px-2 pb-4 pt-2">
            {d.trend.length ? (
              <ResponsiveContainer>
                <AreaChart data={d.trend} margin={{ top: 10, right: 16, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0E7692" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#82C8B5" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="#EDF2F5" />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#5C7380' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 10]} tick={{ fontSize: 12, fill: '#5C7380' }} axisLine={false} tickLine={false} />
                  <Tooltip {...tip} formatter={(v) => [`${v} / 10`, 'Score']} labelFormatter={(_, p) => (p?.[0]?.payload ? `${p[0].payload.client} · ${p[0].payload.day}` : '')} />
                  <Area type="monotone" dataKey="score" stroke="#0E7692" strokeWidth={2.5} fill="url(#g1)" dot={{ r: 4, fill: '#063F5A', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : <Empty text="No client calls" />}
          </div>
        </Card>
      </div>

      {/* Row: reps + checklist + priorities */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card>
          <CardHead title="Score by rep" sub="Average /10 on client calls the rep joined" />
          <div className="space-y-3 p-5">
            {d.reps.length ? d.reps.map((r) => (
              <div key={r.p} className="flex items-center gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand font-display text-sm font-bold text-mint">{r.p.slice(0, 2)}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between text-[14px]"><b>{r.p}</b><span className="text-xs text-[#5C7380]">{r.n} call{r.n === 1 ? '' : 's'}</span></div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[#EAF1F4]"><div className="h-full rounded-full" style={{ width: `${(r.s! / 10) * 100}%`, background: scoreColor(r.s) }} /></div>
                </div>
                <div className="num w-10 text-right font-display text-lg font-bold">{f1(r.s)}</div>
              </div>
            )) : <Empty text="No client calls" />}
          </div>
        </Card>
        <Card>
          <CardHead title="Checklist hit rate" sub="% of client calls where the script step happened" />
          <div className="p-5 pt-3">
            {d.A.length ? d.checklist.map((x) => (
              <Bar key={x.c} label={x.c} value={x.pct} max={100} display={`${Math.round(x.pct)}%`} color={x.pct >= 70 ? '#2E9E83' : x.pct >= 35 ? '#F2A65A' : '#E4572E'} />
            )) : <Empty text="No client calls" />}
          </div>
        </Card>
        <Card className="!border-abyss text-white" style={{ background: '#03202E' }}>
          <div className="px-5 pt-5">
            <h3 className="text-[17px] font-semibold">Coaching priorities</h3>
            <p className="mt-0.5 text-[13px] text-white/60">Script steps missed most often</p>
          </div>
          <div className="space-y-2.5 p-5">
            {d.A.length ? d.gaps.map((g, i) => (
              <div key={g.c} className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
                <div className="num grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-coral/90 text-sm font-bold">{i + 1}</div>
                <div className="flex-1 text-[14px]">{g.c}</div>
                <div className="num text-[13px] text-mint">{g.missed}/{d.A.length} missed</div>
              </div>
            )) : <Empty text="No client calls" />}
            {d.A.length > 0 && <p className="pt-1 text-xs text-white/55">Revenue (now and target) and CPA/LTV were not asked on any call — the core triage questions.</p>}
          </div>
        </Card>
      </div>

      {/* Ranked */}
      <Card>
        <CardHead title="Client calls ranked" sub="Click any call for its full review" />
        <div className="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-3">
          {d.ranked.length ? d.ranked.map((r, i) => (
            <button key={r.id} onClick={() => onOpen(r)} className="group flex items-center gap-3 rounded-2xl border border-line p-3 text-left transition hover:border-ocean hover:shadow-card">
              <div className="num w-6 text-center font-display text-sm font-bold text-[#9FB3BF]">{i + 1}</div>
              <div className="num grid h-12 w-12 shrink-0 place-items-center rounded-xl font-display text-lg font-bold text-white" style={{ background: scoreColor(r.score) }}>{f1(r.score)}</div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14px] font-semibold">{r.client.split(' (')[0]}</div>
                <div className="truncate text-xs text-[#5C7380]">{parseDate(r.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} · {r.lead} · {r.outcome.split(' — ')[0]}</div>
              </div>
              <ChevronRight size={18} className="text-[#9FB3BF] transition group-hover:translate-x-0.5 group-hover:text-ocean" />
            </button>
          )) : <Empty text="No client calls" />}
        </div>
      </Card>
    </div>
  );
}

function Kpi({ icon: Icon, label, value, tone }: { icon: typeof TrendingUp; label: string; value: number | string; tone: string }) {
  return (
    <Card className="rise p-4">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-medium text-[#5C7380]">{label}</span>
        <span className="grid h-8 w-8 place-items-center rounded-lg" style={{ background: tone + '18', color: tone }}><Icon size={16} /></span>
      </div>
      <div className="num mt-2 font-display text-[30px] font-bold leading-none text-ink">{value}</div>
    </Card>
  );
}

function Legend() {
  return (
    <div className="hidden flex-wrap justify-end gap-x-3 gap-y-1 text-xs text-[#5C7380] md:flex">
      {STATUS_ORDER.map((s) => (
        <span key={s} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: STATUS[s].color }} />{STATUS[s].label}</span>
      ))}
    </div>
  );
}
