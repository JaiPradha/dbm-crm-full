import React, { useState, useEffect } from "react";
import api from "../services/api";

const STATUS_COLORS = {
  new: "#0ea5e9", assigned: "#f59e0b", called: "#8b5cf6",
  converted: "#22c55e", not_interested: "#ef4444", follow_up: "#f97316"
};

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [telecallers, setTelecallers] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", source: "meta", campaign: "", notes: "" });
  const [filters, setFilters] = useState({ search: "", status: "", source: "" });
  const [success, setSuccess] = useState("");

  const fetch = () => api.get("/leads").then(d => d.ok && setLeads(d.leads));
  useEffect(() => {
    fetch();
    api.get("/users/telecallers").then(d => d.ok && setTelecallers(d.users));
  }, []);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const add = async () => {
    if (!form.name || !form.phone) return;
    const res = await api.post("/leads", form);
    if (res.ok) { setSuccess("✅ Lead added!"); setForm({ name: "", phone: "", email: "", source: "meta", campaign: "", notes: "" }); setShowAdd(false); fetch(); setTimeout(() => setSuccess(""), 3000); }
  };

  const assign = async (leadId, userId) => {
    await api.patch(`/leads/${leadId}`, { assignedTo: userId, status: "assigned" });
    fetch();
  };

  const updateStatus = async (leadId, status) => {
    await api.patch(`/leads/${leadId}`, { status });
    fetch();
  };

  const deleteLead = async (id) => {
    if (!confirm("Delete this lead?")) return;
    await api.delete(`/leads/${id}`);
    fetch();
  };

  const filtered = leads.filter(l => {
    if (filters.status && l.status !== filters.status) return false;
    if (filters.source && l.source !== filters.source) return false;
    if (filters.search) { const q = filters.search.toLowerCase(); return l.name?.toLowerCase().includes(q) || l.phone?.includes(q); }
    return true;
  });

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: "#f1f5f9", margin: 0 }}>Lead Management</h1>
          <p style={{ color: "#64748b", fontSize: 13, marginTop: 4 }}>Manage and assign leads to telecallers</p>
        </div>
        <button onClick={() => setShowAdd(true)} style={{ padding: "9px 18px", background: "linear-gradient(135deg, #0ea5e9, #0284c7)", color: "#fff", border: "none", borderRadius: 8, fontWeight: 600, fontSize: 13 }}>+ Add Lead</button>
      </div>

      {success && <div style={{ background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)", borderRadius: 8, padding: "10px 14px", marginBottom: 14, color: "#86efac", fontSize: 13 }}>{success}</div>}

      {showAdd && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 16 }}>
          <div style={{ background: "#1e293b", borderRadius: 16, border: "1px solid #334155", width: 460, maxWidth: "100%", padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
              <h3 style={{ margin: 0, color: "#f1f5f9", fontSize: 16 }}>Add New Lead</h3>
              <button onClick={() => setShowAdd(false)} style={{ background: "none", border: "none", color: "#64748b", fontSize: 20, cursor: "pointer" }}>×</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div><label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>Name *</label><input value={form.name} onChange={set("name")} placeholder="Customer Name" /></div>
                <div><label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>Phone *</label><input value={form.phone} onChange={set("phone")} placeholder="+919876543210" /></div>
              </div>
              <div><label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>Email</label><input value={form.email} onChange={set("email")} type="email" placeholder="customer@email.com" /></div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div><label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>Source</label>
                  <select value={form.source} onChange={set("source")}><option value="meta">Meta Ads</option><option value="whatsapp">WhatsApp</option><option value="direct">Direct</option><option value="other">Other</option></select>
                </div>
                <div><label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>Campaign</label><input value={form.campaign} onChange={set("campaign")} placeholder="Campaign name" /></div>
              </div>
              <div><label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>Notes</label><textarea value={form.notes} onChange={set("notes")} rows={2} placeholder="Additional notes..." style={{ resize: "vertical" }} /></div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 20, justifyContent: "flex-end" }}>
              <button onClick={() => setShowAdd(false)} style={{ padding: "9px 18px", background: "#334155", color: "#94a3b8", border: "none", borderRadius: 8 }}>Cancel</button>
              <button onClick={add} style={{ padding: "9px 20px", background: "linear-gradient(135deg, #0ea5e9, #0284c7)", color: "#fff", border: "none", borderRadius: 8, fontWeight: 600 }}>Add Lead</button>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div style={{ background: "#1e293b", borderRadius: 12, border: "1px solid #334155", padding: 14, marginBottom: 16, display: "flex", gap: 10, flexWrap: "wrap" }}>
        <input value={filters.search} onChange={e => setFilters(f => ({ ...f, search: e.target.value }))} placeholder="🔍 Search leads..." style={{ flex: 1, minWidth: 180 }} />
        <select value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))} style={{ minWidth: 130 }}>
          <option value="">All Status</option>
          {["new", "assigned", "called", "converted", "not_interested", "follow_up"].map(s => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
        </select>
        <select value={filters.source} onChange={e => setFilters(f => ({ ...f, source: e.target.value }))} style={{ minWidth: 130 }}>
          <option value="">All Sources</option>
          {["meta", "whatsapp", "direct", "other"].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div style={{ background: "#1e293b", borderRadius: 14, border: "1px solid #334155", overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#0f172a" }}>
                {["Lead", "Phone", "Source", "Campaign", "Status", "Assigned To", "Actions"].map(h => (
                  <th key={h} style={{ padding: "11px 14px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "#475569", borderBottom: "1px solid #334155" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && <tr><td colSpan={7} style={{ padding: 32, textAlign: "center", color: "#475569" }}>No leads found</td></tr>}
              {filtered.map((l, i) => (
                <tr key={l._id} style={{ borderBottom: i < filtered.length - 1 ? "1px solid #1a2640" : "none" }}>
                  <td style={{ padding: "12px 14px" }}>
                    <div style={{ fontWeight: 500, color: "#e2e8f0" }}>{l.name}</div>
                    {l.email && <div style={{ fontSize: 11, color: "#475569" }}>{l.email}</div>}
                  </td>
                  <td style={{ padding: "12px 14px", fontFamily: "monospace", color: "#94a3b8", fontSize: 12 }}>{l.phone}</td>
                  <td style={{ padding: "12px 14px" }}><span style={{ background: "rgba(14,165,233,0.1)", color: "#0ea5e9", padding: "2px 8px", borderRadius: 5, fontSize: 11, fontWeight: 500, textTransform: "capitalize" }}>{l.source}</span></td>
                  <td style={{ padding: "12px 14px", color: "#64748b", fontSize: 12 }}>{l.campaign || "—"}</td>
                  <td style={{ padding: "12px 14px" }}>
                    <select value={l.status} onChange={e => updateStatus(l._id, e.target.value)} style={{ background: `${STATUS_COLORS[l.status]}22`, color: STATUS_COLORS[l.status], border: `1px solid ${STATUS_COLORS[l.status]}44`, borderRadius: 6, padding: "3px 8px", fontSize: 11, fontWeight: 600, cursor: "pointer", width: "auto" }}>
                      {["new", "assigned", "called", "converted", "not_interested", "follow_up"].map(s => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
                    </select>
                  </td>
                  <td style={{ padding: "12px 14px" }}>
                    <select value={l.assignedTo?._id || ""} onChange={e => assign(l._id, e.target.value)} style={{ fontSize: 12, background: "#0f172a", color: "#94a3b8", border: "1px solid #334155", borderRadius: 6, padding: "4px 8px", width: "auto", cursor: "pointer" }}>
                      <option value="">Unassigned</option>
                      {telecallers.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                    </select>
                  </td>
                  <td style={{ padding: "12px 14px" }}>
                    <button onClick={() => deleteLead(l._id)} style={{ padding: "5px 10px", background: "rgba(239,68,68,0.1)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 6, fontSize: 11, cursor: "pointer" }}>✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p style={{ fontSize: 12, color: "#475569", marginTop: 10 }}>{filtered.length} leads</p>
    </div>
  );
}
