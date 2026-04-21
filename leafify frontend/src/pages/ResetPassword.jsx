import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { API_BASE } from "../lib/api";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const t = params.get("token") || "";
    setToken(t);
  }, [location.search]);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("Resetting password...");
    try {
      const res = await fetch(`${API_BASE}/auth/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, new_password: password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Reset failed");
      setMessage("Password reset. Redirecting to sign in...");
      setTimeout(() => navigate("/signin"), 1200);
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-lime-50 via-green-100 to-emerald-100 p-6">
      <form onSubmit={handleSubmit} className="w-full max-w-sm bg-white rounded-xl shadow p-6 space-y-4">
        <h1 className="text-2xl font-bold text-emerald-700">Reset Password</h1>
        <input className="w-full border rounded p-2" placeholder="New password" type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
        <button className="w-full bg-emerald-600 text-white rounded p-2 font-semibold">Reset password</button>
        <div className="text-sm text-gray-600">
          <Link to="/signin" className="text-emerald-700">Back to sign in</Link>
        </div>
        {message && <div className="text-sm text-emerald-700">{message}</div>}
      </form>
    </div>
  );
}

