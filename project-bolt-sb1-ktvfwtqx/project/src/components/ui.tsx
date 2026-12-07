import type { LucideIcon } from 'lucide-react';
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  ScanSearch,
  EyeOff,
  ChevronRight,
} from 'lucide-react';
import type { DetectionResult } from '../lib/detector';

export function VerdictBadge({ result, size = 'sm' }: { result: DetectionResult; size?: 'sm' | 'lg' }) {
  const styles = {
    allow: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    flag: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    block: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
  }[result.verdict];

  const Icon = { allow: ShieldCheck, flag: ShieldAlert, block: Shield }[result.verdict];
  const label = { allow: 'ALLOWED', flag: 'FLAGGED', block: 'BLOCKED' }[result.verdict];
  const pad = size === 'lg' ? 'px-4 py-2 text-sm' : 'px-2.5 py-1 text-xs';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border font-semibold tracking-wide ${styles} ${pad}`}>
      <Icon size={size === 'lg' ? 16 : 13} />
      {label}
    </span>
  );
}

export function RiskGauge({ score, size = 72 }: { score: number; size?: number }) {
  const color = score >= 70 ? '#f43f5e' : score >= 35 ? '#f59e0b' : '#10b981';
  const r = (size - 10) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (score / 100) * c;

  return (
    <svg width={size} height={size} className="shrink-0">
      <circle cx={size / 2} cy={size / 2} r={r} stroke="#27272a" strokeWidth="6" fill="none" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={color}
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ transition: 'stroke-dashoffset 500ms ease, stroke 300ms ease' }}
      />
      <text
        x="50%"
        y="52%"
        textAnchor="middle"
        dominantBaseline="middle"
        fill={color}
        fontSize={size * 0.26}
        fontWeight="700"
      >
        {score}
      </text>
    </svg>
  );
}

export function MatchList({ result }: { result: DetectionResult }) {
  if (result.matches.length === 0) {
    return (
      <div className="flex items-center gap-2 text-sm text-zinc-500">
        <ShieldCheck size={15} className="text-emerald-500" />
        No threat patterns matched
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {result.matches.map((m) => (
        <div key={m.layer} className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-sm font-medium text-zinc-100">
              <ScanSearch size={14} className="text-rose-400" />
              {m.label}
            </span>
            <span className="text-xs font-mono text-rose-400">+{m.weight}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {m.matched.slice(0, 4).map((frag, i) => (
              <code
                key={i}
                className="rounded bg-rose-500/10 border border-rose-500/20 px-1.5 py-0.5 text-[11px] text-rose-300 max-w-full truncate"
              >
                {frag}
              </code>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function MaskedOutput({ result }: { result: DetectionResult }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="flex items-center gap-2 text-sm font-medium text-zinc-300">
          <EyeOff size={14} className="text-sky-400" />
          Sanitized output
        </span>
        {result.redactionCount > 0 && (
          <span className="rounded-full bg-sky-500/10 border border-sky-500/30 px-2 py-0.5 text-xs text-sky-300">
            {result.redactionCount} secret{result.redactionCount > 1 ? 's' : ''} masked
          </span>
        )}
      </div>
      <pre className="whitespace-pre-wrap break-words rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-sm text-zinc-200 font-mono">
        {result.maskedText}
      </pre>
    </div>
  );
}

export function SectionCard({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold tracking-wide text-zinc-400 uppercase">{title}</h3>
        {action}
      </div>
      {children}
    </div>
  );
}

export function RecallBar({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const color = pct >= 90 ? 'bg-emerald-500' : pct >= 70 ? 'bg-amber-500' : 'bg-rose-500';
  return (
    <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
      <div className={`h-full rounded-full ${color} transition-all duration-700`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Chevron() {
  return <ChevronRight size={14} className="text-zinc-600" />;
}

export type { LucideIcon };
