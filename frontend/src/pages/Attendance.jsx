import React, { useState, useEffect, useCallback } from "react";
import api from "../services/api";
import { useAuth } from "../App";

export default function Attendance() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [todayRecord, setTodayRecord] = useState(null);
  const [officeSettings, setOfficeSettings] = useState({ lat:null, lng:null, radiusMeters:500 });
  const [officeForm, setOfficeForm] = useState({ lat:"", lng:"", radiusMeters:500, address:"" });
  const [showOffice, setShowOffice] = useState(false);
  const [msg, setMsg] = useState({ text:"", type:"" });
  const [locating, setLocating] = useState(false);

  const showMsg = (text, type="success") => { setMsg({ text, type }); setTimeout(() => setMsg({ text:"", type:"" }), 5000); };

  const fetchData = useCallback(async () => {
    const [attRes, officeRes] = await Promise.all([api.get("/attendance"), api.get("/attendance/office-location")]);
    if (attRes.ok) {
      setRecords(attRes.records);
      const today = new Date().toISOString().split("T")[0];
      const rec = attRes.records.find(r => r.date === today && (r.userId?._id === user.id || r.userId === user.id));
      setTodayRecord(rec || null);
    }
    if (officeRes.ok) { setOfficeSettings(officeRes.officeSettings); setOfficeForm(f => ({ ...f, ...officeRes.officeSettings })); }
  }, [user.id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const getLocation = () => new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error("Geolocation not supported by browser"));
    navigator.geolocation.getCurrentPosition(
      p => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => reject(new Error("Location denied. Please enable GPS in browser settings."))
    );
  });

  const checkIn = async () => {
    setLocating(true);
    try {
      let payload = {};
      if (officeSettings.lat) {
        const pos = await getLocation();
        payload = { lat: pos.lat, lng: pos.lng };
      }
      const res = await api.post("/attendance/checkin", payload);
      if (res.ok) { showMsg("✅ " + res.message); fetchData(); }
      else showMsg("❌ " + res.error, "error");
    } catch (err) { showMsg("❌ " + err.message, "error"); }
    setLocating(false);
  };

  const checkOut = async () => {
    const res = await api.post("/attendance/checkout", {});
    if (res.ok) { showMsg("✅ " + res.message); fetchData(); }
    else showMsg("❌ " + res.error, "error");
  };

  const useCurrentLocation = async () => {
    try {
      const pos = await getLocation();
      setOfficeForm(f => ({ ...f, lat: pos.lat, lng: pos.lng }));
      showMsg("✅ Location captured!", "success");
    } catch (err) { showMsg("❌ " + err.message, "error"); }
  };

  const saveOffice = async () => {
    if (!officeForm.lat || !officeForm.lng) return showMsg("❌ Latitude and longitude required", "error");
    const res = await api.post("/attendance/office-location", officeForm);
    if (res.ok) { showMsg("✅ Office location saved!"); setShowOffice(false); fetchData(); }
    else showMsg("❌ " + res.error, "error");
  };

  const fmtTime = d => d ? new Date(d).toLocaleTimeString("en-IN", { hour:"2-digit", minute:"2-digit" }) : "—";
  const fmtDate = d => d ? new Date(d).toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" }) : "—";

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <div>
          <h1 style={{ fontSize:20, fontWeight:700, color:"#f1f5f9", margin:0 }}>Attendance</h1>
          <p style={{ color:"#475569", fontSize:13, marginTop:4 }}>
            {officeSettings.lat ? `📍 GPS validation active — ${officeSettings.radiusMeters}m radius` : "📍 No office location set — open check-in"}
          </p>
        </div>
        {user.role === "admin" && (
          <button onClick={() => setShowOffice(true)} style={{ padding:"8px 16px", background:"rgba(14,165,233,0.12)", color:"#0ea5e9", border:"1px solid rgba(14,165,233,0.2)", borderRadius:8, fontWeight:600, fontSize:13, cursor:"pointer" }}>📍 Set Office Location</button>
        )}
      </div>

      {msg.text && (
        <div style={{ background: msg.type==="error" ? "rgba(239,68,68,0.1)" : "rgba(34,197,94,0.1)", border:`1px solid ${msg.type==="error" ? "rgba(239,68,68,0.2)" : "rgba(34,197,94,0.2)"}`, borderRadius:8, padding:"10px 14px", marginBottom:16, color: msg.type==="error" ? "#f87171" : "#86efac", fontSize:13 }}>{msg.text}</div>
      )}

      {/* Office Setup Modal */}
      {showOffice && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.7)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:16 }}>
          <div style={{ background:"#0d1526", borderRadius:16, border:"1px solid rgba(255,255,255,0.08)", width:440, padding:24 }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:18 }}>
              <h3 style={{ margin:0, color:"#f1f5f9", fontSize:16 }}>📍 Set Office Location</h3>
              <button onClick={() => setShowOffice(false)} style={{ background:"none", border:"none", color:"#475569", fontSize:20, cursor:"pointer" }}>×</button>
            </div>
            <button onClick={useCurrentLocation} style={{ width:"100%", padding:"10px", background:"rgba(14,165,233,0.12)", color:"#0ea5e9", border:"1px solid rgba(14,165,233,0.2)", borderRadius:8, fontWeight:600, fontSize:13, cursor:"pointer", marginBottom:14 }}>
              📍 Use My Current Location
            </button>
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4 }}>Latitude</label><input value={officeForm.lat} onChange={e => setOfficeForm(f => ({ ...f, lat:e.target.value }))} placeholder="12.9716" style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} /></div>
                <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4 }}>Longitude</label><input value={officeForm.lng} onChange={e => setOfficeForm(f => ({ ...f, lng:e.target.value }))} placeholder="77.5946" style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} /></div>
              </div>
              <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4 }}>Address <span style={{ color:"#334155" }}>(optional)</span></label><input value={officeForm.address} onChange={e => setOfficeForm(f => ({ ...f, address:e.target.value }))} placeholder="Office address" style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} /></div>
              <div><label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:4 }}>Allowed Radius (meters)</label><input type="number" value={officeForm.radiusMeters} onChange={e => setOfficeForm(f => ({ ...f, radiusMeters:e.target.value }))} style={{ background:"#0a0f1e", border:"1px solid #1e3a5f", color:"#e2e8f0" }} /><p style={{ fontSize:11, color:"#334155", marginTop:4 }}>Employees must be within this distance to check in</p></div>
            </div>
            <div style={{ display:"flex", gap:10, marginTop:18, justifyContent:"flex-end" }}>
              <button onClick={() => setShowOffice(false)} style={{ padding:"9px 18px", background:"#1e293b", color:"#94a3b8", border:"none", borderRadius:8, cursor:"pointer" }}>Cancel</button>
              <button onClick={saveOffice} style={{ padding:"9px 22px", background:"linear-gradient(135deg, #0ea5e9, #7c3aed)", color:"#fff", border:"none", borderRadius:8, fontWeight:600, cursor:"pointer" }}>Save Location</button>
            </div>
          </div>
        </div>
      )}

      {/* Today Card */}
      <div style={{ background:"#0d1526", borderRadius:14, border:"1px solid rgba(255,255,255,0.06)", padding:24, marginBottom:20 }}>
        <h3 style={{ margin:"0 0 18px", color:"#f1f5f9", fontSize:15 }}>
          Today — {new Date().toLocaleDateString("en-IN", { weekday:"long", day:"2-digit", month:"long", year:"numeric" })}
        </h3>
        <div style={{ display:"flex", gap:14, flexWrap:"wrap", alignItems:"center" }}>
          <div style={{ display:"flex", gap:12 }}>
            {[
              { label:"Check In", value:fmtTime(todayRecord?.checkIn), color:"#22c55e" },
              { label:"Check Out", value:fmtTime(todayRecord?.checkOut), color:"#ef4444" },
              { label:"Duration", value:todayRecord?.duration ? `${Math.floor(todayRecord.duration/60)}h ${todayRecord.duration%60}m` : "—", color:"#0ea5e9" },
            ].map(s => (
              <div key={s.label} style={{ background:"rgba(0,0,0,0.3)", borderRadius:10, padding:"12px 18px", textAlign:"center", minWidth:90 }}>
                <div style={{ fontSize:11, color:"#475569", marginBottom:4 }}>{s.label}</div>
                <div style={{ fontSize:18, fontWeight:700, color:s.color }}>{s.value}</div>
              </div>
            ))}
          </div>
          <div style={{ display:"flex", gap:10 }}>
            {!todayRecord && (
              <button onClick={checkIn} disabled={locating} style={{ padding:"11px 28px", background: locating ? "#1e293b" : "linear-gradient(135deg, #22c55e, #16a34a)", color:"#fff", border:"none", borderRadius:8, fontWeight:600, fontSize:14, cursor: locating ? "not-allowed" : "pointer" }}>
                {locating ? "📍 Getting location..." : "✅ Check In"}
              </button>
            )}
            {todayRecord && !todayRecord.checkOut && (
              <button onClick={checkOut} style={{ padding:"11px 28px", background:"linear-gradient(135deg, #ef4444, #dc2626)", color:"#fff", border:"none", borderRadius:8, fontWeight:600, fontSize:14, cursor:"pointer" }}>
                🚪 Check Out
              </button>
            )}
            {todayRecord?.checkOut && (
              <div style={{ padding:"11px 24px", background:"rgba(34,197,94,0.1)", color:"#22c55e", borderRadius:8, fontSize:14, fontWeight:600, border:"1px solid rgba(34,197,94,0.2)" }}>✅ Day Complete</div>
            )}
          </div>
        </div>
        {officeSettings.lat && (
          <div style={{ marginTop:14, padding:"8px 12px", background:"rgba(14,165,233,0.05)", borderRadius:8, border:"1px solid rgba(14,165,233,0.1)", fontSize:12, color:"#334155" }}>
            📍 Office: {officeSettings.address || `${officeSettings.lat}, ${officeSettings.lng}`} — Check-in within {officeSettings.radiusMeters}m
          </div>
        )}
      </div>

      {/* History Table */}
      <div style={{ background:"#0d1526", borderRadius:14, border:"1px solid rgba(255,255,255,0.06)", overflow:"hidden" }}>
        <div style={{ padding:"14px 18px", borderBottom:"1px solid rgba(255,255,255,0.04)" }}>
          <h3 style={{ margin:0, fontSize:14, fontWeight:600, color:"#f1f5f9" }}>Attendance History</h3>
        </div>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead><tr style={{ background:"rgba(0,0,0,0.3)" }}>
            {["Date", user.role==="admin" ? "Employee" : null, "Check In","Check Out","Duration","IP Address","Status"].filter(Boolean).map(h => (
              <th key={h} style={{ padding:"10px 16px", textAlign:"left", fontSize:11, fontWeight:600, color:"#334155", borderBottom:"1px solid rgba(255,255,255,0.04)", textTransform:"uppercase", letterSpacing:0.5 }}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {records.length === 0 && <tr><td colSpan={7} style={{ padding:32, textAlign:"center", color:"#334155" }}>No attendance records yet</td></tr>}
            {records.map((r, i) => (
              <tr key={r._id} style={{ borderBottom: i < records.length-1 ? "1px solid rgba(255,255,255,0.03)" : "none" }}>
                <td style={{ padding:"12px 16px", color:"#e2e8f0" }}>{fmtDate(r.createdAt)}</td>
                {user.role==="admin" && <td style={{ padding:"12px 16px", color:"#94a3b8" }}>{r.userId?.name}</td>}
                <td style={{ padding:"12px 16px", color:"#22c55e", fontWeight:500 }}>{fmtTime(r.checkIn)}</td>
                <td style={{ padding:"12px 16px", color:"#ef4444" }}>{fmtTime(r.checkOut)}</td>
                <td style={{ padding:"12px 16px", color:"#0ea5e9" }}>{r.duration ? `${Math.floor(r.duration/60)}h ${r.duration%60}m` : "—"}</td>
                <td style={{ padding:"12px 16px", color:"#334155", fontSize:11, fontFamily:"monospace" }}>{r.ipAddress || "—"}</td>
                <td style={{ padding:"12px 16px" }}><span style={{ background:"rgba(34,197,94,0.1)", color:"#22c55e", padding:"3px 10px", borderRadius:6, fontSize:11, fontWeight:600, textTransform:"capitalize" }}>{r.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
