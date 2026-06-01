import React, { useState, useEffect } from "react";
import api from "../services/api";
import { useAuth } from "../App";

export default function Leaves() {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ type: "leave", startDate: "", endDate: "", reason: "" });
  const [msg, setMsg] = useState("");

  const fetch = () => api.get("/leaves").then(d => d.ok && setLeaves(d.leaves));
  useEffect(() => { fetch(); }, []);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async () => {
    if (!form.startDate || !form.endDate || !form.reason) return;
    const res = await api.post("/leaves", form);
    if (res.ok) { setMsg("✅ Request submitted!"); setShowAdd(false); fetch(); setTimeout(() => setMsg(""), 3000); }
  };

  const updateStatus = async (id, status) => {
    await api.patch(`/leaves/${id}`, { status });
    fetch();
  };

  const fmtDate = d => d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";
  const statusColors = { pending: "#f59e0b", approved: "#22c55e", rejected: "#ef4444" };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: "#f1f5f9", margin: 0 }}>Leave & Work From Home</h1>
          <p style={{ color: "#64748b", fontSize: 13, marginTop: 4 }}>Request leave or work from home</p>
        </div>
        <button onClick={() => setShowAdd(true)} style={{ padding: "9px 18px", background: "linear-gradient(135deg, #0ea5e9, #0284c7)", color: "#fff", border: "none", borderRadius: 8, fontWeight: 600, fontSize: 13 }}>+ New Request</button>
      </div>

      {msg && <div style={{ background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)", borderRadius: 8, padding: "10px 14px", marginBottom: 14, color: "#86efac", fontSize: 13 }}>{msg}</div>}

      {showAdd && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 16 }}>
          <div style={{ background: "#1e293b", borderRadius: 16, border: "1px solid #334155", width: 440, padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
              <h3 style={{ margin: 0, color: "#f1f5f9", fontSize: 16 }}>New Request</h3>
              <button onClick={() => setShowAdd(false)} style={{ background: "none", border: "none", color: "#64748b", fontSize: 20, cursor: "pointer" }}>×</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div><label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>Request Type</label>
                <select value={form.type} onChange={set("type")}><option value="leave">Leave</option><option value="wfh">Work From Home</option></select>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div><label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>Start Date</label><input type="date" value={form.startDate} onChange={set("startDate")} /></div>
                <div><label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>End Date</label><input type="date" value={form.endDate} onChange={set("endDate")} /></div>
              </div>
              <div><label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>Reason *</label><textarea value={form.reason} onChange={set("reason")} rows={3} placeholder="Reason for leave..." style={{ resize: "vertical" }} /></div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 20, justifyContent: "flex-end" }}>
              <button onClick={() => setShowAdd(false)} style={{ padding: "9px 18px", background: "#334155", color: "#94a3b8", border: "none", borderRadius: 8 }}>Cancel</button>
              <button onClick={submit} style={{ padding: "9px 20px", background: "linear-gradient(135deg, #0ea5e9, #0284c7)", color: "#fff", border: "none", borderRadius: 8, fontWeight: 600 }}>Submit</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ background: "#1e293b", borderRadius: 14, border: "1px solid #334155", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead><tr style={{ background: "#0f172a" }}>
            {["Employee", "Type", "Start", "End", "Reason", "Status", user.role === "admin" ? "Actions" : null].filter(Boolean).map(h => (
              <th key={h} style={{ padding: "11px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "#475569", borderBottom: "1px solid #334155" }}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {leaves.length === 0 && <tr><td colSpan={7} style={{ padding: 32, textAlign: "center", color: "#475569" }}>No leave requests</td></tr>}
            {leaves.map((l, i) => (
              <tr key={l._id} style={{ borderBottom: i < leaves.length - 1 ? "1px solid #1a2640" : "none" }}>
                <td style={{ padding: "12px 16px", color: "#e2e8f0", fontWeight: 500 }}>{l.userId?.name || user.name}</td>
                <td style={{ padding: "12px 16px" }}>
                  <span style={{ background: l.type === "wfh" ? "rgba(14,165,233,0.1)" : "rgba(168,85,247,0.1)", color: l.type === "wfh" ? "#0ea5e9" : "#a855f7", padding: "3px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600, textTransform: "uppercase" }}>{l.type}</span>
                </td>
                <td style={{ padding: "12px 16px", color: "#94a3b8", fontSize: 12 }}>{fmtDate(l.startDate)}</td>
                <td style={{ padding: "12px 16px", color: "#94a3b8", fontSize: 12 }}>{fmtDate(l.endDate)}</td>
                <td style={{ padding: "12px 16px", color: "#64748b", maxWidth: 200 }}><div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.reason}</div></td>
                <td style={{ padding: "12px 16px" }}>
                  <span style={{ background: `${statusColors[l.status]}22`, color: statusColors[l.status], padding: "3px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600, textTransform: "capitalize" }}>● {l.status}</span>
                </td>
                {user.role === "admin" && (
                  <td style={{ padding: "12px 16px" }}>
                    {l.status === "pending" && (
                      <div style={{ display: "flex", gap: 6 }}>
                        <button onClick={() => updateStatus(l._id, "approved")} style={{ padding: "4px 12px", background: "rgba(34,197,94,0.1)", color: "#22c55e", border: "1px solid rgba(34,197,94,0.3)", borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>✓ Approve</button>
                        <button onClick={() => updateStatus(l._id, "rejected")} style={{ padding: "4px 12px", background: "rgba(239,68,68,0.1)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>✕ Reject</button>
                      </div>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
