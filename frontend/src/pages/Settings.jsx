import React, { useState } from "react";

export default function Settings() {
  const [webhookUrl, setWebhookUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const backendUrl = import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:5000";
  const webhookEndpoint = `${backendUrl}/api/webhook/exotel`;

  const copy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: "#f1f5f9", margin: 0 }}>Settings</h1>
        <p style={{ color: "#64748b", fontSize: 13, marginTop: 4 }}>Configure Exotel integration and system settings</p>
      </div>

      {/* Exotel Webhook */}
      <div style={{ background: "#1e293b", borderRadius: 14, border: "1px solid #334155", padding: 24, marginBottom: 20 }}>
        <h3 style={{ margin: "0 0 6px", color: "#f1f5f9", fontSize: 15, fontWeight: 600 }}>⚡ Exotel Webhook Configuration</h3>
        <p style={{ color: "#64748b", fontSize: 13, margin: "0 0 20px" }}>Set this URL in your Exotel dashboard to enable real-time call tracking</p>

        <div style={{ background: "#0f172a", borderRadius: 10, padding: 16, marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <code style={{ color: "#0ea5e9", fontSize: 13, wordBreak: "break-all" }}>{webhookEndpoint}</code>
          <button onClick={() => copy(webhookEndpoint)} style={{ padding: "6px 14px", background: copied ? "rgba(34,197,94,0.15)" : "rgba(14,165,233,0.15)", color: copied ? "#22c55e" : "#0ea5e9", border: `1px solid ${copied ? "rgba(34,197,94,0.3)" : "rgba(14,165,233,0.3)"}`, borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" }}>
            {copied ? "✓ Copied!" : "Copy"}
          </button>
        </div>

        <div style={{ background: "#0f172a", borderRadius: 10, padding: 18 }}>
          <p style={{ margin: "0 0 14px", fontSize: 13, fontWeight: 600, color: "#94a3b8" }}>Setup Steps:</p>
          {[
            "Login to my.exotel.com",
            "Go to Apps → krct61 Landing Flow → Edit",
            "Drag 'Passthru' block into the flow",
            `Paste webhook URL: ${webhookEndpoint}`,
            "Save the flow",
            "Every call to your ExoPhone will now be tracked in real-time"
          ].map((step, i) => (
            <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "flex-start" }}>
              <span style={{ width: 22, height: 22, borderRadius: "50%", background: "rgba(14,165,233,0.15)", color: "#0ea5e9", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
              <span style={{ fontSize: 13, color: "#64748b", lineHeight: 1.5 }}>{step}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Demo Credentials */}
      <div style={{ background: "#1e293b", borderRadius: 14, border: "1px solid #334155", padding: 24, marginBottom: 20 }}>
        <h3 style={{ margin: "0 0 16px", color: "#f1f5f9", fontSize: 15, fontWeight: 600 }}>🔑 Demo Credentials</h3>
        {[
          { role: "Admin", email: "admin@dbm.com", pass: "admin123", color: "#ef4444" },
          { role: "Meta Worker", email: "meta@dbm.com", pass: "meta123", color: "#f59e0b" },
          { role: "Telecaller", email: "ID: TC001 | Number: 09513886363", pass: "ravi123", color: "#0ea5e9" },
        ].map(c => (
          <div key={c.role} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "#0f172a", borderRadius: 10, marginBottom: 10 }}>
            <div>
              <span style={{ background: `${c.color}22`, color: c.color, padding: "2px 10px", borderRadius: 5, fontSize: 11, fontWeight: 600, marginRight: 10 }}>{c.role}</span>
              <span style={{ fontSize: 13, color: "#94a3b8" }}>{c.email}</span>
            </div>
            <span style={{ fontSize: 13, color: "#64748b", fontFamily: "monospace" }}>{c.pass}</span>
          </div>
        ))}
      </div>

      {/* API Info */}
      <div style={{ background: "#1e293b", borderRadius: 14, border: "1px solid #334155", padding: 24 }}>
        <h3 style={{ margin: "0 0 16px", color: "#f1f5f9", fontSize: 15, fontWeight: 600 }}>🔌 API Endpoints</h3>
        {[
          { method: "POST", path: "/api/auth/login", desc: "Login" },
          { method: "GET", path: "/api/calls", desc: "Get call logs" },
          { method: "GET", path: "/api/calls/stats", desc: "Call statistics" },
          { method: "GET", path: "/api/calls/recordings", desc: "Get recordings (Admin)" },
          { method: "POST", path: "/api/webhook/exotel", desc: "Exotel webhook (real-time)" },
          { method: "GET", path: "/api/leads", desc: "Get leads" },
          { method: "GET", path: "/api/reports/daily", desc: "Daily report" },
          { method: "GET", path: "/api/reports/weekly", desc: "Weekly report" },
          { method: "GET", path: "/api/reports/monthly", desc: "Monthly report" },
        ].map(e => (
          <div key={e.path} style={{ display: "flex", gap: 12, alignItems: "center", padding: "8px 0", borderBottom: "1px solid #1a2640" }}>
            <span style={{ background: e.method === "POST" ? "rgba(245,158,11,0.15)" : "rgba(14,165,233,0.15)", color: e.method === "POST" ? "#f59e0b" : "#0ea5e9", padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 700, minWidth: 46, textAlign: "center" }}>{e.method}</span>
            <code style={{ color: "#94a3b8", fontSize: 12, flex: 1 }}>{e.path}</code>
            <span style={{ fontSize: 12, color: "#475569" }}>{e.desc}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
