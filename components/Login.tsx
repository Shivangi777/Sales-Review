'use client';
import { useMemo, useState } from 'react';
import { Eye, EyeOff, Lock, Mail, ArrowRight } from 'lucide-react';
import { checkLogin } from '@/lib/data';

// Deterministic "network" of nodes echoing the globe in the logo.
function useNetwork() {
  return useMemo(() => {
    let s = 7;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const nodes = Array.from({ length: 46 }, () => ({ x: rnd() * 1600, y: rnd() * 1000, r: 1.5 + rnd() * 2.5 }));
    const links: [number, number][] = [];
    nodes.forEach((a, i) => nodes.forEach((b, j) => {
      if (j > i && Math.hypot(a.x - b.x, a.y - b.y) < 230) links.push([i, j]);
    }));
    return { nodes, links };
  }, []);
}

export default function Login({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const { nodes, links } = useNetwork();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      if (await checkLogin(email, pw)) onSuccess();
      else setErr('That email and password don’t match.');
    } catch {
      setErr('Sign-in needs a secure (https) browser.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-abyss p-6">
      {/* background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,#0E7692_0%,#063F5A_38%,#03202E_80%)]" />
      <div className="login-blob pointer-events-none absolute -left-32 top-[-10%] h-[520px] w-[520px] rounded-full bg-ocean/50 blur-[110px]" />
      <div className="login-blob2 pointer-events-none absolute bottom-[-15%] right-[-10%] h-[560px] w-[560px] rounded-full bg-mint/30 blur-[120px]" />
      <svg className="login-net pointer-events-none absolute inset-0 h-full w-full opacity-70" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {links.map(([i, j], k) => (
          <line key={k} x1={nodes[i].x} y1={nodes[i].y} x2={nodes[j].x} y2={nodes[j].y} stroke="#82C8B5" strokeOpacity={0.16} strokeWidth={1} />
        ))}
        {nodes.map((n, i) => (
          <circle key={i} cx={n.x} cy={n.y} r={n.r} fill="#82C8B5" className={i % 3 === 0 ? 'login-pulse' : undefined} style={{ animationDelay: `${(i % 7) * 0.6}s` }} fillOpacity={0.75} />
        ))}
      </svg>
      <div className="grid-glow pointer-events-none absolute inset-0 opacity-30" />

      {/* card */}
      <form onSubmit={submit} className="rise relative w-full max-w-[420px] rounded-3xl border border-white/15 bg-white p-8 shadow-[0_40px_100px_-20px_rgba(0,0,0,.6)] sm:p-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="./logo.png" alt="Global Teams AI" className="mx-auto h-20 w-auto" />
        <h1 className="mt-7 text-center font-display text-[26px] font-bold text-ink">Sales Review</h1>
        <p className="mt-1 text-center text-[14px] text-[#5C7380]">Sign in to continue</p>

        <label htmlFor="email" className="mt-7 block text-[13px] font-semibold text-ink">Email</label>
        <div className="mt-1.5 flex h-12 items-center gap-2 rounded-xl border border-line bg-mist px-3.5 transition focus-within:border-ocean focus-within:bg-white">
          <Mail size={18} className="text-[#7D919C]" />
          <input id="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" inputMode="email" required
            className="h-full w-full bg-transparent text-base outline-none" placeholder="you@gteams.ai" />
        </div>

        <label htmlFor="pw" className="mt-4 block text-[13px] font-semibold text-ink">Password</label>
        <div className="mt-1.5 flex h-12 items-center gap-2 rounded-xl border border-line bg-mist px-3.5 transition focus-within:border-ocean focus-within:bg-white">
          <Lock size={18} className="text-[#7D919C]" />
          <input id="pw" type={show ? 'text' : 'password'} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" required
            className="h-full w-full bg-transparent text-base outline-none" placeholder="••••••••••••" />
          <button type="button" onClick={() => setShow(!show)} className="grid h-9 w-9 place-items-center rounded-lg text-[#5C7380] hover:bg-line" aria-label={show ? 'Hide password' : 'Show password'}>
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <p role="alert" className="mt-3 min-h-[20px] text-[13px] font-medium text-coral">{err}</p>

        <button disabled={busy} className="group mt-1 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand to-ocean font-semibold text-white shadow-[0_10px_30px_-10px_#0E7692] transition hover:brightness-110 disabled:opacity-60">
          {busy ? 'Checking…' : 'Sign in'}
          <ArrowRight size={18} className="transition group-hover:translate-x-0.5" />
        </button>
      </form>
      <div className="absolute bottom-5 text-xs text-white/45">© Global Teams AI</div>
    </div>
  );
}
