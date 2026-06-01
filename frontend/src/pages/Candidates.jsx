import React, { useState, useEffect } from "react";
import api from "../services/api";

const STATUS_COLORS = { new:"#0ea5e9", in_progress:"#f59e0b", placed:"#22c55e", rejected:"#ef4444", on_hold:"#a855f7" };

export default function Candidates() {
  const [candidates, setCandidates] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [telecallers, setTelecallers] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [showPayment, setShowPayment] = useState(null);
  const [showHistory, setShowHistory] = useState(null);
  const [payments, setPayments] = useState([]);
  const [form, setForm] = useState({ name:"", phone:"", email:"", companyId:"", position:"", notes:"", assignedTo:"" });
  const [payForm, setPayForm] = useState({ amount:"", paymentDate:new Date().toISOString().split("T")[0], paymentMode:"bank_transfer", reference:"", notes:"" });
  const [filters, setFilters] = useState({ search:"", companyId:"", status:"" });
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const fetch = () => {
    const p = new URLSearchParams();
    if (filters.search) p.append("search", filters.search);
    if (filters.companyId) p.append("companyId", filters.companyId);
    if (filters.status) p.append("status", filters.status);
    api.get(`/candidates?${p}`).then(d => d.ok && setCandidates(d.candidates));
  };

  useEffect(() => { fetch(); }, [filters]);
  useEffect(() => {
    api.get("/companies?status=active").then(d => d.ok && setCompanies(d.companies));
    api.get("/users/telecallers").then(d => d.ok && setTelecallers(d.users));
  }, []);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  const setPay = k => e => setPayForm(f => ({ ...f, [k]: e.target.value }));

 const add = async () => {
  if (!form.name.trim() || !form.phone.trim()) {
    return setError("Name and phone required");
  }

  if (!form.companyId) {
    return setError("Company is required — candidates must be linked to a company");
  }

  const payload = {
    ...form,
    assignedTo: form.assignedTo ? form.assignedTo : null
  };

  const res = await api.post("/candidates", payload);

  if (res.ok) {
    setSuccess("✅ Candidate added!");

    setForm({
      name: "",
      phone: "",
      email: "",
      companyId: "",
      position: "",
      notes: "",
      assignedTo: ""
    });

    setShowAdd(false);
    fetch();
    setTimeout(() => setSuccess(""), 3000);
  } else {
    setError(res.error);
  }
};
  const addPayment = async () => {
    if (!payForm.amount || parseFloat(payForm.amount) <= 0) return setError("Valid amount required");
    if (!payForm.paymentDate) return setError("Payment date required");
    const res = await api.post(`/candidates/${showPayment._id}/payments`, payForm);
    if (res.ok) {
      setSuccess(`✅ Payment recorded! Invoice: ${res.invoiceNumber}`);
      setShowPayment(null);
      setPayForm({ amount:"", paymentDate:new Date().toISOString().split("T")[0], paymentMode:"bank_transfer", reference:"", notes:"" });
      fetch();
      setTimeout(() => setSuccess(""), 5000);
    } else setError(res.error);
  };

  const viewPayments = async (candidate) => {
    setShowHistory(candidate);
    const res = await api.get(`/candidates/${candidate._id}/payments`);
    if (res.ok) setPayments(res.payments);
  };

  const updateStatus = async (id, status) => {
    await api.patch(`/candidates/${id}`, { status });
    fetch();
  };

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <div>
          <h1 style={{ fontSize:20, fontWeight:700, color:"#f1f5f9", margin:0 }}>Candidates</h1>
          <p style={{ color:"#475569", fontSize:13, marginTop:4 }}>All candidates linked to companies</p>
        </div>
        <button onClick={() => setShowAdd(true)} style={{ padding:"9px 18px", background:"linear-gradient(135deg, #0ea5e9, #7c3aed)", color:"#fff", border:"none", borderRadius:8, fontWeight:600, fontSize:13, cursor:"pointer" }}>+ Add Candidate</button>
      </div>

      {error && <div style={{ background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.2)", borderRadius:8, padding:"10px 14px", marginBottom:14, color:"#f87171", fontSize:13, display:"flex", justifyContent:"space-between" }}>⚠️ {error}<button onClick={() => setError("")} style={{ background:"none", border:"none", color:"#f87171", cursor:"pointer" }}>✕</button></div>}
      {success && <div style={{ background:"rgba(34,197,94,0.1)", border:"1px solid rgba(34,197,94,0.2)", borderRadius:8, padding:"10px 14px", marginBottom:14, color:"#86efac", fontSize:13 }}>{success}</div>}

      {/* Add Candidate Modal */}
      {showAdd && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.7)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:16 }}>
          <div style={{ background:"#0d1526", borderRadius:16, border:"1px solid rgba(255,255,255,0.08)", width:500, padding:24, maxHeight:"90vh", overflow:"auto" }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:20 }}>
              <h3 style={{ margin:0, color:"#f1f5f9", fontSize:16 }}>Add Candidate</h3>
              <button onClick={() => { setShowAdd(false); setError(""); }} style={{ background:"none", border:"none", color:"#475569", fontSize:20, cursor:"pointer" }}>×</button>
            </div>
            <div style={{ background:"rgba(245,158,11,0.08)", border:"1px solid rgba(245,158,11,0.2)", borderRadius:8, padding:"10px 14px", marginBottom:16, fontSize:12, color:"#f59e0b" }}>
              ⚠️ Company selection is mandatory. No manual company entry allowed.
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              <div>
                <label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4, fontWeight:600 }}>Company * (must select from list)</label>
                <select value={form.companyId} onChange={set("companyId")} style={{ background:"#0a0f1e", border: !form.companyId ? "1px solid rgba(239,68,68,0.4)" : "1px solid #1e3a5f", color:"#e2e8f0", width:"100%" }}>
                  <option value="">— Select Company —</option>
                  {companies.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
                {companies.length === 0 && <p style={{ fontSize:11, color:"#ef4444", marginTop:4 }}>No active companies. Add a company first.</p>}
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4, fontWeight:500 }}>Full Name *</label><input value={form.name} onChange={set("name")} placeholder="Candidate name" style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} /></div>
                <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4, fontWeight:500 }}>Phone *</label><input value={form.phone} onChange={set("phone")} placeholder="+919876543210" style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} /></div>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4 }}>Email</label><input value={form.email} onChange={set("email")} type="email" placeholder="candidate@email.com" style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} /></div>
                <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4 }}>Position Applied</label><input value={form.position} onChange={set("position")} placeholder="e.g. Software Engineer" style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} /></div>
              </div>
              <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4 }}>Assign To Telecaller</label>
                <select value={form.assignedTo} onChange={set("assignedTo")} style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }}>
                  <option value="">Unassigned</option>
                  {telecallers.map(t => <option key={t._id} value={t._id}>{t.name} ({t.employeeId})</option>)}
                </select>
              </div>
              <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4 }}>Notes</label><textarea value={form.notes} onChange={set("notes")} rows={2} style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0", resize:"vertical", width:"100%", boxSizing:"border-box", padding:"8px 12px", borderRadius:8, fontSize:14 }} /></div>
              {error && <div style={{ background:"rgba(239,68,68,0.1)", borderRadius:8, padding:"8px 12px", color:"#f87171", fontSize:13 }}>⚠️ {error}</div>}
            </div>
            <div style={{ display:"flex", gap:10, marginTop:20, justifyContent:"flex-end" }}>
              <button onClick={() => { setShowAdd(false); setError(""); }} style={{ padding:"9px 18px", background:"#1e293b", color:"#94a3b8", border:"none", borderRadius:8, cursor:"pointer" }}>Cancel</button>
              <button onClick={add} style={{ padding:"9px 22px", background:"linear-gradient(135deg, #0ea5e9, #7c3aed)", color:"#fff", border:"none", borderRadius:8, fontWeight:600, cursor:"pointer" }}>Add Candidate</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Payment Modal */}
      {showPayment && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.7)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:16 }}>
          <div style={{ background:"#0d1526", borderRadius:16, border:"1px solid rgba(255,255,255,0.08)", width:460, padding:24 }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16 }}>
              <h3 style={{ margin:0, color:"#f1f5f9", fontSize:16 }}>💰 Add Payment</h3>
              <button onClick={() => { setShowPayment(null); setError(""); }} style={{ background:"none", border:"none", color:"#475569", fontSize:20, cursor:"pointer" }}>×</button>
            </div>
            <div style={{ background:"rgba(14,165,233,0.05)", borderRadius:8, padding:"10px 14px", marginBottom:16, fontSize:13 }}>
              <span style={{ color:"#64748b" }}>Candidate: </span><span style={{ color:"#e2e8f0", fontWeight:600 }}>{showPayment.name}</span>
              <br /><span style={{ color:"#64748b" }}>Company: </span><span style={{ color:"#0ea5e9" }}>{showPayment.companyName}</span>
              {showPayment.totalBilled > 0 && <><br /><span style={{ color:"#64748b" }}>Already billed: </span><span style={{ color:"#22c55e", fontWeight:600 }}>₹{showPayment.totalBilled.toLocaleString()}</span></>}
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4, fontWeight:500 }}>Amount (₹) *</label><input type="number" value={payForm.amount} onChange={setPay("amount")} placeholder="50000" style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} /></div>
                <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4, fontWeight:500 }}>Payment Date *</label><input type="date" value={payForm.paymentDate} onChange={setPay("paymentDate")} style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} /></div>
              </div>
              <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4 }}>Payment Mode</label>
                <select value={payForm.paymentMode} onChange={setPay("paymentMode")} style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }}>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="cheque">Cheque</option>
                  <option value="cash">Cash</option>
                  <option value="upi">UPI</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4 }}>Reference Number</label><input value={payForm.reference} onChange={setPay("reference")} placeholder="UTR / Cheque number" style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} /></div>
              <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4 }}>Notes</label><textarea value={payForm.notes} onChange={setPay("notes")} rows={2} style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0", resize:"vertical", width:"100%", boxSizing:"border-box", padding:"8px 12px", borderRadius:8, fontSize:14 }} /></div>
              {error && <div style={{ background:"rgba(239,68,68,0.1)", borderRadius:8, padding:"8px 12px", color:"#f87171", fontSize:13 }}>⚠️ {error}</div>}
            </div>
            <div style={{ display:"flex", gap:10, marginTop:20, justifyContent:"flex-end" }}>
              <button onClick={() => { setShowPayment(null); setError(""); }} style={{ padding:"9px 18px", background:"#1e293b", color:"#94a3b8", border:"none", borderRadius:8, cursor:"pointer" }}>Cancel</button>
              <button onClick={addPayment} style={{ padding:"9px 22px", background:"linear-gradient(135deg, #22c55e, #16a34a)", color:"#fff", border:"none", borderRadius:8, fontWeight:600, cursor:"pointer" }}>Record Payment</button>
            </div>
          </div>
        </div>
      )}

      {/* Payment History Modal */}
      {showHistory && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.7)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:16 }}>
          <div style={{ background:"#0d1526", borderRadius:16, border:"1px solid rgba(255,255,255,0.08)", width:560, padding:24, maxHeight:"80vh", overflow:"auto" }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16 }}>
              <h3 style={{ margin:0, color:"#f1f5f9", fontSize:16 }}>💳 Payment History — {showHistory.name}</h3>
              <button onClick={() => setShowHistory(null)} style={{ background:"none", border:"none", color:"#475569", fontSize:20, cursor:"pointer" }}>×</button>
            </div>
            <div style={{ marginBottom:14, padding:"10px 14px", background:"rgba(34,197,94,0.05)", borderRadius:8, border:"1px solid rgba(34,197,94,0.1)" }}>
              <span style={{ color:"#64748b", fontSize:13 }}>Total Billed: </span>
              <span style={{ fontSize:20, fontWeight:700, color:"#22c55e" }}>₹{(showHistory.totalBilled || 0).toLocaleString()}</span>
            </div>
            {payments.length === 0 ? <p style={{ color:"#334155", textAlign:"center", padding:20 }}>No payments recorded yet</p> : (
              <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
                <thead><tr style={{ background:"rgba(0,0,0,0.3)" }}>
                  {["Invoice","Amount","Date","Mode","Reference"].map(h => <th key={h} style={{ padding:"8px 12px", textAlign:"left", fontSize:11, color:"#475569", borderBottom:"1px solid rgba(255,255,255,0.04)" }}>{h}</th>)}
                </tr></thead>
                <tbody>
                  {payments.map((p, i) => (
                    <tr key={p._id} style={{ borderBottom: i < payments.length-1 ? "1px solid rgba(255,255,255,0.03)" : "none" }}>
                      <td style={{ padding:"10px 12px", color:"#0ea5e9", fontFamily:"monospace", fontSize:12 }}>{p.invoiceNumber}</td>
                      <td style={{ padding:"10px 12px", color:"#22c55e", fontWeight:600 }}>₹{p.amount.toLocaleString()}</td>
                      <td style={{ padding:"10px 12px", color:"#94a3b8", fontSize:12 }}>{new Date(p.paymentDate).toLocaleDateString("en-IN")}</td>
                      <td style={{ padding:"10px 12px", color:"#64748b", textTransform:"capitalize" }}>{p.paymentMode?.replace("_"," ")}</td>
                      <td style={{ padding:"10px 12px", color:"#334155", fontSize:12 }}>{p.reference || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Filters */}
      <div style={{ background:"#0d1526", borderRadius:12, border:"1px solid rgba(255,255,255,0.06)", padding:14, marginBottom:16, display:"flex", gap:10, flexWrap:"wrap" }}>
        <input value={filters.search} onChange={e => setFilters(f => ({ ...f, search:e.target.value }))} placeholder="🔍 Search candidates..." style={{ flex:1, minWidth:180, background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} />
        <select value={filters.companyId} onChange={e => setFilters(f => ({ ...f, companyId:e.target.value }))} style={{ minWidth:180, background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }}>
          <option value="">All Companies</option>
          {companies.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <select value={filters.status} onChange={e => setFilters(f => ({ ...f, status:e.target.value }))} style={{ minWidth:140, background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }}>
          <option value="">All Status</option>
          {["new","in_progress","placed","rejected","on_hold"].map(s => <option key={s} value={s}>{s.replace("_"," ")}</option>)}
        </select>
      </div>

      <div style={{ background:"#0d1526", borderRadius:14, border:"1px solid rgba(255,255,255,0.06)", overflow:"hidden" }}>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
            <thead><tr style={{ background:"rgba(0,0,0,0.3)" }}>
              {["Candidate","Company","Position","Status","Assigned To","Total Billed","Actions"].map(h => (
                <th key={h} style={{ padding:"11px 14px", textAlign:"left", fontSize:11, fontWeight:600, color:"#334155", borderBottom:"1px solid rgba(255,255,255,0.04)", textTransform:"uppercase", letterSpacing:0.5, whiteSpace:"nowrap" }}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {candidates.length === 0 && <tr><td colSpan={7} style={{ padding:40, textAlign:"center", color:"#334155" }}>No candidates yet</td></tr>}
              {candidates.map((c, i) => (
                <tr key={c._id} style={{ borderBottom: i < candidates.length-1 ? "1px solid rgba(255,255,255,0.03)" : "none" }}>
                  <td style={{ padding:"12px 14px" }}>
                    <div style={{ fontWeight:500, color:"#e2e8f0" }}>{c.name}</div>
                    <div style={{ fontSize:11, color:"#334155", fontFamily:"monospace" }}>{c.phone}</div>
                  </td>
                  <td style={{ padding:"12px 14px" }}><span style={{ background:"rgba(14,165,233,0.1)", color:"#0ea5e9", padding:"3px 10px", borderRadius:6, fontSize:11, fontWeight:500 }}>{c.companyName || c.companyId?.name}</span></td>
                  <td style={{ padding:"12px 14px", color:"#64748b", fontSize:12 }}>{c.position || "—"}</td>
                  <td style={{ padding:"12px 14px" }}>
                    <select value={c.status} onChange={e => updateStatus(c._id, e.target.value)} style={{ background:`${STATUS_COLORS[c.status]}18`, color:STATUS_COLORS[c.status], border:`1px solid ${STATUS_COLORS[c.status]}33`, borderRadius:6, padding:"3px 8px", fontSize:11, fontWeight:600, cursor:"pointer", width:"auto" }}>
                      {["new","in_progress","placed","rejected","on_hold"].map(s => <option key={s} value={s}>{s.replace("_"," ")}</option>)}
                    </select>
                  </td>
                  <td style={{ padding:"12px 14px", color:"#64748b", fontSize:12 }}>{c.assignedTo?.name || "—"}</td>
                  <td style={{ padding:"12px 14px", color:"#22c55e", fontWeight:600 }}>₹{(c.totalBilled || 0).toLocaleString()}</td>
                  <td style={{ padding:"12px 14px" }}>
                    <div style={{ display:"flex", gap:6 }}>
                      <button onClick={() => { setShowPayment(c); setError(""); }} style={{ padding:"4px 10px", background:"rgba(34,197,94,0.1)", color:"#22c55e", border:"1px solid rgba(34,197,94,0.2)", borderRadius:6, fontSize:11, fontWeight:600, cursor:"pointer" }}>+ Payment</button>
                      <button onClick={() => viewPayments(c)} style={{ padding:"4px 10px", background:"rgba(14,165,233,0.1)", color:"#0ea5e9", border:"1px solid rgba(14,165,233,0.2)", borderRadius:6, fontSize:11, cursor:"pointer" }}>History</button>
                    </div>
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
