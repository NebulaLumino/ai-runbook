"use client";
import { useState } from "react";

const PROCEDURE_TYPES = ["Incident Response", "Postmortem Review", "Deployment Procedure", "Onboarding / Offboarding", "Database Maintenance", "Security Audit", "Capacity Planning"];

function renderMarkdown(text: string) {
  return text.split("\n").map((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("### ")) return <h3 key={i} className="text-lg font-bold text-white mt-6 mb-2">{trimmed.replace("### ","")}</h3>;
    if (trimmed.startsWith("## ")) return <h2 key={i} className="text-xl font-bold text-amber-300 mt-7 mb-3">{trimmed.replace("## ","")}</h2>;
    if (trimmed.startsWith("```")) return <div key={i} className="bg-slate-800 rounded p-3 my-2 text-xs text-green-400 font-mono overflow-x-auto">{trimmed}</div>;
    if (trimmed === "") return <div key={i} className="h-2" />;
    return <p key={i} className="text-slate-300 text-sm leading-relaxed mb-1">{trimmed}</p>;
  });
}

export default function Home() {
  const [systemName, setSystemName] = useState("");
  const [failureMode, setFailureMode] = useState("");
  const [procedureType, setProcedureType] = useState(PROCEDURE_TYPES[0]);
  const [stakeholders, setStakeholders] = useState("");
  const [escalationContacts, setEscalationContacts] = useState("");
  const [incidentNotes, setIncidentNotes] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const generate = async () => {
    if (!systemName.trim() || !failureMode.trim()) { setError("System name and failure mode are required."); return; }
    setLoading(true); setError(""); setResult(""); setDone(false);
    try {
      const res = await fetch("/api/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ systemName, failureMode, procedureType, stakeholders, escalationContacts, incidentNotes }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Generation failed."); return; }
      setResult(data.result); setDone(true);
    } catch { setError("Failed to connect."); }
    finally { setLoading(false); }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-orange-950">
      <header className="border-b border-white/10 sticky top-0 z-10 bg-slate-950/80 backdrop-blur">
        <div className="max-w-4xl mx-auto px-6 py-5 flex items-center gap-3">
          <span className="text-3xl">🔧</span>
          <div>
            <h1 className="text-xl font-bold text-white">AI Runbook Generator</h1>
            <p className="text-xs text-slate-400">Incident response · SRE · DeepSeek</p>
          </div>
        </div>
      </header>
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">System & Procedure Details</h2>
          <div><label className="block text-xs text-slate-400 mb-1">System Name</label>
            <input value={systemName} onChange={e => setSystemName(e.target.value)} placeholder="e.g., Payment Gateway, User Auth Service, API Gateway"
              className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 placeholder-slate-500" /></div>
          <div><label className="block text-xs text-slate-400 mb-1">Failure Mode / Issue</label>
            <input value={failureMode} onChange={e => setFailureMode(e.target.value)} placeholder="e.g., High latency on /checkout endpoint, Payment processing failures, Database connection pool exhausted"
              className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 placeholder-slate-500" /></div>
          <div><label className="block text-xs text-slate-400 mb-1">Procedure Type</label>
            <select value={procedureType} onChange={e => setProcedureType(e.target.value)}
              className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500">
              {PROCEDURE_TYPES.map(p => <option key={p}>{p}</option>)}</select></div>
          <div><label className="block text-xs text-slate-400 mb-1">Key Stakeholders</label>
          <input value={stakeholders} onChange={e => setStakeholders(e.target.value)} placeholder="e.g., Engineering, SRE, Product, Finance"
            className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 placeholder-slate-500" /></div>
          <div><label className="block text-xs text-slate-400 mb-1">Escalation Contacts</label>
          <input value={escalationContacts} onChange={e => setEscalationContacts(e.target.value)}
            placeholder="e.g., On-call → Team Lead → VP Eng → CTO"
            className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 placeholder-slate-500" /></div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button onClick={generate} disabled={loading}
            className="w-full bg-orange-600 hover:bg-orange-500 disabled:bg-orange-800 text-white font-semibold py-3 rounded-xl transition-colors text-sm">
            {loading ? "⚙️ Generating Runbook..." : "🔧 Generate Runbook"}</button>
        </div>
        {done && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Generated Runbook</h2>
              <button onClick={() => navigator.clipboard.writeText(result)}
                className="text-xs text-orange-400 hover:text-orange-300 border border-orange-500/30 px-3 py-1 rounded-lg">📋 Copy</button>
            </div>
            <div className="space-y-1">{renderMarkdown(result)}</div>
          </div>)}
      </div>
    </main>
  );
}
