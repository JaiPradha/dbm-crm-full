import React, { useState, useEffect } from "react";
import api from "../services/api";

export default function Telecallers() {
  const [users, setUsers] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "telecaller", personalNumber: "", companyNumber: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetch = () => api.get("/users").then(d => d.ok && setUsers(d.users));
  useEffect(() => { fetch(); }, []);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const add = async () => {
    if (!form.name || !form.password) return setError("Name and password required");
    const res = await api.post("/users", form);
    if (res.ok) { setSuccess("✅ Employee added!"); setForm({ name: "", email: "", password: "", role: "telecaller", personalNumber: "", companyNumber: "" }); setShowAdd(false); fetch(); setTimeout(() => setSuccess(""), 3000); }
    else setError(res.error);
  };

  const toggle = async (id, status) => {
    await api.patch(`/users/${id}`, { status: status === "active" ? "inactive" : "active" });
    fetch();
  };

  const roleColor = { admin: "#ef4444", meta_worker: "#f59e0b", telecaller: "#0ea5e9" };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: "#f1f5f9", margin: 0 }}>Employee Management</h1>
          <p style={{ color: "#64748b", fontSize: 13, marginTop: 4 }}>Manage telecallers, meta workers and admins</p>
        </div>
        <button onClick={() => setShowAdd(true)} style={{ padding: "9px 18px", background: "linear-gradient(135deg, #0ea5e9, #0284c7)", color: "#fff", border: "none", borderRadius: 8, fontWeight: 600, fontSize: 13 }}>+ Add Employee</button>
      </div>

      {error && <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, padding: "10px 14px", marginBottom: 14, color: "#f87171", fontSize: 13, display: "flex", justifyContent: "space-between" }}>{error}<button onClick={() => setError("")} style={{ background: "none", border: "none", color: "#f87171", cursor: "pointer" }}>✕</button></div>}
      {success && <div style={{ background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)", borderRadius: 8, padding: "10px 14px", marginBottom: 14, color: "#86efac", fontSize: 13 }}>{success}</div>}

      {showAdd && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 16 }}>
          <div style={{ background: "#1e293b", borderRadius: 16, border: "1px solid #334155", width: 460, maxWidth: "100%", padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
              <h3 style={{ margin: 0, color: "#f1f5f9", fontSize: 16 }}>Add Employee</h3>
              <button onClick={() => setShowAdd(false)} style={{ background: "none", border: "none", color: "#64748b", fontSize: 20, cursor: "pointer" }}>×</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div><label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>Full Name *</label><input value={form.name} onChange={set("name")} placeholder="Ravi Kumar" /></div>
                <div><label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>Role *</label>
                  <select value={form.role} onChange={set("role")}>
                    <option value="telecaller">Telecaller</option>
                    <option value="meta_worker">Meta Worker</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>
              <div><label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>Email</label><input value={form.email} onChange={set("email")} type="email" placeholder="ravi@dbm.com" /></div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div><label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>Personal Number</label><input value={form.personalNumber} onChange={set("personalNumber")} placeholder="+919876543210" /></div>
                <div><label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>Company Number</label><input value={form.companyNumber} onChange={set("companyNumber")} placeholder="09513886363" /></div>
              </div>
              <div><label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>Password *</label><input value={form.password} onChange={set("password")} type="password" placeholder="••••••••" /></div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 20, justifyContent: "flex-end" }}>
              <button onClick={() => setShowAdd(false)} style={{ padding: "9px 18px", background: "#334155", color: "#94a3b8", border: "none", borderRadius: 8, fontWeight: 500 }}>Cancel</button>
              <button onClick={add} style={{ padding: "9px 20px", background: "linear-gradient(135deg, #0ea5e9, #0284c7)", color: "#fff", border: "none", borderRadius: 8, fontWeight: 600 }}>Add Employee</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ background: "#1e293b", borderRadius: 14, border: "1px solid #334155", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#0f172a" }}>
              {["Employee", "ID", "Role", "Company Number", "Personal Number", "Status", "Actions"].map(h => (
                <th key={h} style={{ padding: "11px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "#475569", borderBottom: "1px solid #334155" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.length === 0 && <tr><td colSpan={7} style={{ padding: 32, textAlign: "center", color: "#475569" }}>No employees yet</td></tr>}
            {users.map((u, i) => (
              <tr key={u._id} style={{ borderBottom: i < users.length - 1 ? "1px solid #1a2640" : "none" }}>
                <td style={{ padding: "12px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: "50%", background: `${roleColor[u.role]}22`, border: `1px solid ${roleColor[u.role]}44`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: roleColor[u.role], fontSize: 13 }}>{u.name?.[0]?.toUpperCase()}</div>
                    <div><div style={{ fontWeight: 500, color: "#e2e8f0" }}>{u.name}</div><div style={{ fontSize: 11, color: "#475569" }}>{u.email}</div></div>
                  </div>
                </td>
                <td style={{ padding: "12px 16px", color: "#64748b", fontFamily: "monospace" }}>{u.employeeId}</td>
                <td style={{ padding: "12px 16px" }}><span style={{ background: `${roleColor[u.role]}22`, color: roleColor[u.role], padding: "3px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600, textTransform: "capitalize" }}>{u.role?.replace("_", " ")}</span></td>
                <td style={{ padding: "12px 16px", fontFamily: "monospace", color: "#94a3b8", fontSize: 12 }}>{u.companyNumber || "—"}</td>
                <td style={{ padding: "12px 16px", fontFamily: "monospace", color: "#64748b", fontSize: 12 }}>{u.personalNumber || "—"}</td>
                <td style={{ padding: "12px 16px" }}>
                  <span style={{ background: u.status === "active" ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)", color: u.status === "active" ? "#22c55e" : "#ef4444", padding: "3px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600 }}>● {u.status}</span>
                </td>
                <td style={{ padding: "12px 16px" }}>
                  <button onClick={() => toggle(u._id, u.status)} style={{ padding: "5px 12px", background: u.status === "active" ? "rgba(239,68,68,0.1)" : "rgba(34,197,94,0.1)", color: u.status === "active" ? "#ef4444" : "#22c55e", border: "none", borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
                    {u.status === "active" ? "Deactivate" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
