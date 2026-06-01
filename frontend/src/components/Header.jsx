import React from "react";
import { useAuth } from "../App";

export default function Header({ onMenuClick }) {
  const { user } = useAuth();
  const roleColors = { admin: "#ef4444", meta_worker: "#f59e0b", telecaller: "#22c55e" };
  return (
    <header style={{ background: "#0f172a", borderBottom: "1px solid #1e293b", padding: "0 20px", height: 56, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 40 }}>
      <button onClick={onMenuClick} style={{ background: "none", border: "none", color: "#64748b", fontSize: 20, padding: "4px 8px", borderRadius: 6 }}>☰</button>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, background: "#1e293b", padding: "4px 12px", borderRadius: 20, border: "1px solid #334155" }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: roleColors[user?.role] || "#22c55e", display: "inline-block" }} />
          <span style={{ fontSize: 12, color: "#94a3b8", textTransform: "capitalize" }}>{user?.role?.replace("_", " ")}</span>
        </div>
        {user?.employeeId && (
          <span style={{ fontSize: 12, color: "#64748b", background: "#1e293b", padding: "4px 10px", borderRadius: 20, border: "1px solid #334155" }}>{user.employeeId}</span>
        )}
      </div>
    </header>
  );
}
