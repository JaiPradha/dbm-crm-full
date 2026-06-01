import React, { useState, useEffect } from "react";
import api from "../services/api";
import { useAuth } from "../App";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

function StatCard({ label, value, icon, color, bg }) {
  return (
    <div style={{ background: "#1e293b", borderRadius: 12, border: "1px solid #334155", padding: "18px 20px", flex: 1, minWidth: 140 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <p style={{ margin: "0 0 8px", fontSize: 12, color: "#64748b", fontWeight: 500 }}>{label}</p>
          <p style={{ margin: 0, fontSize: 28, fontWeight: 700, color }}>{value}</p>
        </div>
        <div style={{ width: 42, height: 42, borderRadius: 10, background: bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{icon}</div>
      </div>
    </div>
  );
}

const STATUS_COLORS = {
  answered: { bg: "#dcfce7", color: "#15803d", dot: "#22c55e" },
  missed: { bg: "#fee2e2", color: "#dc2626", dot: "#ef4444" },
  rejected: { bg: "#fef3c7", color: "#d97706", dot: "#f59e0b" },
  busy: { bg: "#f3e8ff", color: "#7c3aed", dot: "#a855f7" },
  unknown: { bg: "#1e293b", color: "#94a3b8", dot: "#64748b" },
};

function StatusBadge({ status }) {
  const s = STATUS_COLORS[status] || STATUS_COLORS.unknown;
  return (
    <span style={{ background: s.bg, color: s.color, borderRadius: 6, padding: "3px 10px", fontSize: 11, fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 4 }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.dot }} />
      {status}
    </span>
  );
}

function formatDur(s) { if (!s) return "—"; return `${Math.floor(s/60)}m ${s%60}s`; }
function formatTime(d) { if (!d) return "—"; return new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }); }

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, answered: 0, missed: 0, rejected: 0, withRecording: 0, todayCalls: 0 });
  const [calls, setCalls] = useState([]);
  const [leadStats, setLeadStats] = useState({ total: 0, assigned: 0, converted: 0, pending: 0 });

  useEffect(() => {
    api.get("/calls/stats").then(d => d.ok && setStats(d.stats));
    api.get("/calls?limit=8").then(d => d.ok && setCalls(d.calls));
    if (user.role !== "telecaller") api.get("/leads/stats").then(d => d.ok && setLeadStats(d.stats));
  }, []);

  const chartData = [
    { name: "Mon", calls: 12 }, { name: "Tue", calls: 19 }, { name: "Wed", calls: 15 },
    { name: "Thu", calls: 22 }, { name: "Fri", calls: 18 }, { name: "Sat", calls: 8 }, { name: "Sun", calls: 5 },
  ];

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: "#f1f5f9", margin: 0 }}>Welcome back, {user?.name?.split(" ")[0]} 👋</h1>
        <p style={{ color: "#64748b", fontSize: 13, marginTop: 4 }}>Here's what's happening with your calls today.</p>
      </div>

      {/* Stats */}
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 24 }}>
        <StatCard label="Total Calls" value={stats.total} icon="📞" color="#0ea5e9" bg="rgba(14,165,233,0.1)" />
        <StatCard label="Answered" value={stats.answered} icon="✅" color="#22c55e" bg="rgba(34,197,94,0.1)" />
        <StatCard label="Missed" value={stats.missed} icon="❌" color="#ef4444" bg="rgba(239,68,68,0.1)" />
        <StatCard label="Today" value={stats.todayCalls} icon="📅" color="#f59e0b" bg="rgba(245,158,11,0.1)" />
        <StatCard label="Recordings" value={stats.withRecording} icon="🎙️" color="#a855f7" bg="rgba(168,85,247,0.1)" />
      </div>

      {user.role !== "telecaller" && (
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 24 }}>
          <StatCard label="Total Leads" value={leadStats.total} icon="🎯" color="#06b6d4" bg="rgba(6,182,212,0.1)" />
          <StatCard label="Assigned" value={leadStats.assigned} icon="👤" color="#8b5cf6" bg="rgba(139,92,246,0.1)" />
          <StatCard label="Converted" value={leadStats.converted} icon="🏆" color="#22c55e" bg="rgba(34,197,94,0.1)" />
          <StatCard label="Pending" value={leadStats.pending} icon="⏳" color="#f59e0b" bg="rgba(245,158,11,0.1)" />
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
        {/* Chart */}
        <div style={{ background: "#1e293b", borderRadius: 14, border: "1px solid #334155", padding: 20 }}>
          <h3 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 600, color: "#94a3b8" }}>Weekly Call Trend</h3>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="callGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 8, color: "#e2e8f0" }} />
              <Area type="monotone" dataKey="calls" stroke="#0ea5e9" fill="url(#callGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Quick Stats */}
        <div style={{ background: "#1e293b", borderRadius: 14, border: "1px solid #334155", padding: 20 }}>
          <h3 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 600, color: "#94a3b8" }}>Performance</h3>
          {[
            { label: "Answer Rate", value: stats.total ? `${Math.round((stats.answered/stats.total)*100)}%` : "0%", color: "#22c55e" },
            { label: "Miss Rate", value: stats.total ? `${Math.round((stats.missed/stats.total)*100)}%` : "0%", color: "#ef4444" },
            { label: "Recordings", value: stats.withRecording, color: "#a855f7" },
            { label: "Total Talk Time", value: stats.totalDuration ? `${Math.floor(stats.totalDuration/60)}m` : "0m", color: "#0ea5e9" },
          ].map(s => (
            <div key={s.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, padding: "10px 0", borderBottom: "1px solid #334155" }}>
              <span style={{ fontSize: 13, color: "#94a3b8" }}>{s.label}</span>
              <span style={{ fontSize: 16, fontWeight: 700, color: s.color }}>{s.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Calls */}
      <div style={{ background: "#1e293b", borderRadius: 14, border: "1px solid #334155", overflow: "hidden" }}>
        <div style={{ padding: "16px 20px", borderBottom: "1px solid #334155", display: "flex", justifyContent: "space-between" }}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: "#f1f5f9" }}>Recent Calls</h3>
          <span style={{ fontSize: 12, color: "#64748b" }}>{calls.length} records</span>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#0f172a" }}>
                {["Telecaller", "Customer", "Status", "Duration", "Time", "Recording"].map(h => (
                  <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "#475569", borderBottom: "1px solid #334155" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {calls.length === 0 && <tr><td colSpan={6} style={{ padding: 32, textAlign: "center", color: "#475569" }}>No calls yet</td></tr>}
              {calls.map((c, i) => (
                <tr key={c._id} style={{ borderBottom: i < calls.length - 1 ? "1px solid #1e293b" : "none" }}>
                  <td style={{ padding: "12px 16px", color: "#e2e8f0", fontWeight: 500 }}>{c.telecallerName || "Unknown"}</td>
                  <td style={{ padding: "12px 16px", color: "#94a3b8", fontFamily: "monospace", fontSize: 12 }}>{c.customerNumber || "—"}</td>
                  <td style={{ padding: "12px 16px" }}><StatusBadge status={c.status} /></td>
                  <td style={{ padding: "12px 16px", color: "#94a3b8" }}>{formatDur(c.duration)}</td>
                  <td style={{ padding: "12px 16px", color: "#64748b", fontSize: 12 }}>{formatTime(c.createdAt)}</td>
                  <td style={{ padding: "12px 16px" }}>
                    {c.recordingUrl
                      ? <a href={c.recordingUrl} target="_blank" rel="noreferrer" style={{ color: "#a855f7", fontSize: 12, fontWeight: 600, textDecoration: "none" }}>▶ Play</a>
                      : <span style={{ color: "#334155", fontSize: 12 }}>—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
