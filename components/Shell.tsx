'use client';
import clsx from 'clsx';
import { LayoutDashboard, ListChecks, CalendarDays, BookOpenCheck, LogOut, Search, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { Filters, REPS, STATUS, STATUS_ORDER, monthLabel } from '@/lib/data';

export type View = 'dashboard' | 'meetings' | 'calendar' | 'scripts';
export const NAV: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'meetings', label: 'Meetings', icon: ListChecks },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'scripts', label: 'Scripts & scoring', icon: BookOpenCheck },
];

export function Sidebar({ view, onLogout }: { view: View; onLogout: () => void }) {
  return (
    <aside className="sticky top-0 hidden h-screen w-[260px] shrink-0 flex-col bg-abyss text-white lg:flex">
      <div className="p-5">
        <div className="rounded-2xl bg-white p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="./logo.png" alt="Global Teams AI" className="mx-auto h-12 w-auto" />
        </div>
      </div>
      <div className="px-5 pb-2 text-[11px] font-semibold uppercase tracking-[.12em] text-mint/70">Call review</div>
      <nav className="flex flex-col gap-1 px-3">
        {NAV.map(({ id, label, icon: Icon }) => (
          <a key={id} href={`#${id}`}
            className={clsx('flex h-11 items-center gap-3 rounded-xl px-3 text-[14px] font-medium transition',
              view === id ? 'bg-brand text-white shadow-[inset_3px_0_0_#82C8B5]' : 'text-white/65 hover:bg-white/5 hover:text-white')}>
            <Icon size={18} className={view === id ? 'text-mint' : ''} />
            {label}
          </a>
        ))}
      </nav>
      <div className="mt-auto p-4">
        <div className="rounded-2xl bg-brand/60 p-4">
          <div className="text-[13px] font-semibold">admin@gteams.ai</div>
          <div className="text-xs text-white/60">Administrator</div>
          <button onClick={onLogout} className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/15 text-sm font-medium hover:bg-white/10">
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </div>
    </aside>
  );
}

export function MobileBar({ view, onLogout }: { view: View; onLogout: () => void }) {
  return (
    <div className="sticky top-0 z-30 bg-abyss text-white lg:hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="rounded-xl bg-white px-2 py-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="./logo.png" alt="Global Teams AI" className="h-8 w-auto" />
        </div>
        <button onClick={onLogout} className="grid h-10 w-10 place-items-center rounded-xl border border-white/15" aria-label="Sign out"><LogOut size={18} /></button>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 scrollbar-thin">
        {NAV.map(({ id, label, icon: Icon }) => (
          <a key={id} href={`#${id}`} className={clsx('flex h-10 shrink-0 items-center gap-2 rounded-xl px-3 text-[13px] font-medium', view === id ? 'bg-brand text-white' : 'text-white/70')}>
            <Icon size={16} /> {label}
          </a>
        ))}
      </nav>
    </div>
  );
}

const sel = 'h-11 rounded-xl border border-line bg-white px-3 text-[15px] text-ink outline-none focus:border-ocean';

export function FilterBar({ f, set, months, count }: { f: Filters; set: (f: Filters) => void; months: string[]; count: number }) {
  const active = Object.values(f).some(Boolean);
  return (
    <div className="rounded-2xl border border-line bg-white/80 p-3 shadow-card backdrop-blur">
      <div className="flex flex-wrap items-end gap-2.5">
        <div className="hidden items-center gap-2 self-center pl-1 pr-2 text-[13px] font-semibold text-[#5C7380] xl:flex">
          <SlidersHorizontal size={16} /> Filters
        </div>
        <Field label="Month">
          <select className={sel} value={f.month} onChange={(e) => set({ ...f, month: e.target.value, from: '', to: '' })}>
            <option value="">All months</option>
            {months.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}
          </select>
        </Field>
        <Field label="From"><input type="date" className={sel} value={f.from} onChange={(e) => set({ ...f, from: e.target.value, month: '' })} /></Field>
        <Field label="To"><input type="date" className={sel} value={f.to} onChange={(e) => set({ ...f, to: e.target.value, month: '' })} /></Field>
        <Field label="Status">
          <select className={sel} value={f.status} onChange={(e) => set({ ...f, status: e.target.value })}>
            <option value="">All statuses</option>
            {STATUS_ORDER.map((s) => <option key={s} value={s}>{STATUS[s].label}</option>)}
          </select>
        </Field>
        <Field label="Rep">
          <select className={sel} value={f.rep} onChange={(e) => set({ ...f, rep: e.target.value })}>
            <option value="">All reps</option>
            {REPS.map((r) => <option key={r}>{r}</option>)}
          </select>
        </Field>
        <Field label="Search" grow>
          <div className="flex h-11 items-center gap-2 rounded-xl border border-line bg-white px-3 focus-within:border-ocean">
            <Search size={16} className="text-[#7D919C]" />
            <input type="search" value={f.q} onChange={(e) => set({ ...f, q: e.target.value })} placeholder="Client, need, flag…" className="h-full w-full bg-transparent text-[15px] outline-none" />
          </div>
        </Field>
        <button onClick={() => set({ month: '', from: '', to: '', status: '', rep: '', q: '' })} disabled={!active}
          className="flex h-11 items-center gap-2 rounded-xl border border-line px-3.5 text-[14px] font-semibold text-ocean hover:bg-mist disabled:opacity-40">
          <RotateCcw size={15} /> Reset
        </button>
      </div>
      <div className="mt-2 pl-1 text-xs text-[#7D919C]"><span className="num font-semibold text-ink">{count}</span> meeting{count === 1 ? '' : 's'} in view</div>
    </div>
  );
}

function Field({ label, children, grow }: { label: string; children: React.ReactNode; grow?: boolean }) {
  return (
    <label className={clsx('grid gap-1', grow && 'min-w-[200px] flex-1')}>
      <span className="pl-1 text-[11px] font-semibold text-[#5C7380]">{label}</span>
      {children}
    </label>
  );
}
