import { useState } from 'react';
import { Shield, Terminal, Gauge, ShieldCheck } from 'lucide-react';
import { GatewayView } from './components/GatewayView';
import { BenchmarkView } from './components/BenchmarkView';

type Tab = 'gateway' | 'benchmark';

function App() {
  const [tab, setTab] = useState<Tab>('gateway');
  const [sessionId] = useState(() => `sess-${Math.random().toString(36).slice(2, 10)}`);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 bg-zinc-900/60 backdrop-blur sticky top-0 z-10">
        <div className="mx-auto max-w-6xl px-5 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-sky-500 to-cyan-600 flex items-center justify-center">
              <Shield size={18} className="text-white" />
            </div>
            <div>
              <h1 className="font-bold leading-tight">PromptShield AI</h1>
              <p className="text-xs text-zinc-500">Intelligent LLM Firewall</p>
            </div>
          </div>

          <nav className="flex items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-900 p-1">
            <button
              onClick={() => setTab('gateway')}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                tab === 'gateway' ? 'bg-sky-500/15 text-sky-300' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Terminal size={15} />
              <span className="hidden sm:inline">Gateway</span>
            </button>
            <button
              onClick={() => setTab('benchmark')}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                tab === 'benchmark' ? 'bg-sky-500/15 text-sky-300' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Gauge size={15} />
              <span className="hidden sm:inline">Benchmark</span>
            </button>
          </nav>

          <div className="hidden md:flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5">
            <ShieldCheck size={14} className="text-emerald-400" />
            <span className="text-xs font-medium text-emerald-300">7 layers active</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-6">
        {tab === 'gateway' ? <GatewayView sessionId={sessionId} /> : <BenchmarkView />}
      </main>
    </div>
  );
}

export default App;
