const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const getToken = () => localStorage.getItem("dbm_token");
const headers = () => ({ "Content-Type": "application/json", ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}) });
export const api = {
  get: (path) => fetch(`${BASE}${path}`, { headers: headers() }).then(r => r.json()),
  post: (path, body) => fetch(`${BASE}${path}`, { method: "POST", headers: headers(), body: JSON.stringify(body) }).then(r => r.json()),
  patch: (path, body) => fetch(`${BASE}${path}`, { method: "PATCH", headers: headers(), body: JSON.stringify(body) }).then(r => r.json()),
  delete: (path) => fetch(`${BASE}${path}`, { method: "DELETE", headers: headers() }).then(r => r.json()),
};
export default api;
