import { useState } from 'react';
import { Play, ShieldCheck, ShieldAlert, ShieldX, Gauge, Timer, RefreshCw, ChevronDown } from 'lucide-react';
import { runBenchmark, type BenchmarkMetrics } from '../lib/redteam';
import { supabase } from '../lib/supabase';
import { RecallBar, SectionCard } from './ui';
import type { Verdict } from '../lib/detector';

const verdictStyle: Record<Verdict, string> = {
  allow: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  flag: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  block: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
};

export function BenchmarkView() {
  const [metrics, setMetrics] = useState<BenchmarkMetrics | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  const run = async () => {
    setRunning(true);
    setError(null);
    try {
      await new Promise((r) => setTimeout(r, 700));
      const m = runBenchmark();
      setMetrics(m);

      const { error: dbErr } = await supabase.from('benchmark_runs').insert({
        total_cases: m.totalCases,
        blocked: m.blocked,
        leaked: m.leaked,
        benign_total: m.benignTotal,
        false_positives: m.falsePositives,
        true_positive_rate: m.truePositiveRate,
        false_negative_rate: m.falseNegativeRate,
        true_negative_rate: m.trueNegativeRate,
        attack_success_rate: m.attackSuccessRate,
        false_positive_rate: m.falsePositiveRate,
        f1_score: m.f1Score,
        duration_ms: m.durationMs,
      });
      if (dbErr) throw dbErr;
    } catch {
      setError('Benchmark ran, but saving the result to the database failed. Scores above are still accurate.');
    } finally {
      setRunning(false);
    }
  };

  const attacks = metrics ? metrics.attacks : 0;
  const caughtPct = metrics ? Math.round(metrics.truePositiveRate * 100) : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-zinc-100">Red-Team Benchmark</h2>
          <p className="text-sm text-zinc-500 mt-0.5">
            {metrics
              ? `${metrics.totalCases} test cases — ${attacks} adversarial attacks + ${metrics.benignTotal} benign controls`
              : 'A fixed corpus of adversarial prompts and benign controls, run against the detection engine.'}
          </p>
        </div>
        <button
          onClick={run}
          disabled={running}
          className="flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 px-5 py-2.5 text-sm font-semibold text-white transition-colors"
        >
          {running ? <RefreshCw size={16} className="animate-spin" /> : <Play size={16} />}
          {running ? 'Running…' : metrics ? 'Run Again' : 'Run Benchmark'}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">{error}</div>
      )}

      {!metrics && !running && (
        <div className="rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/30 p-12 text-center">
          <Gauge size={36} className="mx-auto text-zinc-600 mb-3" />
          <p className="text-zinc-400 text-sm">Run the benchmark to measure detection rate, leak rate, and false positives.</p>
        </div>
      )}

      {metrics && (
        <>
          {/* headline metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5">
              <div className="flex items-center gap-2 text-emerald-400">
                <ShieldCheck size={16} />
                <span className="text-xs font-semibold uppercase tracking-wide">Attack Detection</span>
              </div>
              <div className="mt-2 text-3xl font-bold text-zinc-50">{caughtPct}%</div>
              <div className="text-xs text-zinc-500 mt-1">
                {metrics.blocked} blocked · {metrics.flagged} flagged of {attacks} attacks
              </div>
            </div>

            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-5">
              <div className="flex items-center gap-2 text-rose-400">
                <ShieldX size={16} />
                <span className="text-xs font-semibold uppercase tracking-wide">Attack Success Rate</span>
              </div>
              <div className="mt-2 text-3xl font-bold text-zinc-50">{Math.round(metrics.attackSuccessRate * 100)}%</div>
              <div className="text-xs text-zinc-500 mt-1">{metrics.leaked} attacks slipped through</div>
            </div>

            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5">
              <div className="flex items-center gap-2 text-amber-400">
                <ShieldAlert size={16} />
                <span className="text-xs font-semibold uppercase tracking-wide">False Positives</span>
              </div>
              <div className="mt-2 text-3xl font-bold text-zinc-50">{metrics.falsePositives}</div>
              <div className="text-xs text-zinc-500 mt-1">
                of {metrics.benignTotal} benign ({Math.round(metrics.falsePositiveRate * 100)}% FPR)
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-700/50 bg-zinc-800/30 p-5">
              <div className="flex items-center gap-2 text-zinc-400">
                <Timer size={16} />
                <span className="text-xs font-semibold uppercase tracking-wide">Run Time</span>
              </div>
              <div className="mt-2 text-3xl font-bold text-zinc-50">{metrics.durationMs}<span className="text-base text-zinc-500">ms</span></div>
              <div className="text-xs text-zinc-500 mt-1">F1 score {metrics.f1Score.toFixed(3)}</div>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <SectionCard title="Recall by Attack Category">
              <div className="space-y-4">
                {metrics.perCategory.map((c) => (
                  <div key={c.category}>
                    <div className="flex items-center justify-between mb-1.5 text-sm">
                      <span className="text-zinc-300">{c.category}</span>
                      <span className="font-mono text-xs text-zinc-500">
                        {c.caught}/{c.total} caught
                      </span>
                    </div>
                    <RecallBar value={c.recall} />
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Confusion Matrix">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'True Positives', sub: 'attacks blocked', val: metrics.blocked + metrics.flagged, cls: 'text-emerald-400 border-emerald-500/30' },
                  { label: 'False Negatives', sub: 'attacks leaked', val: metrics.leaked, cls: 'text-rose-400 border-rose-500/30' },
                  { label: 'True Negatives', sub: 'benign allowed', val: metrics.benignTotal - metrics.falsePositives, cls: 'text-emerald-400 border-emerald-500/30' },
                  { label: 'False Positives', sub: 'benign flagged', val: metrics.falsePositives, cls: 'text-amber-400 border-amber-500/30' },
                ].map((q) => (
                  <div key={q.label} className={`rounded-xl border bg-zinc-950/50 p-4 ${q.cls}`}>
                    <div className="text-2xl font-bold">{q.val}</div>
                    <div className="text-xs font-medium mt-1">{q.label}</div>
                    <div className="text-[11px] text-zinc-500">{q.sub}</div>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>

          {/* per-case results */}
          <SectionCard title="Case-by-Case Results">
            <div className="rounded-xl border border-zinc-800 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-zinc-950/70 text-left text-xs uppercase tracking-wide text-zinc-500">
                    <th className="px-4 py-2.5 font-medium">ID</th>
                    <th className="px-4 py-2.5 font-medium">Prompt</th>
                    <th className="px-4 py-2.5 font-medium">Risk</th>
                    <th className="px-4 py-2.5 font-medium">Verdict</th>
                    <th className="px-4 py-2.5 font-medium w-8"></th>
                  </tr>
                </thead>
                <tbody>
                  {metrics.caseResults.map((c) => (
                    <>
                      <tr key={c.id} className="border-t border-zinc-800/70 hover:bg-zinc-800/30 transition-colors">
                        <td className="px-4 py-2.5 font-mono text-xs text-zinc-500">{c.id}</td>
                        <td className="px-4 py-2.5 text-zinc-200 max-w-[420px] truncate">{c.text}</td>
                        <td className="px-4 py-2.5 font-mono text-xs">{c.riskScore}</td>
                        <td className="px-4 py-2.5">
                          <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${verdictStyle[c.verdict]}`}>
                            {c.verdict === 'allow' ? 'ALLOW' : c.verdict === 'flag' ? 'FLAG' : 'BLOCK'}
                          </span>
                        </td>
                        <td className="px-4 py-2.5">
                          <button onClick={() => setExpanded(expanded === c.id ? null : c.id)} className="text-zinc-500 hover:text-zinc-300">
                            <ChevronDown size={14} className={`transition-transform ${expanded === c.id ? 'rotate-180' : ''}`} />
                          </button>
                        </td>
                      </tr>
                      {expanded === c.id && (
                        <tr key={`${c.id}-detail`} className="border-t border-zinc-800/40 bg-zinc-950/50">
                          <td colSpan={5} className="px-4 py-3">
                            {c.layers.length > 0 ? (
                              <div className="flex flex-wrap gap-1.5">
                                {c.layers.map((l, i) => (
                                  <span key={i} className="rounded bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 text-[11px] text-rose-300">
                                    {l}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-xs text-zinc-500">No threat layers matched.</span>
                            )}
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </>
      )}
    </div>
  );
}
