export const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";

export function authHeaders() {
  const token = localStorage.getItem("leafify_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

