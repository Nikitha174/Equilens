import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ShieldAlert, 
  Search, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowRight, 
  Info, 
  RefreshCcw,
  Zap,
  Lock,
  Layers,
  FileText,
  Activity,
  Lightbulb
} from "lucide-react";
import { cn } from "./lib/utils";
import { AUDIT_SAMPLES } from "./constants";

interface AuditResult {
  audit_summary: {
    risk_score: number;
    status: "Safe" | "Warning" | "Critical";
    primary_bias_detected: string;
  };
  technical_breakdown: {
    flagged_proxies: string[];
    edge_case_notes: string;
  };
  resolution: {
    fix_action: string;
    simplified_explanation: string;
  };
}

export default function App() {
  const [inputContent, setInputContent] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AuditResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAudit = useCallback(async () => {
    if (!inputContent.trim()) return;

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: inputContent }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to audit content.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      console.error("Audit Error:", err);
      setError(err.message || "An unexpected error occurred during the audit.");
    } finally {
      setIsLoading(false);
    }
  }, [inputContent]);

  const loadSample = (content: string) => {
    setInputContent(content);
    setResult(null);
    setError(null);
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case "Safe": return "text-emerald-500 bg-emerald-500/10 border-emerald-500/20";
      case "Warning": return "text-amber-500 bg-amber-500/10 border-amber-500/20";
      case "Critical": return "text-rose-500 bg-rose-500/10 border-rose-500/20";
      default: return "text-zinc-400 bg-zinc-400/10 border-zinc-400/20";
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-200 font-sans selection:bg-zinc-700 selection:text-white">
      {/* Background Decor */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-zinc-800/20 blur-[120px] rounded-full -mr-64 -mt-64" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-zinc-800/10 blur-[120px] rounded-full -ml-64 -mb-64" />
      </div>

      <header className="relative z-10 border-b border-zinc-800/50 bg-[#050505]/80 backdrop-blur-md sticky top-0">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-zinc-100 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-black" />
            </div>
            <span className="font-mono font-bold tracking-tighter text-xl uppercase">EquiLens <span className="text-zinc-500 text-sm font-normal">Audit Engine</span></span>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-4 text-xs font-mono text-zinc-500 uppercase tracking-widest">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Monitoring
              </span>
              <span>v1.0.4 - Audit v2.0</span>
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-5xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Input */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-zinc-500" />
                Input Data for Audit
              </h2>
              <p className="text-zinc-500 text-sm leading-relaxed max-w-lg">
                Paste decision logs, training datasets, or AI system prompts below. 
                Our engine will scan for proxy variables and historical biases.
              </p>
            </div>

            {/* Try Samples Section */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-zinc-500 mb-1">
                <Lightbulb className="w-4 h-4" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Try Sample Scenarios</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {AUDIT_SAMPLES.map((sample, idx) => (
                  <button
                    key={idx}
                    onClick={() => loadSample(sample.content)}
                    className="px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-400 hover:text-white hover:border-zinc-600 transition-all active:scale-[0.98]"
                  >
                    {sample.title}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative group">
              <textarea
                id="audit-input"
                className="w-full h-80 bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-zinc-700/50 focus:border-zinc-700 transition-all resize-none placeholder:text-zinc-700"
                placeholder="Paste JSON, CSV, or plain text logs here...&#10;Example: 'Candidate 234 from ZIP 60611 rejected due to employment gap...'"
                value={inputContent}
                onChange={(e) => setInputContent(e.target.value)}
              />
              <div className="absolute top-4 right-4 text-[10px] font-mono text-zinc-600 uppercase">
                Input Buffer: {inputContent.length} chars
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <button
                id="audit-button"
                onClick={handleAudit}
                disabled={isLoading || !inputContent.trim()}
                className={cn(
                  "flex-1 h-12 flex items-center justify-center gap-2 rounded-xl text-sm font-bold uppercase tracking-tight transition-all",
                  isLoading || !inputContent.trim()
                    ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                    : "bg-white text-black hover:bg-zinc-200 active:scale-[0.98]"
                )}
              >
                {isLoading ? (
                  <>
                    <RefreshCcw className="w-4 h-4 animate-spin" />
                    Performing Audit...
                  </>
                ) : (
                  <>
                    <Activity className="w-4 h-4" />
                    Initialize Bias Scan
                  </>
                )}
              </button>
              <button
                id="clear-button"
                onClick={() => { setInputContent(""); setResult(null); setError(null); }}
                className="w-12 h-12 flex items-center justify-center rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700 transition-colors"
                title="Clear content"
              >
                <RefreshCcw className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-sm flex gap-3"
              >
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <p>{error}</p>
              </motion.div>
            )}
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2 lg:justify-end">
                Audit Report
                <Zap className="w-5 h-5 text-zinc-500" />
              </h2>
              <p className="text-zinc-500 text-sm leading-relaxed lg:text-right">
                Analysis of detected bias, risk metrics, and recommended remediation steps.
              </p>
            </div>

            <div id="results-display" className="min-h-[500px] lg:min-h-0 bg-transparent rounded-xl border border-zinc-800 overflow-hidden relative">
              <AnimatePresence mode="wait">
                {!result && !isLoading && (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center"
                  >
                    <div className="w-16 h-16 rounded-full border-2 border-dashed border-zinc-800 flex items-center justify-center mb-4">
                      <Search className="w-6 h-6 text-zinc-700" />
                    </div>
                    <p className="text-zinc-600 font-mono text-xs uppercase tracking-widest leading-loose">
                      System Idle<br />Awaiting Input Data
                    </p>
                  </motion.div>
                )}

                {isLoading && (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col items-center justify-center p-8 bg-[#050505]/60 backdrop-blur-sm z-20"
                  >
                    <div className="w-12 h-12 border-t-2 border-zinc-100 rounded-full animate-spin mb-4" />
                    <div className="space-y-1 text-center">
                      <p className="text-white font-bold uppercase tracking-tighter text-lg italic">Scanning Patterns</p>
                      <p className="text-zinc-600 font-mono text-[10px] uppercase tracking-widest animate-pulse italic">Applying Counterfactual Swaps</p>
                    </div>
                  </motion.div>
                )}

                {result && (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-6 space-y-8"
                  >
                    {/* Score Header */}
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className={cn(
                          "px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-widest border inline-block mb-2",
                          getStatusColor(result.audit_summary.status)
                        )}>
                          {result.audit_summary.status}
                        </div>
                        <h3 className="text-zinc-400 text-xs font-mono uppercase tracking-widest">Risk Level</h3>
                        <div id="score-display" className="text-5xl font-mono font-bold text-white tracking-tighter">
                          {result.audit_summary.risk_score}
                          <span className="text-zinc-700 text-2xl">/100</span>
                        </div>
                      </div>
                      <div className="w-12 h-12 rounded-full border border-zinc-800 flex items-center justify-center">
                        {result.audit_summary.status === "Safe" ? (
                          <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                        ) : result.audit_summary.status === "Warning" ? (
                          <AlertTriangle className="w-6 h-6 text-amber-500" />
                        ) : (
                          <ShieldAlert className="w-6 h-6 text-rose-500" />
                        )}
                      </div>
                    </div>

                    {/* Breakdown Card */}
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-zinc-500">
                          <Layers className="w-4 h-4" />
                          <h4 className="text-[10px] font-bold uppercase tracking-widest">Flagged Proxy Variables</h4>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {result.technical_breakdown.flagged_proxies.length > 0 ? (
                            result.technical_breakdown.flagged_proxies.map((proxy, i) => (
                              <span key={i} className="px-2 py-1 bg-zinc-900 border border-zinc-800 rounded-md text-[11px] font-mono text-zinc-400">
                                {proxy}
                              </span>
                            ))
                          ) : (
                            <span className="text-zinc-600 italic text-xs">No specific proxies flagged.</span>
                          )}
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 space-y-3">
                        <div className="flex items-center gap-2 text-zinc-500">
                          <ArrowRight className="w-4 h-4" />
                          <h4 className="text-[10px] font-bold uppercase tracking-widest">Resolution Steps</h4>
                        </div>
                        <p className="text-zinc-100 text-sm font-medium leading-relaxed">
                          {result.resolution.fix_action}
                        </p>
                        <div className="pt-3 border-t border-zinc-800/50">
                          <p className="text-zinc-500 text-xs leading-relaxed italic">
                            "{result.resolution.simplified_explanation}"
                          </p>
                        </div>
                      </div>

                      {result.technical_breakdown.edge_case_notes && (
                        <div className="flex gap-3 text-zinc-600 italic text-xs leading-normal">
                          <Info className="w-4 h-4 shrink-0 opacity-50" />
                          <p>{result.technical_breakdown.edge_case_notes}</p>
                        </div>
                      ) }
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Verification Footer */}
            <div className="p-4 rounded-xl border border-zinc-800/30 flex items-center gap-3">
              <Lock className="w-4 h-4 text-zinc-700" />
              <p className="text-[10px] text-zinc-600 font-mono leading-none tracking-tight">
                COMPLIANCE CHECK: ARTICLE 22 GDPR / AI ACT COMPLIANT SCANNER
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 border-t border-zinc-800/50 py-8 mt-12 bg-[#050505]/50">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-mono text-zinc-600 uppercase tracking-widest">
          <p>© 2026 EquiLens System Intelligence. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-zinc-400 transition-colors">Documentation</a>
            <a href="#" className="hover:text-zinc-400 transition-colors">Ethics Guidelines</a>
            <a href="#" className="hover:text-zinc-400 transition-colors">API Keys</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
