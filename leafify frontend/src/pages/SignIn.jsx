import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { API_BASE } from "../lib/api";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("Signing in...");
    try {
      const form = new URLSearchParams();
      form.append("username", email);
      form.append("password", password);
      const res = await fetch(`${API_BASE}/auth/token`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: form.toString(),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Sign-in failed");
      localStorage.setItem("leafify_token", data.access_token);
      setMessage("Success! Redirecting...");
      navigate("/dashboard");
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-lime-50 via-green-100 to-emerald-100 p-6">
      <form onSubmit={handleSubmit} className="w-full max-w-sm bg-white rounded-xl shadow p-6 space-y-4">
        <h1 className="text-2xl font-bold text-emerald-700">Sign In</h1>
        <input className="w-full border rounded p-2" placeholder="Email" type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
        <input className="w-full border rounded p-2" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
        <button className="w-full bg-emerald-600 text-white rounded p-2 font-semibold">Sign In</button>
        <div className="text-sm text-gray-600">
          <Link to="/forgot-password" className="text-emerald-700">Forgot password?</Link>
        </div>
        <div className="text-sm text-gray-600">
          No account? <Link to="/signup" className="text-emerald-700">Sign up</Link>
        </div>
        {message && <div className="text-sm text-red-600">{message}</div>}
      </form>
    </div>
  );
}

