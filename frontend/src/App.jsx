import React, { useState, useEffect, createContext, useContext } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import api from "./services/api";

export const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import CallLogs from "./pages/CallLogs";
import Recordings from "./pages/Recordings";
import Reports from "./pages/Reports";
import Employees from "./pages/Employees";
import Attendance from "./pages/Attendance";
import Leads from "./pages/Leads";
import Settings from "./pages/Settings";
import Leaves from "./pages/Leaves";
import Companies from "./pages/Companies";
import Candidates from "./pages/Candidates";
import Billing from "./pages/Billing";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

function AppLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);
  return (
    <div style={{ display:"flex", minHeight:"100vh", background:"#0a0f1e" }}>
      <Sidebar open={sidebarOpen} onToggle={() => setSidebarOpen(o => !o)} />
      <div style={{ flex:1, display:"flex", flexDirection:"column", minWidth:0, marginLeft: sidebarOpen ? 240 : 0, transition:"margin 0.3s ease" }}>
        <Header onMenuClick={() => setSidebarOpen(o => !o)} />
        <main style={{ flex:1, padding:"24px", overflow:"auto" }}>{children}</main>
      </div>
    </div>
  );
}

function PrivateRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <AppLayout>{children}</AppLayout>;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("dbm_token");
    if (token) {
      api.get("/auth/me")
        .then(data => { if (data._id) setUser(data); else localStorage.removeItem("dbm_token"); })
        .catch(() => localStorage.removeItem("dbm_token"))
        .finally(() => setLoading(false));
    } else setLoading(false);
  }, []);

  const login = (token, userData) => { localStorage.setItem("dbm_token", token); setUser(userData); };
  const logout = () => { localStorage.removeItem("dbm_token"); setUser(null); };

  if (loading) return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", minHeight:"100vh", background:"#0a0f1e" }}>
      <div style={{ textAlign:"center" }}>
        <div style={{ width:60, height:60, background:"linear-gradient(135deg, #0ea5e9, #7c3aed)", borderRadius:16, display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, margin:"0 auto 16px" }}>📞</div>
        <div style={{ color:"#0ea5e9", fontSize:16, fontWeight:600 }}>Loading DBM CRM...</div>
      </div>
    </div>
  );

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
          <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/calls" element={<PrivateRoute roles={["admin","telecaller"]}><CallLogs /></PrivateRoute>} />
          <Route path="/recordings" element={<PrivateRoute roles={["admin"]}><Recordings /></PrivateRoute>} />
          <Route path="/reports" element={<PrivateRoute roles={["admin","meta_worker"]}><Reports /></PrivateRoute>} />
          <Route path="/employees" element={<PrivateRoute roles={["admin"]}><Employees /></PrivateRoute>} />
          <Route path="/companies" element={<PrivateRoute roles={["admin"]}><Companies /></PrivateRoute>} />
          <Route path="/candidates" element={<PrivateRoute roles={["admin","telecaller"]}><Candidates /></PrivateRoute>} />
          <Route path="/billing" element={<PrivateRoute roles={["admin"]}><Billing /></PrivateRoute>} />
          <Route path="/attendance" element={<PrivateRoute><Attendance /></PrivateRoute>} />
          <Route path="/leads" element={<PrivateRoute><Leads /></PrivateRoute>} />
          <Route path="/leaves" element={<PrivateRoute><Leaves /></PrivateRoute>} />
          <Route path="/settings" element={<PrivateRoute roles={["admin"]}><Settings /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthContext.Provider>
  );
}
