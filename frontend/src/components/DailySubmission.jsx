import React, { useState, useEffect, useCallback } from "react";
import api from "../services/api";
import { useAuth } from "../App";

const NO_LEADS_REASONS = [
  "No client requirements received",
  "Lead database unavailable",
  "System issue",
  "Holiday",
  "No suitable candidates available",
  "Other"
];

export default function DailySubmission({ onSubmitted }) {
  const { user } = useAuth();
  const [telecallers, setTelecallers] = useState([]);
  const [rows, setRows] = useState([]);
  const [noLeadsReason, setNoLeadsReason] = useState("");
  const [customReason, setCustomReason] = useState("");
  const [totalLeads, setTotalLeads] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/daily-submission/telecallers").then(d => {
      if (d.ok) {
        setTelecallers(d.telecallers);
        setRows(d.telecallers.map(t => ({ telecallerId: t._id, telecallerName: t.name, leadsAssigned: 0, remarks: "" })));
      }
    });
  }, []);

  useEffect(() => {
    const total = rows.reduce((sum, r) => sum + (parseInt(r.leadsAssigned) || 0), 0);
    setTotalLeads(total);
  }, [rows]);

  const updateRow = (idx, field, val) => {
    setRows(r => r.map((row, i) => i === idx ? { ...row, [field]: val } : row));
  };

  const submit = async () => {
    setError("");
    const finalReason = noLeadsReason === "Other" ? customReason : noLeadsReason;
    if (totalLeads === 0 && !finalReason.trim()) {
      return setError("You must provide a reason if no leads were assigned today");
    }
    setSubmitting(true);
    const res = await api.post("/daily-submission/submit", {
      submissions: rows.filter(r => r.leadsAssigned > 0 || r.remarks),
      noLeadsReason: totalLeads === 0 ? finalReason : null
    });
    if (res.ok) { if (onSubmitted) onSubmitted(); }
    else setError(res.error);
    setSubmitting(false);
  };

  return (
    <div style={{ background:"#0d1526", borderRadius:16, border:"1px solid rgba(245,158,11,0.3)", padding:28 }}>
      <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:20 }}>
        <div style={{ width:44, height:44, borderRadius:12, background:"rgba(245,158,11,0.15)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>📋</div>
        <div>
          <h2 style={{ margin:0, fontSize:18, fontWeight:700, color:"#f1f5f9" }}>Daily Lead Submission</h2>
          <p style={{ margin:0, fontSize:13, color:"#f59e0b" }}>Required before logout — {new Date().toLocaleDateString("en-IN", { weekday:"long", day:"2-digit", month:"long" })}</p>
        </div>
      </div>

      {error && <div style={{ background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.2)", borderRadius:8, padding:"10px 14px", marginBottom:16, color:"#f87171", fontSize:13 }}>⚠️ {error}</div>}

      <div style={{ background:"rgba(0,0,0,0.3)", borderRadius:12, overflow:"hidden", marginBottom:20 }}>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead>
            <tr style={{ background:"rgba(0,0,0,0.4)" }}>
              {["Telecaller","Employee ID","Leads Assigned","Remarks"].map(h => (
                <th key={h} style={{ padding:"10px 14px", textAlign:"left", fontSize:11, fontWeight:600, color:"#475569", borderBottom:"1px solid rgba(255,255,255,0.04)", textTransform:"uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {telecallers.length === 0 && <tr><td colSpan={4} style={{ padding:24, textAlign:"center", color:"#334155" }}>No telecallers found</td></tr>}
            {rows.map((row, i) => (
              <tr key={row.telecallerId} style={{ borderBottom: i < rows.length-1 ? "1px solid rgba(255,255,255,0.03)" : "none" }}>
                <td style={{ padding:"10px 14px", color:"#e2e8f0", fontWeight:500 }}>{row.telecallerName}</td>
                <td style={{ padding:"10px 14px", color:"#0ea5e9", fontFamily:"monospace", fontSize:12 }}>{telecallers[i]?.employeeId}</td>
                <td style={{ padding:"10px 14px", width:120 }}>
                  <input type="number" min="0" value={row.leadsAssigned} onChange={e => updateRow(i, "leadsAssigned", e.target.value)}
                    style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0", width:"80px", padding:"6px 10px", borderRadius:6, textAlign:"center" }} />
                </td>
                <td style={{ padding:"10px 14px" }}>
                  <input value={row.remarks} onChange={e => updateRow(i, "remarks", e.target.value)} placeholder="Optional remarks..."
                    style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0", width:"100%", boxSizing:"border-box" }} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20, padding:"12px 16px", background:"rgba(14,165,233,0.05)", borderRadius:10, border:"1px solid rgba(14,165,233,0.1)" }}>
        <span style={{ color:"#94a3b8", fontSize:14 }}>Total Leads Assigned Today:</span>
        <span style={{ fontSize:24, fontWeight:700, color: totalLeads > 0 ? "#22c55e" : "#f59e0b" }}>{totalLeads}</span>
      </div>

      {totalLeads === 0 && (
        <div style={{ marginBottom:20 }}>
          <label style={{ fontSize:13, color:"#f59e0b", display:"block", marginBottom:8, fontWeight:600 }}>⚠️ No leads assigned — Reason is mandatory *</label>
          <select value={noLeadsReason} onChange={e => setNoLeadsReason(e.target.value)}
            style={{ background:"#0a0f1e", border:"1px solid rgba(245,158,11,0.3)", color:"#e2e8f0", width:"100%", marginBottom:8 }}>
            <option value="">Select reason...</option>
            {NO_LEADS_REASONS.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
          {noLeadsReason === "Other" && (
            <textarea value={customReason} onChange={e => setCustomReason(e.target.value)} rows={2}
              placeholder="Describe the reason..."
              style={{ background:"#0a0f1e", border:"1px solid rgba(245,158,11,0.3)", color:"#e2e8f0", width:"100%", boxSizing:"border-box", resize:"vertical" }} />
          )}
        </div>
      )}

      <button onClick={submit} disabled={submitting} style={{ width:"100%", padding:"13px", background: submitting ? "#1e293b" : "linear-gradient(135deg, #f59e0b, #d97706)", color:"#fff", border:"none", borderRadius:10, fontWeight:700, fontSize:15, cursor: submitting ? "not-allowed" : "pointer" }}>
        {submitting ? "Submitting..." : "✅ Submit Daily Report & Enable Logout"}
      </button>
    </div>
  );
}
