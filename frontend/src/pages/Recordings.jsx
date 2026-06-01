// Recordings.jsx
import React, { useState, useEffect } from "react";
import api from "../services/api";

export default function Recordings() {
  const [recordings, setRecordings] = useState([]);
  useEffect(() => { api.get("/calls/recordings").then(d => d.ok && setRecordings(d.recordings)); }, []);
  const fmt = s => s ? `${Math.floor(s/60)}m ${s%60}s` : "—";
  const fmtTime = d => d ? new Date(d).toLocaleString("en-IN") : "—";
  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: "#f1f5f9", margin: 0 }}>Call Recordings</h1>
        <p style={{ color: "#64748b", fontSize: 13, marginTop: 4 }}>Admin-only access to call recordings</p>
      </div>
      <div style={{ background: "#1e293b", borderRadius: 14, border: "1px solid #334155", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead><tr style={{ background: "#0f172a" }}>
            {["Telecaller", "Customer", "Duration", "Date", "Recording"].map(h => (
              <th key={h} style={{ padding: "11px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "#475569", borderBottom: "1px solid #334155" }}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {recordings.length === 0 && <tr><td colSpan={5} style={{ padding: 40, textAlign: "center", color: "#475569" }}>
              <div style={{ fontSize: 36, marginBottom: 10 }}>🎙️</div>
              No recordings yet. Enable recording in Exotel dashboard.
            </td></tr>}
            {recordings.map((r, i) => (
              <tr key={r._id} style={{ borderBottom: i < recordings.length - 1 ? "1px solid #1a2640" : "none" }}>
                <td style={{ padding: "12px 16px", color: "#e2e8f0", fontWeight: 500 }}>{r.telecallerName}</td>
                <td style={{ padding: "12px 16px", fontFamily: "monospace", color: "#94a3b8", fontSize: 12 }}>{r.customerNumber}</td>
                <td style={{ padding: "12px 16px", color: "#94a3b8" }}>{fmt(r.duration)}</td>
                <td style={{ padding: "12px 16px", color: "#64748b", fontSize: 12 }}>{fmtTime(r.createdAt)}</td>
                <td style={{ padding: "12px 16px" }}>
                  <a href={r.recordingUrl} target="_blank" rel="noreferrer" style={{ background: "rgba(168,85,247,0.15)", color: "#a855f7", padding: "5px 12px", borderRadius: 6, fontSize: 12, fontWeight: 600, textDecoration: "none", border: "1px solid rgba(168,85,247,0.3)" }}>▶ Play</a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
