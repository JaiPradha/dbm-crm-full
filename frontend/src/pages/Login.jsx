import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../App";
import api from "../services/api";

export default function Login() {
  const [mode, setMode] = useState("checking");
  const [tab, setTab] = useState("admin");
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "", companyName: "", employeeId: "", companyNumber: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/auth/check-admin")
      .then(d => setMode(d.exists ? "login" : "signup"))
      .catch(() => setMode("login"));
  }, []);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSignup = async () => {
    setError("");
    if (!form.name.trim()) return setError("Full name is required");
    if (!form.email.trim()) return setError("Email is required");
    if (!form.password) return setError("Password is required");
    if (form.password.length < 6) return setError("Password must be at least 6 characters");
    if (form.password !== form.confirmPassword) return setError("Passwords do not match");

    setLoading(true);
    try {
      const res = await api.post("/auth/signup", {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        companyName: form.companyName.trim()
      });
      if (res.token) { login(res.token, res.user); navigate("/"); }
      else setError(res.error || "Signup failed. Please try again.");
    } catch { setError("Cannot connect to backend. Make sure server is running."); }
    setLoading(false);
  };

  const handleLogin = async () => {
    setError("");
    if (!form.password) return setError("Password is required");
    if (tab === "admin" && !form.email.trim()) return setError("Email is required");
    if (tab === "employee" && !form.employeeId.trim()) return setError("Employee ID is required");

    setLoading(true);
    try {
      const body = tab === "admin"
        ? { email: form.email.trim().toLowerCase(), password: form.password }
        : { employeeId: form.employeeId.trim().toUpperCase(), companyNumber: form.companyNumber.trim(), password: form.password };

      const res = await api.post("/auth/login", body);
      if (res.token) { login(res.token, res.user); navigate("/"); }
      else setError(res.error || "Invalid credentials");
    } catch { setError("Cannot connect to backend. Make sure server is running on port 5000."); }
    setLoading(false);
  };

  if (mode === "checking") return (
    <div style={{ minHeight: "100vh", background: "#0a0f1e", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ color: "#0ea5e9" }}>Loading...</div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1e", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      {/* Background gradient */}
      <div style={{ position: "fixed", inset: 0, background: "radial-gradient(ellipse at 20% 50%, rgba(14,165,233,0.08) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(124,58,237,0.08) 0%, transparent 60%)", pointerEvents: "none" }} />

      <div style={{ width: 420, maxWidth: "100%", position: "relative", zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ width: 64, height: 64, background: "linear-gradient(135deg, #0ea5e9, #7c3aed)", borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, margin: "0 auto 14px", boxShadow: "0 0 40px rgba(14,165,233,0.3)" }}>📞</div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: "#fff", margin: 0, letterSpacing: -0.5 }}>DBM CallTrack</h1>
          <p style={{ color: "#475569", fontSize: 13, marginTop: 5 }}>Digital Byte Match — Cloud Telephony CRM</p>
        </div>

        <div style={{ background: "rgba(13,21,38,0.9)", backdropFilter: "blur(20px)", borderRadius: 16, border: "1px solid rgba(255,255,255,0.08)", padding: "28px", boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}>

          {/* SIGNUP */}
          {mode === "signup" && (
            <div>
              <h2 style={{ margin: "0 0 4px", fontSize: 18, fontWeight: 700, color: "#f1f5f9" }}>Create Admin Account</h2>
              <p style={{ margin: "0 0 22px", fontSize: 13, color: "#475569" }}>First-time setup for DBM CRM</p>

              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div>
                  <label style={{ fontSize: 12, color: "#64748b", display: "block", marginBottom: 5, fontWeight: 500 }}>Full Name *</label>
                  <input value={form.name} onChange={set("name")} placeholder="Your full name" style={{ background: "#0f172a", border: "1px solid #1e3a5f", color: "#e2e8f0" }} />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "#64748b", display: "block", marginBottom: 5, fontWeight: 500 }}>Company Name</label>
                  <input value={form.companyName} onChange={set("companyName")} placeholder="DBM Digital Byte Match" style={{ background: "#0f172a", border: "1px solid #1e3a5f", color: "#e2e8f0" }} />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "#64748b", display: "block", marginBottom: 5, fontWeight: 500 }}>Email Address *</label>
                  <input value={form.email} onChange={set("email")} type="email" placeholder="admin@yourcompany.com" style={{ background: "#0f172a", border: "1px solid #1e3a5f", color: "#e2e8f0" }} />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "#64748b", display: "block", marginBottom: 5, fontWeight: 500 }}>Password * <span style={{ color: "#334155", fontWeight: 400 }}>(min 6 characters)</span></label>
                  <input value={form.password} onChange={set("password")} type="password" placeholder="••••••••" style={{ background: "#0f172a", border: "1px solid #1e3a5f", color: "#e2e8f0" }} />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "#64748b", display: "block", marginBottom: 5, fontWeight: 500 }}>Confirm Password *</label>
                  <input value={form.confirmPassword} onChange={set("confirmPassword")} type="password" placeholder="••••••••" style={{ background: "#0f172a", border: "1px solid #1e3a5f", color: "#e2e8f0" }} onKeyDown={e => e.key === "Enter" && handleSignup()} />
                </div>
              </div>

              {error && <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 8, padding: "10px 12px", marginTop: 14, color: "#f87171", fontSize: 13 }}>⚠️ {error}</div>}

              <button onClick={handleSignup} disabled={loading} style={{ width: "100%", padding: "12px", background: loading ? "#1e293b" : "linear-gradient(135deg, #0ea5e9, #7c3aed)", color: "#fff", border: "none", borderRadius: 10, fontWeight: 700, fontSize: 15, marginTop: 20, cursor: loading ? "not-allowed" : "pointer", boxShadow: loading ? "none" : "0 4px 20px rgba(14,165,233,0.3)" }}>
                {loading ? "Creating Account..." : "Create Admin Account →"}
              </button>

              <button onClick={() => setMode("login")} style={{ width: "100%", padding: "10px", background: "none", color: "#475569", border: "none", fontSize: 13, marginTop: 10, cursor: "pointer" }}>
                Already have an account? Sign In
              </button>
            </div>
          )}

          {/* LOGIN */}
          {mode === "login" && (
            <div>
              {/* Tabs */}
              <div style={{ display: "flex", background: "#0a0f1e", borderRadius: 10, padding: 4, marginBottom: 22, border: "1px solid rgba(255,255,255,0.06)" }}>
                {[{ k: "admin", l: "Admin" }, { k: "employee", l: "Employee" }].map(t => (
                  <button key={t.k} onClick={() => { setTab(t.k); setError(""); }} style={{ flex: 1, padding: "8px", borderRadius: 8, border: "none", background: tab === t.k ? "linear-gradient(135deg, #0ea5e9, #7c3aed)" : "transparent", color: tab === t.k ? "#fff" : "#475569", fontWeight: 600, fontSize: 13, cursor: "pointer", transition: "all 0.2s" }}>{t.l}</button>
                ))}
              </div>

              {tab === "admin" ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <div>
                    <label style={{ fontSize: 12, color: "#64748b", display: "block", marginBottom: 5, fontWeight: 500 }}>Email Address</label>
                    <input value={form.email} onChange={set("email")} type="email" placeholder="admin@dbm.com" style={{ background: "#0f172a", border: "1px solid #1e3a5f", color: "#e2e8f0" }} onKeyDown={e => e.key === "Enter" && handleLogin()} />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, color: "#64748b", display: "block", marginBottom: 5, fontWeight: 500 }}>Password</label>
                    <input value={form.password} onChange={set("password")} type="password" placeholder="••••••••" style={{ background: "#0f172a", border: "1px solid #1e3a5f", color: "#e2e8f0" }} onKeyDown={e => e.key === "Enter" && handleLogin()} />
                  </div>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <div>
                    <label style={{ fontSize: 12, color: "#64748b", display: "block", marginBottom: 5, fontWeight: 500 }}>Employee ID</label>
                    <input value={form.employeeId} onChange={set("employeeId")} placeholder="e.g. IDA82H2" style={{ background: "#0f172a", border: "1px solid #1e3a5f", color: "#e2e8f0", textTransform: "uppercase" }} />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, color: "#64748b", display: "block", marginBottom: 5, fontWeight: 500 }}>Company Number <span style={{ color: "#334155", fontWeight: 400 }}>(optional)</span></label>
                    <input value={form.companyNumber} onChange={set("companyNumber")} placeholder="e.g. 09513886363" style={{ background: "#0f172a", border: "1px solid #1e3a5f", color: "#e2e8f0" }} />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, color: "#64748b", display: "block", marginBottom: 5, fontWeight: 500 }}>Password</label>
                    <input value={form.password} onChange={set("password")} type="password" placeholder="••••••••" style={{ background: "#0f172a", border: "1px solid #1e3a5f", color: "#e2e8f0" }} onKeyDown={e => e.key === "Enter" && handleLogin()} />
                  </div>
                </div>
              )}

              {error && <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 8, padding: "10px 12px", marginTop: 14, color: "#f87171", fontSize: 13 }}>⚠️ {error}</div>}

              <button onClick={handleLogin} disabled={loading} style={{ width: "100%", padding: "12px", background: loading ? "#1e293b" : "linear-gradient(135deg, #0ea5e9, #7c3aed)", color: "#fff", border: "none", borderRadius: 10, fontWeight: 700, fontSize: 15, marginTop: 20, cursor: loading ? "not-allowed" : "pointer", boxShadow: loading ? "none" : "0 4px 20px rgba(14,165,233,0.3)" }}>
                {loading ? "Signing in..." : "Sign In →"}
              </button>

              <button onClick={() => setMode("signup")} style={{ width: "100%", padding: "10px", background: "none", color: "#475569", border: "none", fontSize: 13, marginTop: 8, cursor: "pointer" }}>
                First time? Create Admin Account
              </button>

              <div style={{ marginTop: 16, background: "rgba(255,255,255,0.02)", borderRadius: 8, padding: "12px 14px", border: "1px solid rgba(255,255,255,0.04)" }}>
                <p style={{ fontSize: 11, color: "#334155", marginBottom: 5, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>Demo Credentials</p>
                <p style={{ fontSize: 11, color: "#475569", margin: "3px 0" }}>Admin: admin@dbm.com / admin123</p>
                <p style={{ fontSize: 11, color: "#475569", margin: 0 }}>Employee: ID: TC001 | #: 09513886363 | Pass: ravi123</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
