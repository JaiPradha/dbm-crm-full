import React, { useState } from "react";
import api from "../services/api";

export default function Reports() {
  const [period, setPeriod] = useState("daily");
  const [report, setReport] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);

  const generate = async () => {
    setLoading(true);
    const res = await api.get(`/reports/${period}`);
    if (res.ok) { setReport(res.report); setGenerated(true); }
    setLoading(false);
  };

  const exportCSV = () => {
    const headers = ["Name", "Employee ID", "Company Number", "Total", "Answered", "Missed", "Rejected", "Talk Time (min)", "Productivity %"];
    const rows = report.map(r => [r.name, r.employeeId, r.companyNumber, r.total, r.answered, r.missed, r.rejected, Math.floor(r.totalDuration/60), r.productivity]);
    const csv = [headers, ...rows].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `dbm_report_${period}_${new Date().toISOString().split("T")[0]}.csv`; a.click();
  };

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: "#f1f5f9", margin: 0 }}>Reports & Analytics</h1>
        <p style={{ color: "#64748b", fontSize: 13, marginTop: 4 }}>Generate and export telecaller performance reports</p>
      </div>

      <div style={{ background: "#1e293b", borderRadius: 12, border: "1px solid #334155", padding: 20, marginBottom: 20, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <div>
          <label style={{ fontSize: 12, color: "#64748b", display: "block", marginBottom: 5 }}>Report Period</label>
          <select value={period} onChange={e => setPeriod(e.target.value)} style={{ width: 160 }}>
            <option value="daily">Daily (Today)</option>
            <option value="weekly">Weekly (Last 7 days)</option>
            <option value="monthly">Monthly (This month)</option>
          </select>
        </div>
        <button onClick={generate} disabled={loading} style={{ padding: "10px 24px", background: "linear-gradient(135deg, #0ea5e9, #0284c7)", color: "#fff", border: "none", borderRadius: 8, fontWeight: 600, marginTop: 18 }}>
          {loading ? "Generating..." : "Generate Report"}
        </button>
        {generated && report.length > 0 && (
          <button onClick={exportCSV} style={{ padding: "10px 20px", background: "rgba(34,197,94,0.15)", color: "#22c55e", border: "1px solid rgba(34,197,94,0.3)", borderRadius: 8, fontWeight: 600, marginTop: 18, fontSize: 13 }}>
            ⬇ Export CSV
          </button>
        )}
      </div>

      {generated && (
        <div style={{ background: "#1e293b", borderRadius: 14, border: "1px solid #334155", overflow: "hidden" }}>
          <div style={{ padding: "14px 18px", borderBottom: "1px solid #334155", display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "#f1f5f9", fontWeight: 600, fontSize: 14 }}>{period.charAt(0).toUpperCase() + period.slice(1)} Report</span>
            <span style={{ color: "#64748b", fontSize: 12 }}>{report.length} telecallers</span>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead><tr style={{ background: "#0f172a" }}>
                {["Name", "ID", "Company #", "Total", "Answered", "Missed", "Rejected", "Talk Time", "Productivity"].map(h => (
                  <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "#475569", borderBottom: "1px solid #334155" }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {report.length === 0 && <tr><td colSpan={9} style={{ padding: 32, textAlign: "center", color: "#475569" }}>No data for this period</td></tr>}
                {report.map((r, i) => (
                  <tr key={i} style={{ borderBottom: i < report.length - 1 ? "1px solid #1a2640" : "none" }}>
                    <td style={{ padding: "12px 14px", fontWeight: 500, color: "#e2e8f0" }}>{r.name}</td>
                    <td style={{ padding: "12px 14px", color: "#64748b", fontFamily: "monospace" }}>{r.employeeId}</td>
                    <td style={{ padding: "12px 14px", color: "#64748b", fontFamily: "monospace", fontSize: 12 }}>{r.companyNumber || "—"}</td>
                    <td style={{ padding: "12px 14px", color: "#0ea5e9", fontWeight: 600 }}>{r.total}</td>
                    <td style={{ padding: "12px 14px", color: "#22c55e", fontWeight: 600 }}>{r.answered}</td>
                    <td style={{ padding: "12px 14px", color: "#ef4444" }}>{r.missed}</td>
                    <td style={{ padding: "12px 14px", color: "#f59e0b" }}>{r.rejected}</td>
                    <td style={{ padding: "12px 14px", color: "#94a3b8" }}>{Math.floor(r.totalDuration/60)}m</td>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ flex: 1, height: 6, background: "#334155", borderRadius: 3 }}>
                          <div style={{ width: `${r.productivity}%`, height: "100%", background: r.productivity >= 70 ? "#22c55e" : r.productivity >= 40 ? "#f59e0b" : "#ef4444", borderRadius: 3 }} />
                        </div>
                        <span style={{ fontSize: 12, color: "#94a3b8", minWidth: 30 }}>{r.productivity}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
