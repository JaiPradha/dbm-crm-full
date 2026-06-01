import React, { useState, useEffect } from "react";
import api from "../services/api";

function generateId() { return Math.random().toString(36).substr(2,9); }

export default function Employees() {
  const [users, setUsers] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [showReset, setShowReset] = useState(null);
  const [newPass, setNewPass] = useState("");
  const [form, setForm] = useState({ name:"", email:"", password:"", role:"telecaller", personalNumber:"", companyNumber:"", loginTime:"09:00", logoutTime:"18:00" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");

  const fetch = () => api.get(`/users?search=${search}&role=${roleFilter}`).then(d => d.ok && setUsers(d.users));
  useEffect(() => { fetch(); }, [search, roleFilter]);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const add = async () => {
    setError("");
    if (!form.name.trim()) return setError("Name is required");
    if (!form.password || form.password.length < 6) return setError("Password must be at least 6 characters");
    const res = await api.post("/users", form);
    if (res.ok) {
      setSuccess(`✅ ${res.user.name} added! Employee ID: ${res.user.employeeId}`);
      setForm({ name:"", email:"", password:"", role:"telecaller", personalNumber:"", companyNumber:"", loginTime:"09:00", logoutTime:"18:00" });
      setShowAdd(false); fetch();
      setTimeout(() => setSuccess(""), 5000);
    } else setError(res.error);
  };

  const toggleStatus = async (id, status) => {
    await api.patch(`/users/${id}`, { status: status === "active" ? "suspended" : "active" });
    fetch();
  };

  const resetPassword = async () => {
    if (!newPass || newPass.length < 6) return;
    const res = await api.post(`/users/${showReset._id}/reset-password`, { newPassword: newPass });
    if (res.ok) { setSuccess("✅ Password reset!"); setShowReset(null); setNewPass(""); setTimeout(() => setSuccess(""), 3000); }
  };

  const roleColor = { admin: "#ef4444", meta_worker: "#f59e0b", telecaller: "#0ea5e9" };
  const filtered = users.filter(u => !search || u.name?.toLowerCase().includes(search.toLowerCase()) || u.employeeId?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <div>
          <h1 style={{ fontSize:20, fontWeight:700, color:"#f1f5f9", margin:0 }}>Employee Management</h1>
          <p style={{ color:"#475569", fontSize:13, marginTop:4 }}>Add and manage telecallers, meta workers</p>
        </div>
        <button onClick={() => setShowAdd(true)} style={{ padding:"9px 18px", background:"linear-gradient(135deg, #0ea5e9, #7c3aed)", color:"#fff", border:"none", borderRadius:8, fontWeight:600, fontSize:13, cursor:"pointer" }}>+ Add Employee</button>
      </div>

      {error && <div style={{ background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.2)", borderRadius:8, padding:"10px 14px", marginBottom:14, color:"#f87171", fontSize:13, display:"flex", justifyContent:"space-between" }}>⚠️ {error}<button onClick={() => setError("")} style={{ background:"none", border:"none", color:"#f87171", cursor:"pointer" }}>✕</button></div>}
      {success && <div style={{ background:"rgba(34,197,94,0.1)", border:"1px solid rgba(34,197,94,0.2)", borderRadius:8, padding:"10px 14px", marginBottom:14, color:"#86efac", fontSize:13 }}>{success}</div>}

      {/* Add Employee Modal */}
      {showAdd && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.7)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:16 }}>
          <div style={{ background:"#0d1526", borderRadius:16, border:"1px solid rgba(255,255,255,0.08)", width:500, maxWidth:"100%", padding:24, maxHeight:"90vh", overflow:"auto" }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:20 }}>
              <h3 style={{ margin:0, color:"#f1f5f9", fontSize:16 }}>Add New Employee</h3>
              <button onClick={() => { setShowAdd(false); setError(""); }} style={{ background:"none", border:"none", color:"#475569", fontSize:20, cursor:"pointer" }}>×</button>
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4, fontWeight:500 }}>Full Name *</label><input value={form.name} onChange={set("name")} placeholder="Employee name" style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} /></div>
                <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4, fontWeight:500 }}>Role *</label>
                  <select value={form.role} onChange={set("role")} style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }}>
                    <option value="telecaller">Telecaller</option>
                    <option value="meta_worker">Meta Worker</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>
              <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4, fontWeight:500 }}>Email <span style={{ color:"#334155", fontWeight:400 }}>(optional)</span></label><input value={form.email} onChange={set("email")} type="email" placeholder="employee@dbm.com" style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} /></div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4, fontWeight:500 }}>Personal Number</label><input value={form.personalNumber} onChange={set("personalNumber")} placeholder="+919876543210" style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} /></div>
                <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4, fontWeight:500 }}>Company Number</label><input value={form.companyNumber} onChange={set("companyNumber")} placeholder="09513886363" style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} /></div>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4, fontWeight:500 }}>Login Time</label><input type="time" value={form.loginTime} onChange={set("loginTime")} style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} /></div>
                <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4, fontWeight:500 }}>Logout Time</label><input type="time" value={form.logoutTime} onChange={set("logoutTime")} style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} /></div>
              </div>
              <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4, fontWeight:500 }}>Password * <span style={{ color:"#334155", fontWeight:400 }}>(min 6 characters)</span></label><input value={form.password} onChange={set("password")} type="password" placeholder="••••••••" style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} /></div>
              {error && <div style={{ background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.2)", borderRadius:8, padding:"8px 12px", color:"#f87171", fontSize:13 }}>⚠️ {error}</div>}
            </div>
            <div style={{ display:"flex", gap:10, marginTop:20, justifyContent:"flex-end" }}>
              <button onClick={() => { setShowAdd(false); setError(""); }} style={{ padding:"9px 18px", background:"#1e293b", color:"#94a3b8", border:"none", borderRadius:8, cursor:"pointer" }}>Cancel</button>
              <button onClick={add} style={{ padding:"9px 22px", background:"linear-gradient(135deg, #0ea5e9, #7c3aed)", color:"#fff", border:"none", borderRadius:8, fontWeight:600, cursor:"pointer" }}>Add Employee</button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {showReset && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.7)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:16 }}>
          <div style={{ background:"#0d1526", borderRadius:16, border:"1px solid rgba(255,255,255,0.08)", width:380, padding:24 }}>
            <h3 style={{ margin:"0 0 16px", color:"#f1f5f9" }}>Reset Password — {showReset.name}</h3>
            <input value={newPass} onChange={e => setNewPass(e.target.value)} type="password" placeholder="New password (min 6 chars)" style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0", width:"100%", boxSizing:"border-box" }} />
            <div style={{ display:"flex", gap:10, marginTop:16, justifyContent:"flex-end" }}>
              <button onClick={() => { setShowReset(null); setNewPass(""); }} style={{ padding:"8px 16px", background:"#1e293b", color:"#94a3b8", border:"none", borderRadius:8, cursor:"pointer" }}>Cancel</button>
              <button onClick={resetPassword} style={{ padding:"8px 18px", background:"#ef4444", color:"#fff", border:"none", borderRadius:8, fontWeight:600, cursor:"pointer" }}>Reset</button>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div style={{ background:"#0d1526", borderRadius:12, border:"1px solid rgba(255,255,255,0.06)", padding:14, marginBottom:16, display:"flex", gap:10, flexWrap:"wrap" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search by name or ID..." style={{ flex:1, minWidth:200, background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} />
        <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} style={{ minWidth:150, background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }}>
          <option value="">All Roles</option>
          <option value="telecaller">Telecaller</option>
          <option value="meta_worker">Meta Worker</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      {/* Table */}
      <div style={{ background:"#0d1526", borderRadius:14, border:"1px solid rgba(255,255,255,0.06)", overflow:"hidden" }}>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
            <thead>
              <tr style={{ background:"rgba(0,0,0,0.3)" }}>
                {["Employee","ID","Role","Company #","Personal #","Login/Out","Status","Actions"].map(h => (
                  <th key={h} style={{ padding:"11px 14px", textAlign:"left", fontSize:11, fontWeight:600, color:"#334155", borderBottom:"1px solid rgba(255,255,255,0.04)", whiteSpace:"nowrap", textTransform:"uppercase", letterSpacing:0.5 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && <tr><td colSpan={8} style={{ padding:40, textAlign:"center", color:"#334155" }}>No employees found</td></tr>}
              {filtered.map((u, i) => (
                <tr key={u._id} style={{ borderBottom: i < filtered.length-1 ? "1px solid rgba(255,255,255,0.03)" : "none" }}>
                  <td style={{ padding:"12px 14px" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                      <div style={{ width:34, height:34, borderRadius:"50%", background:`linear-gradient(135deg, ${roleColor[u.role] || "#0ea5e9"}, ${roleColor[u.role] || "#0ea5e9"}66)`, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, color:"#fff", fontSize:13, flexShrink:0 }}>{u.name?.[0]?.toUpperCase()}</div>
                      <div><div style={{ fontWeight:500, color:"#e2e8f0" }}>{u.name}</div><div style={{ fontSize:11, color:"#334155" }}>{u.email || "—"}</div></div>
                    </div>
                  </td>
                  <td style={{ padding:"12px 14px", fontFamily:"monospace", color:"#0ea5e9", fontSize:12, fontWeight:600 }}>{u.employeeId}</td>
                  <td style={{ padding:"12px 14px" }}><span style={{ background:`${roleColor[u.role] || "#0ea5e9"}18`, color:roleColor[u.role] || "#0ea5e9", padding:"3px 10px", borderRadius:6, fontSize:11, fontWeight:600, textTransform:"capitalize" }}>{u.role?.replace("_"," ")}</span></td>
                  <td style={{ padding:"12px 14px", fontFamily:"monospace", color:"#64748b", fontSize:12 }}>{u.companyNumber || "—"}</td>
                  <td style={{ padding:"12px 14px", fontFamily:"monospace", color:"#334155", fontSize:12 }}>{u.personalNumber || "—"}</td>
                  <td style={{ padding:"12px 14px", color:"#475569", fontSize:12 }}>{u.loginTime || "—"} / {u.logoutTime || "—"}</td>
                  <td style={{ padding:"12px 14px" }}>
                    <span style={{ background: u.status==="active" ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)", color: u.status==="active" ? "#22c55e" : "#ef4444", padding:"3px 10px", borderRadius:6, fontSize:11, fontWeight:600 }}>● {u.status}</span>
                  </td>
                  <td style={{ padding:"12px 14px" }}>
                    <div style={{ display:"flex", gap:6 }}>
                      <button onClick={() => setShowReset(u)} style={{ padding:"4px 10px", background:"rgba(14,165,233,0.1)", color:"#0ea5e9", border:"1px solid rgba(14,165,233,0.2)", borderRadius:6, fontSize:11, cursor:"pointer" }}>Reset PW</button>
                      <button onClick={() => toggleStatus(u._id, u.status)} style={{ padding:"4px 10px", background: u.status==="active" ? "rgba(239,68,68,0.1)" : "rgba(34,197,94,0.1)", color: u.status==="active" ? "#ef4444" : "#22c55e", border:`1px solid ${u.status==="active" ? "rgba(239,68,68,0.2)" : "rgba(34,197,94,0.2)"}`, borderRadius:6, fontSize:11, cursor:"pointer" }}>
                        {u.status === "active" ? "Suspend" : "Activate"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p style={{ fontSize:12, color:"#334155", marginTop:10 }}>{filtered.length} employees</p>
    </div>
  );
}
