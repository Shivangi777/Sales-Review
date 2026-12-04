'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Login from '@/components/Login';
import Dashboard from '@/components/Dashboard';
import { Sidebar, MobileBar, FilterBar, View, NAV } from '@/components/Shell';
import { MeetingsView, CalendarView, ScriptsView, MeetingDrawer } from '@/components/Views';
import { MEETINGS, Meeting, Filters, EMPTY_FILTERS, applyFilters } from '@/lib/data';

const ss = {
  get: (k: string) => { try { return sessionStorage.getItem(k); } catch { return null; } },
  set: (k: string, v: string) => { try { sessionStorage.setItem(k, v); } catch { /* storage unavailable */ } },
  del: (k: string) => { try { sessionStorage.removeItem(k); } catch { /* storage unavailable */ } },
};

export default function Page() {
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [view, setView] = useState<View>('dashboard');
  const [filters, setFiltersState] = useState<Filters>(EMPTY_FILTERS);
  const [open, setOpen] = useState<Meeting | null>(null);

  useEffect(() => {
    setAuthed(ss.get('gt-auth') === '1');
    try { const f = JSON.parse(ss.get('gt-filters') || 'null'); if (f) setFiltersState({ ...EMPTY_FILTERS, ...f }); } catch { /* ignore */ }
    const read = () => {
      const h = location.hash.slice(1) as View;
      setView(NAV.some((n) => n.id === h) ? h : 'dashboard');
    };
    read();
    window.addEventListener('hashchange', read);
    setReady(true);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  const setFilters = useCallback((f: Filters) => { setFiltersState(f); ss.set('gt-filters', JSON.stringify(f)); }, []);
  const months = useMemo(() => Array.from(new Set(MEETINGS.map((m) => m.date.slice(0, 7)))).sort(), []);
  const rows = useMemo(() => applyFilters(MEETINGS, filters), [filters]);

  if (!ready) return <div className="min-h-screen bg-brand" />;
  if (!authed) return <Login onSuccess={() => { ss.set('gt-auth', '1'); setAuthed(true); }} />;

  const logout = () => { ss.del('gt-auth'); setAuthed(false); };
  return (
    <div className="flex min-h-screen">
      <Sidebar view={view} onLogout={logout} />
      <div className="min-w-0 flex-1">
        <MobileBar view={view} onLogout={logout} />
        <main className="mx-auto max-w-[1360px] space-y-5 p-4 sm:p-6 lg:p-8">
          {view !== 'scripts' && <FilterBar f={filters} set={setFilters} months={months} count={rows.length} />}
          <div key={view} className="rise">
            {view === 'dashboard' && <Dashboard rows={rows} onOpen={setOpen} />}
            {view === 'meetings' && <MeetingsView rows={rows} onOpen={setOpen} />}
            {view === 'calendar' && (
              <CalendarView rows={rows} months={months} initialMonth={filters.month} onOpen={setOpen}
                onPickDay={(d) => { setFilters({ ...filters, month: '', from: d, to: d }); location.hash = 'meetings'; }} />
            )}
            {view === 'scripts' && <ScriptsView />}
          </div>
          <footer className="pt-4 text-center text-xs text-[#7D919C]">Global Teams AI · Call review · Source: Otter transcripts, November 2026</footer>
        </main>
      </div>
      <MeetingDrawer m={open} onClose={() => setOpen(null)} />
    </div>
  );
}
