import React, { useState, useEffect } from "react";
import api from "../services/api";

export default function Companies() {
  const [companies, setCompanies] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name:"", industry:"", contactPerson:"", email:"", phone:"", address:"" });
  const [search, setSearch] = useState("");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const fetch = () => api.get(`/companies?search=${search}`).then(d => d.ok && setCompanies(d.companies));
  useEffect(() => { fetch(); }, [search]);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const add = async () => {
    if (!form.name.trim()) return setError("Company name is required");
    const res = await api.post("/companies", form);
    if (res.ok) { setSuccess("✅ Company added!"); setForm({ name:"", industry:"", contactPerson:"", email:"", phone:"", address:"" }); setShowAdd(false); fetch(); setTimeout(() => setSuccess(""), 3000); }
    else setError(res.error);
  };

  const toggle = async (id, status) => {
    await api.patch(`/companies/${id}`, { status: status === "active" ? "inactive" : "active" });
    fetch();
  };

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <div>
          <h1 style={{ fontSize:20, fontWeight:700, color:"#f1f5f9", margin:0 }}>Company Management</h1>
          <p style={{ color:"#475569", fontSize:13, marginTop:4 }}>Master list — all candidates must be linked to a company</p>
        </div>
        <button onClick={() => setShowAdd(true)} style={{ padding:"9px 18px", background:"linear-gradient(135deg, #0ea5e9, #7c3aed)", color:"#fff", border:"none", borderRadius:8, fontWeight:600, fontSize:13, cursor:"pointer" }}>+ Add Company</button>
      </div>

      {error && <div style={{ background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.2)", borderRadius:8, padding:"10px 14px", marginBottom:14, color:"#f87171", fontSize:13, display:"flex", justifyContent:"space-between" }}>⚠️ {error}<button onClick={() => setError("")} style={{ background:"none", border:"none", color:"#f87171", cursor:"pointer" }}>✕</button></div>}
      {success && <div style={{ background:"rgba(34,197,94,0.1)", border:"1px solid rgba(34,197,94,0.2)", borderRadius:8, padding:"10px 14px", marginBottom:14, color:"#86efac", fontSize:13 }}>{success}</div>}

      {showAdd && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.7)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:16 }}>
          <div style={{ background:"#0d1526", borderRadius:16, border:"1px solid rgba(255,255,255,0.08)", width:480, padding:24 }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:20 }}>
              <h3 style={{ margin:0, color:"#f1f5f9", fontSize:16 }}>Add Company</h3>
              <button onClick={() => { setShowAdd(false); setError(""); }} style={{ background:"none", border:"none", color:"#475569", fontSize:20, cursor:"pointer" }}>×</button>
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4, fontWeight:500 }}>Company Name *</label><input value={form.name} onChange={set("name")} placeholder="e.g. TechCorp Solutions" style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} /></div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4 }}>Industry</label><input value={form.industry} onChange={set("industry")} placeholder="IT, Healthcare..." style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} /></div>
                <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4 }}>Contact Person</label><input value={form.contactPerson} onChange={set("contactPerson")} placeholder="HR Name" style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} /></div>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4 }}>Email</label><input value={form.email} onChange={set("email")} type="email" placeholder="hr@company.com" style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} /></div>
                <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4 }}>Phone</label><input value={form.phone} onChange={set("phone")} placeholder="+91..." style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} /></div>
              </div>
              <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4 }}>Address</label><textarea value={form.address} onChange={set("address")} rows={2} placeholder="Office address..." style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0", resize:"vertical", width:"100%", boxSizing:"border-box", padding:"8px 12px", borderRadius:8, fontSize:14 }} /></div>
              {error && <div style={{ background:"rgba(239,68,68,0.1)", borderRadius:8, padding:"8px 12px", color:"#f87171", fontSize:13 }}>⚠️ {error}</div>}
            </div>
            <div style={{ display:"flex", gap:10, marginTop:20, justifyContent:"flex-end" }}>
              <button onClick={() => { setShowAdd(false); setError(""); }} style={{ padding:"9px 18px", background:"#1e293b", color:"#94a3b8", border:"none", borderRadius:8, cursor:"pointer" }}>Cancel</button>
              <button onClick={add} style={{ padding:"9px 22px", background:"linear-gradient(135deg, #0ea5e9, #7c3aed)", color:"#fff", border:"none", borderRadius:8, fontWeight:600, cursor:"pointer" }}>Add Company</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ background:"#0d1526", borderRadius:12, border:"1px solid rgba(255,255,255,0.06)", padding:14, marginBottom:16 }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search companies..." style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0", width:"100%", boxSizing:"border-box" }} />
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(300px, 1fr))", gap:16 }}>
        {companies.length === 0 && <div style={{ gridColumn:"1/-1", padding:40, textAlign:"center", color:"#334155" }}>No companies yet. Add your first company above.</div>}
        {companies.map(c => (
          <div key={c._id} style={{ background:"#0d1526", borderRadius:14, border:"1px solid rgba(255,255,255,0.06)", padding:20 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:14 }}>
              <div>
                <h3 style={{ margin:"0 0 4px", fontSize:15, fontWeight:700, color:"#f1f5f9" }}>{c.name}</h3>
                {c.industry && <span style={{ fontSize:11, color:"#0ea5e9", background:"rgba(14,165,233,0.1)", padding:"2px 8px", borderRadius:4 }}>{c.industry}</span>}
              </div>
              <span style={{ background: c.status==="active" ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)", color: c.status==="active" ? "#22c55e" : "#ef4444", padding:"3px 10px", borderRadius:6, fontSize:11, fontWeight:600 }}>● {c.status}</span>
            </div>
            {c.contactPerson && <p style={{ margin:"0 0 4px", fontSize:12, color:"#64748b" }}>👤 {c.contactPerson}</p>}
            {c.email && <p style={{ margin:"0 0 4px", fontSize:12, color:"#64748b" }}>✉️ {c.email}</p>}
            {c.phone && <p style={{ margin:"0 0 8px", fontSize:12, color:"#64748b" }}>📞 {c.phone}</p>}
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:12, paddingTop:12, borderTop:"1px solid rgba(255,255,255,0.04)" }}>
              <div>
                <span style={{ fontSize:11, color:"#475569" }}>Total Revenue: </span>
                <span style={{ fontSize:14, fontWeight:700, color:"#22c55e" }}>₹{(c.totalRevenue || 0).toLocaleString()}</span>
              </div>
              <button onClick={() => toggle(c._id, c.status)} style={{ padding:"4px 12px", background: c.status==="active" ? "rgba(239,68,68,0.1)" : "rgba(34,197,94,0.1)", color: c.status==="active" ? "#ef4444" : "#22c55e", border:"none", borderRadius:6, fontSize:11, fontWeight:600, cursor:"pointer" }}>
                {c.status === "active" ? "Deactivate" : "Activate"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
