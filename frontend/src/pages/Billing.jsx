import React, { useState, useEffect } from "react";
import api from "../services/api";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";

function StatCard({ label, value, icon, color, sub }) {
  return (
    <div style={{ background:"#0d1526", borderRadius:12, border:"1px solid rgba(255,255,255,0.06)", padding:"18px 20px", flex:1, minWidth:140 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <p style={{ margin:"0 0 8px", fontSize:12, color:"#475569", fontWeight:500 }}>{label}</p>
          <p style={{ margin:0, fontSize:26, fontWeight:700, color }}>{value}</p>
          {sub && <p style={{ margin:"4px 0 0", fontSize:11, color:"#334155" }}>{sub}</p>}
        </div>
        <div style={{ fontSize:22 }}>{icon}</div>
      </div>
    </div>
  );
}

export default function Billing() {
  const [stats, setStats] = useState({ totalRevenue:0, totalPayments:0, companyRevenue:[], monthly:[] });
  const [payments, setPayments] = useState([]);
  const [dateFilter, setDateFilter] = useState({ startDate:"", endDate:"" });
  const [loading, setLoading] = useState(false);

  const fetchStats = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (dateFilter.startDate) params.append("startDate", dateFilter.startDate);
    if (dateFilter.endDate) params.append("endDate", dateFilter.endDate);
    const [statsRes, paymentsRes] = await Promise.all([
      api.get(`/billing/stats?${params}`),
      api.get("/billing/payments")
    ]);
    if (statsRes.ok) setStats(statsRes.stats);
    if (paymentsRes.ok) setPayments(paymentsRes.payments);
    setLoading(false);
  };

  useEffect(() => { fetchStats(); }, [dateFilter]);

  const chartData = stats.monthly?.slice().reverse().map(m => ({
    name: `${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][m._id.month-1]} ${m._id.year}`,
    revenue: m.total,
    payments: m.count
  })) || [];

  const fmtDate = d => d ? new Date(d).toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" }) : "—";

  return (
    <div>
      <div style={{ marginBottom:20 }}>
        <h1 style={{ fontSize:20, fontWeight:700, color:"#f1f5f9", margin:0 }}>Billing & Revenue Dashboard</h1>
        <p style={{ color:"#475569", fontSize:13, marginTop:4 }}>Company → Candidate → Payment tracking</p>
      </div>

      {/* Date filters */}
      <div style={{ background:"#0d1526", borderRadius:12, border:"1px solid rgba(255,255,255,0.06)", padding:14, marginBottom:20, display:"flex", gap:12, flexWrap:"wrap", alignItems:"center" }}>
        <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4 }}>From</label><input type="date" value={dateFilter.startDate} onChange={e => setDateFilter(f => ({ ...f, startDate:e.target.value }))} style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} /></div>
        <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4 }}>To</label><input type="date" value={dateFilter.endDate} onChange={e => setDateFilter(f => ({ ...f, endDate:e.target.value }))} style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} /></div>
        <button onClick={() => setDateFilter({ startDate:"", endDate:"" })} style={{ padding:"8px 14px", background:"#1e293b", color:"#64748b", border:"none", borderRadius:8, fontSize:12, cursor:"pointer", marginTop:16 }}>Clear</button>
      </div>

      {/* Stats */}
      <div style={{ display:"flex", gap:14, flexWrap:"wrap", marginBottom:24 }}>
        <StatCard label="Total Revenue" value={`₹${stats.totalRevenue?.toLocaleString() || 0}`} icon="💰" color="#22c55e" />
        <StatCard label="Total Payments" value={stats.totalPayments || 0} icon="💳" color="#0ea5e9" />
        <StatCard label="Companies" value={stats.companyRevenue?.length || 0} icon="🏢" color="#a855f7" />
        <StatCard label="Avg per Payment" value={stats.totalPayments ? `₹${Math.round(stats.totalRevenue / stats.totalPayments).toLocaleString()}` : "₹0"} icon="📊" color="#f59e0b" />
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, marginBottom:24 }}>
        {/* Monthly chart */}
        <div style={{ background:"#0d1526", borderRadius:14, border:"1px solid rgba(255,255,255,0.06)", padding:20 }}>
          <h3 style={{ margin:"0 0 16px", fontSize:14, fontWeight:600, color:"#94a3b8" }}>Monthly Revenue</h3>
          {chartData.length === 0 ? <div style={{ height:160, display:"flex", alignItems:"center", justifyContent:"center", color:"#334155" }}>No data yet</div> : (
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={chartData}>
                <XAxis dataKey="name" tick={{ fill:"#475569", fontSize:10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill:"#475569", fontSize:10 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background:"#0a0f1e", border:"1px solid #1e3a5f", borderRadius:8, color:"#e2e8f0" }} formatter={v => [`₹${v.toLocaleString()}`, "Revenue"]} />
                <Bar dataKey="revenue" fill="#22c55e" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Company-wise revenue */}
        <div style={{ background:"#0d1526", borderRadius:14, border:"1px solid rgba(255,255,255,0.06)", padding:20 }}>
          <h3 style={{ margin:"0 0 16px", fontSize:14, fontWeight:600, color:"#94a3b8" }}>Company Revenue</h3>
          {stats.companyRevenue?.length === 0 ? <div style={{ height:160, display:"flex", alignItems:"center", justifyContent:"center", color:"#334155" }}>No data yet</div> : (
            <div style={{ maxHeight:200, overflowY:"auto" }}>
              {stats.companyRevenue?.map((c, i) => (
                <div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom: i < stats.companyRevenue.length-1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}>
                  <div>
                    <div style={{ fontSize:13, color:"#e2e8f0", fontWeight:500 }}>{c.companyName}</div>
                    <div style={{ fontSize:11, color:"#334155" }}>{c.count} payment{c.count !== 1 ? "s" : ""}</div>
                  </div>
                  <span style={{ fontSize:15, fontWeight:700, color:"#22c55e" }}>₹{c.total.toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent payments table */}
      <div style={{ background:"#0d1526", borderRadius:14, border:"1px solid rgba(255,255,255,0.06)", overflow:"hidden" }}>
        <div style={{ padding:"14px 18px", borderBottom:"1px solid rgba(255,255,255,0.04)", display:"flex", justifyContent:"space-between" }}>
          <h3 style={{ margin:0, fontSize:14, fontWeight:600, color:"#f1f5f9" }}>Recent Payments</h3>
          <span style={{ fontSize:12, color:"#334155" }}>{payments.length} records</span>
        </div>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
            <thead><tr style={{ background:"rgba(0,0,0,0.3)" }}>
              {["Invoice","Candidate","Company","Amount","Date","Mode","Reference"].map(h => (
                <th key={h} style={{ padding:"10px 14px", textAlign:"left", fontSize:11, fontWeight:600, color:"#334155", borderBottom:"1px solid rgba(255,255,255,0.04)", textTransform:"uppercase", letterSpacing:0.5 }}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {payments.length === 0 && <tr><td colSpan={7} style={{ padding:40, textAlign:"center", color:"#334155" }}>No payments recorded yet</td></tr>}
              {payments.map((p, i) => (
                <tr key={p._id} style={{ borderBottom: i < payments.length-1 ? "1px solid rgba(255,255,255,0.03)" : "none" }}>
                  <td style={{ padding:"11px 14px", color:"#0ea5e9", fontFamily:"monospace", fontSize:12, fontWeight:600 }}>{p.invoiceNumber}</td>
                  <td style={{ padding:"11px 14px", color:"#e2e8f0", fontWeight:500 }}>{p.candidateName}</td>
                  <td style={{ padding:"11px 14px" }}><span style={{ background:"rgba(168,85,247,0.1)", color:"#a855f7", padding:"2px 8px", borderRadius:5, fontSize:11 }}>{p.companyName}</span></td>
                  <td style={{ padding:"11px 14px", color:"#22c55e", fontWeight:700 }}>₹{p.amount.toLocaleString()}</td>
                  <td style={{ padding:"11px 14px", color:"#64748b", fontSize:12 }}>{fmtDate(p.paymentDate)}</td>
                  <td style={{ padding:"11px 14px", color:"#475569", textTransform:"capitalize", fontSize:12 }}>{p.paymentMode?.replace("_"," ")}</td>
                  <td style={{ padding:"11px 14px", color:"#334155", fontSize:12 }}>{p.reference || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
