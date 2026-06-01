import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../App";
import api from "../services/api";
import DailySubmission from "./DailySubmission";

const NAV_ADMIN = [
  { path:"/", label:"Dashboard", icon:"⬛" },
  { path:"/calls", label:"Calls", icon:"📞" },
  { path:"/recordings", label:"Recordings", icon:"🎙️" },
  { path:"/reports", label:"Reports", icon:"📊" },
  { path:"/employees", label:"Employees", icon:"👥" },
  { path:"/companies", label:"Companies", icon:"🏢" },
  { path:"/candidates", label:"Candidates", icon:"🧑‍💼" },
  { path:"/billing", label:"Billing", icon:"💰" },
  { path:"/leads", label:"Lead Distribution", icon:"🎯" },
  { path:"/attendance", label:"Attendance", icon:"✅" },
  { path:"/leaves", label:"Requests", icon:"🏖️" },
  { path:"/settings", label:"Settings", icon:"⚙️" },
];

const NAV_TELECALLER = [
  { path:"/", label:"Dashboard", icon:"⬛" },
  { path:"/calls", label:"My Calls", icon:"📞" },
  { path:"/attendance", label:"Attendance", icon:"✅" },
  { path:"/leads", label:"Lead Status", icon:"🎯" },
  { path:"/leaves", label:"Requests", icon:"🏖️" },
];

const NAV_META = [
  { path:"/", label:"Dashboard", icon:"⬛" },
  { path:"/leads", label:"Lead Distribution", icon:"🎯" },
  { path:"/reports", label:"Reports", icon:"📊" },
  { path:"/attendance", label:"Attendance", icon:"✅" },
  { path:"/leaves", label:"Requests", icon:"🏖️" },
];

export default function Sidebar({ open, onToggle }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [showSubmission, setShowSubmission] = useState(false);
  const [submissionDone, setSubmissionDone] = useState(true);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (user?.role === "meta_worker") {
      api.get("/daily-submission/status").then(d => {
        if (d.ok) setSubmissionDone(d.submitted);
      });
    }
  }, [user]);

  const handleLogout = async () => {
    if (user?.role === "meta_worker" && !submissionDone) {
      setShowSubmission(true);
      return;
    }
    logout();
  };

  if (!open) return null;

  const navItems = user?.role === "admin" ? NAV_ADMIN : user?.role === "telecaller" ? NAV_TELECALLER : NAV_META;
  const roleColors = { admin:"#ef4444", meta_worker:"#f59e0b", telecaller:"#0ea5e9" };
  const roleColor = roleColors[user?.role] || "#0ea5e9";

  return (
    <>
      <div style={{ width:240, background:"#0d1526", borderRight:"1px solid rgba(255,255,255,0.06)", display:"flex", flexDirection:"column", position:"fixed", top:0, left:0, height:"100vh", zIndex:50, overflowY:"auto" }}>
        {/* Logo */}
        <div style={{ padding:"18px 18px 14px", borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:38, height:38, background:"linear-gradient(135deg, #0ea5e9, #7c3aed)", borderRadius:10, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0 }}>📞</div>
            <div>
              <div style={{ fontSize:14, fontWeight:800, color:"#fff", letterSpacing:-0.3 }}>DBM CallTrack</div>
              <div style={{ fontSize:10, color:"#334155" }}>Cloud Telephony CRM</div>
            </div>
          </div>
        </div>

        {/* Pending submission warning for meta worker */}
        {user?.role === "meta_worker" && !submissionDone && (
          <div style={{ margin:"10px 10px 0", padding:"10px 12px", background:"rgba(245,158,11,0.12)", border:"1px solid rgba(245,158,11,0.2)", borderRadius:8 }}>
            <div style={{ fontSize:12, color:"#f59e0b", fontWeight:600 }}>⚠️ Daily report pending</div>
            <div style={{ fontSize:11, color:"#92400e", marginTop:2 }}>Submit before logout</div>
          </div>
        )}

        {/* Nav */}
        <nav style={{ flex:1, padding:"10px 8px" }}>
          {navItems.map(n => {
            const active = location.pathname === n.path;
            return (
              <button key={n.path} onClick={() => navigate(n.path)} style={{ display:"flex", alignItems:"center", gap:10, width:"100%", padding:"9px 12px", borderRadius:8, border:"none", background: active ? "rgba(14,165,233,0.12)" : "transparent", color: active ? "#0ea5e9" : "#475569", fontWeight: active ? 600 : 400, fontSize:13.5, cursor:"pointer", textAlign:"left", marginBottom:2, transition:"all 0.15s", borderLeft:`2px solid ${active ? "#0ea5e9" : "transparent"}` }}>
                <span style={{ fontSize:14, width:20, textAlign:"center" }}>{n.icon}</span>{n.label}
              </button>
            );
          })}
        </nav>

        {/* User */}
        <div style={{ padding:"12px", borderTop:"1px solid rgba(255,255,255,0.06)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10, padding:"8px 10px", background:"rgba(255,255,255,0.03)", borderRadius:10 }}>
            <div style={{ width:34, height:34, borderRadius:"50%", background:`linear-gradient(135deg, ${roleColor}, ${roleColor}88)`, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, color:"#fff", fontSize:13, flexShrink:0 }}>{user?.name?.[0]?.toUpperCase()}</div>
            <div style={{ minWidth:0, flex:1 }}>
              <div style={{ fontSize:13, fontWeight:600, color:"#e2e8f0", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{user?.name}</div>
              <div style={{ fontSize:10, color:"#334155" }}>{user?.employeeId} · <span style={{ color:roleColor, textTransform:"capitalize" }}>{user?.role?.replace("_"," ")}</span></div>
            </div>
          </div>
          <button onClick={handleLogout} style={{ width:"100%", padding:"8px", borderRadius:8, background: user?.role==="meta_worker" && !submissionDone ? "rgba(245,158,11,0.1)" : "rgba(239,68,68,0.08)", color: user?.role==="meta_worker" && !submissionDone ? "#f59e0b" : "#ef4444", border:`1px solid ${user?.role==="meta_worker" && !submissionDone ? "rgba(245,158,11,0.2)" : "rgba(239,68,68,0.15)"}`, fontWeight:500, fontSize:12, cursor:"pointer" }}>
            {user?.role === "meta_worker" && !submissionDone ? "⚠️ Submit Report to Logout" : "Sign Out"}
          </button>
        </div>
      </div>

      {/* Daily Submission Modal */}
      {showSubmission && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.8)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:200, padding:16 }}>
          <div style={{ width:700, maxWidth:"100%", maxHeight:"90vh", overflow:"auto" }}>
            <DailySubmission onSubmitted={() => { setSubmissionDone(true); setShowSubmission(false); logout(); }} />
            <button onClick={() => setShowSubmission(false)} style={{ width:"100%", marginTop:12, padding:"10px", background:"rgba(255,255,255,0.05)", color:"#475569", border:"1px solid rgba(255,255,255,0.08)", borderRadius:8, cursor:"pointer", fontSize:13 }}>
              Cancel — Stay Logged In
            </button>
          </div>
        </div>
      )}
    </>
  );
}
