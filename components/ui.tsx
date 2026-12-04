'use client';
import clsx from 'clsx';
import { STATUS, StatusCode, scoreColor, f1 } from '@/lib/data';

export function Card({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={clsx('rounded-2xl border border-line bg-white shadow-card', className)} {...rest}>
      {children}
    </div>
  );
}

export function CardHead({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 px-5 pt-5">
      <div>
        <h3 className="text-[17px] font-semibold text-ink">{title}</h3>
        {sub && <p className="mt-0.5 text-[13px] text-[#5C7380]">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function StatusChip({ s, size = 'sm' }: { s: StatusCode; size?: 'sm' | 'md' }) {
  const st = STATUS[s];
  return (
    <span
      className={clsx('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full font-semibold', size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm')}
      style={{ background: st.soft, color: st.text }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: st.color }} />
      {st.label}
    </span>
  );
}

export function ScorePill({ v }: { v: number | null }) {
  if (v == null) return <span className="text-xs font-medium text-[#8AA0AC]">N/A</span>;
  return (
    <span className="num inline-flex min-w-[48px] justify-center rounded-full px-2.5 py-1 text-sm font-bold text-white" style={{ background: scoreColor(v) }}>
      {f1(v)}
    </span>
  );
}

export function ScoreRing({ v, size = 120, stroke = 12, label = '/ 10' }: { v: number | null; size?: number; stroke?: number; label?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = v == null ? 0 : Math.max(0, Math.min(1, v / 10));
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#E6EEF2" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={scoreColor(v)}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ transition: 'stroke-dashoffset .8s cubic-bezier(.2,.7,.2,1)' }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="num font-display text-[28px] font-bold leading-none text-ink">{f1(v)}</div>
          <div className="mt-1 text-[11px] font-medium text-[#5C7380]">{label}</div>
        </div>
      </div>
    </div>
  );
}

export function Bar({ label, value, max, display, color = '#0E7692' }: { label: string; value: number | null; max: number; display: string; color?: string }) {
  return (
    <div className="grid grid-cols-[minmax(0,55%)_1fr_auto] items-center gap-3 py-1.5 text-[13px]">
      <span className="truncate text-[#2B3F4A]" title={label}>{label}</span>
      <div className="h-2.5 overflow-hidden rounded-full bg-[#EAF1F4]">
        <div className="h-full rounded-full" style={{ width: `${value == null ? 0 : (value / max) * 100}%`, background: color, transition: 'width .7s cubic-bezier(.2,.7,.2,1)' }} />
      </div>
      <span className="num min-w-[3.2em] text-right font-semibold text-ink">{display}</span>
    </div>
  );
}

export function Empty({ text }: { text: string }) {
  return <div className="grid place-items-center py-12 text-sm text-[#7D919C]">{text}</div>;
}
