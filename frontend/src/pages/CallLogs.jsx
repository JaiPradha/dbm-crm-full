import React, { useState, useEffect, useCallback } from "react";
import api from "../services/api";
import { useAuth } from "../App";

const STATUS_COLORS = {
  answered: { bg: "rgba(34,197,94,0.1)", color: "#22c55e", dot: "#22c55e" },
  missed: { bg: "rgba(239,68,68,0.1)", color: "#ef4444", dot: "#ef4444" },
  rejected: { bg: "rgba(245,158,11,0.1)", color: "#f59e0b", dot: "#f59e0b" },
  busy: { bg: "rgba(168,85,247,0.1)", color: "#a855f7", dot: "#a855f7" },
  unknown: { bg: "rgba(100,116,139,0.1)", color: "#94a3b8", dot: "#64748b" },
};

function Badge({ status }) {
  const s = STATUS_COLORS[status] || STATUS_COLORS.unknown;
  return (
    <span style={{ background: s.bg, color: s.color, borderRadius: 6, padding: "3px 10px", fontSize: 11, fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 4 }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.dot }} />{status}
    </span>
  );
}

function fmt(s) { if (!s) return "—"; return `${Math.floor(s/60)}m ${s%60}s`; }
function fmtTime(d) { if (!d) return "—"; return new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); }

export default function CallLogs() {
  const { user } = useAuth();
  const [calls, setCalls] = useState([]);
  const [stats, setStats] = useState({});
  const [telecallers, setTelecallers] = useState([]);
  const [filters, setFilters] = useState({ search: "", status: "", telecallerId: "", startDate: "", endDate: "" });
  const [loading, setLoading] = useState(false);

  const fetchCalls = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.status) params.append("status", filters.status);
    if (filters.telecallerId) params.append("telecallerId", filters.telecallerId);
    if (filters.startDate) params.append("startDate", filters.startDate);
    if (filters.endDate) params.append("endDate", filters.endDate);
    const [callsRes, statsRes] = await Promise.all([
      api.get(`/calls?${params}`),
      api.get(`/calls/stats?${params}`)
    ]);
    if (callsRes.ok) setCalls(callsRes.calls);
    if (statsRes.ok) setStats(statsRes.stats);
    setLoading(false);
  }, [filters]);

  useEffect(() => { fetchCalls(); }, [fetchCalls]);
  useEffect(() => {
    if (user.role === "admin") api.get("/users/telecallers").then(d => d.ok && setTelecallers(d.users));
  }, []);

  const filtered = calls.filter(c => {
    if (!filters.search) return true;
    const q = filters.search.toLowerCase();
    return c.telecallerName?.toLowerCase().includes(q) || c.customerNumber?.includes(q);
  });

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: "#f1f5f9", margin: 0 }}>Call Logs</h1>
        <p style={{ color: "#64748b", fontSize: 13, marginTop: 4 }}>Real-time call tracking from Exotel</p>
      </div>

      {/* Stats */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 20 }}>
        {[
          { l: "Total", v: stats.total || 0, c: "#0ea5e9" },
          { l: "Answered", v: stats.answered || 0, c: "#22c55e" },
          { l: "Missed", v: stats.missed || 0, c: "#ef4444" },
          { l: "Rejected", v: stats.rejected || 0, c: "#f59e0b" },
          { l: "Recordings", v: stats.withRecording || 0, c: "#a855f7" },
        ].map(s => (
          <div key={s.l} style={{ background: "#1e293b", borderRadius: 10, border: "1px solid #334155", padding: "14px 18px", flex: 1, minWidth: 100 }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: s.c }}>{s.v}</div>
            <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>{s.l}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ background: "#1e293b", borderRadius: 12, border: "1px solid #334155", padding: 16, marginBottom: 16, display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end" }}>
        <input value={filters.search} onChange={e => setFilters(f => ({ ...f, search: e.target.value }))} placeholder="🔍 Search name or number..." style={{ flex: 1, minWidth: 180 }} />
        {user.role === "admin" && (
          <select value={filters.telecallerId} onChange={e => setFilters(f => ({ ...f, telecallerId: e.target.value }))} style={{ minWidth: 160 }}>
            <option value="">All Telecallers</option>
            {telecallers.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
          </select>
        )}
        <select value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))} style={{ minWidth: 130 }}>
          <option value="">All Status</option>
          {["answered", "missed", "rejected", "busy", "unknown"].map(s => <option key={s} value={s} style={{ textTransform: "capitalize" }}>{s}</option>)}
        </select>
        <input type="date" value={filters.startDate} onChange={e => setFilters(f => ({ ...f, startDate: e.target.value }))} style={{ width: 140 }} />
        <input type="date" value={filters.endDate} onChange={e => setFilters(f => ({ ...f, endDate: e.target.value }))} style={{ width: 140 }} />
        <button onClick={fetchCalls} style={{ padding: "8px 16px", background: "#0ea5e9", color: "#fff", border: "none", borderRadius: 8, fontWeight: 600, fontSize: 13 }}>🔄 Refresh</button>
        <button onClick={() => setFilters({ search: "", status: "", telecallerId: "", startDate: "", endDate: "" })} style={{ padding: "8px 14px", background: "#334155", color: "#94a3b8", border: "none", borderRadius: 8, fontSize: 13 }}>Clear</button>
      </div>

      {/* Table */}
      <div style={{ background: "#1e293b", borderRadius: 14, border: "1px solid #334155", overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#0f172a" }}>
                {["Telecaller", "Customer Number", "Company Number", "Type", "Status", "Duration", "Time", "Recording"].map(h => (
                  <th key={h} style={{ padding: "11px 14px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "#475569", borderBottom: "1px solid #334155", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={8} style={{ padding: 32, textAlign: "center", color: "#475569" }}>Loading...</td></tr>}
              {!loading && filtered.length === 0 && (
                <tr><td colSpan={8} style={{ padding: 48, textAlign: "center" }}>
                  <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
                  <div style={{ color: "#475569", fontSize: 14 }}>No call logs found</div>
                  <div style={{ color: "#334155", fontSize: 12, marginTop: 6 }}>Calls will appear here after Exotel webhook is configured</div>
                </td></tr>
              )}
              {filtered.map((c, i) => (
                <tr key={c._id} style={{ borderBottom: i < filtered.length - 1 ? "1px solid #1a2640" : "none" }}>
                  <td style={{ padding: "12px 14px" }}>
                    <div style={{ fontWeight: 500, color: "#e2e8f0" }}>{c.telecallerName || "Unknown"}</div>
                    {c.telecallerId?.employeeId && <div style={{ fontSize: 11, color: "#475569" }}>{c.telecallerId.employeeId}</div>}
                  </td>
                  <td style={{ padding: "12px 14px", fontFamily: "monospace", color: "#94a3b8", fontSize: 12 }}>{c.customerNumber || "—"}</td>
                  <td style={{ padding: "12px 14px", fontFamily: "monospace", color: "#64748b", fontSize: 12 }}>{c.companyNumber || "—"}</td>
                  <td style={{ padding: "12px 14px" }}>
                    <span style={{ fontSize: 11, color: c.direction === "outbound" ? "#0ea5e9" : "#a855f7" }}>
                      {c.direction === "outbound" ? "⬆ Out" : "⬇ In"}
                    </span>
                  </td>
                  <td style={{ padding: "12px 14px" }}><Badge status={c.status} /></td>
                  <td style={{ padding: "12px 14px", color: "#94a3b8" }}>{fmt(c.duration)}</td>
                  <td style={{ padding: "12px 14px", color: "#64748b", fontSize: 12 }}>{fmtTime(c.createdAt)}</td>
                  <td style={{ padding: "12px 14px" }}>
                    {c.recordingUrl
                      ? <a href={c.recordingUrl} target="_blank" rel="noreferrer" style={{ background: "rgba(168,85,247,0.15)", color: "#a855f7", padding: "4px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600, textDecoration: "none", border: "1px solid rgba(168,85,247,0.3)" }}>▶ Play</a>
                      : <span style={{ color: "#334155", fontSize: 12 }}>—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p style={{ fontSize: 12, color: "#475569", marginTop: 10 }}>{filtered.length} records</p>
    </div>
  );
}
