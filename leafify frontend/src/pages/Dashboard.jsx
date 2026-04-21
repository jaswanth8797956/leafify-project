import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE } from "../lib/api";

export default function Dashboard() {
  const [scans, setScans] = useState([]);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("leafify_token");
    if (!token) {
      navigate("/signin");
      return;
    }
    async function load() {
      try {
        const res = await fetch(`${API_BASE}/me/scans?limit=100`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) {
          navigate("/signin");
          return;
        }
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || "Failed to fetch scans");
        setScans(data);
      } catch (e) {
        setMessage(e.message);
      }
    }
    load();
  }, [navigate]);

  function signOut() {
    localStorage.removeItem("leafify_token");
    navigate("/signin");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-lime-50 via-green-100 to-emerald-100 p-6">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-emerald-700">My Leaf Scans</h1>
          <div className="space-x-3">
            <Link to="/scanner" className="text-white bg-emerald-600 px-3 py-2 rounded">Scan New Leaf</Link>
            <button onClick={signOut} className="text-emerald-700 underline">Sign out</button>
          </div>
        </div>
        {message && <div className="mt-2 text-sm text-red-600">{message}</div>}
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="text-emerald-700">
                <th className="p-2">Time</th>
                <th className="p-2">File</th>
                <th className="p-2">Prediction</th>
                <th className="p-2">Confidence</th>
              </tr>
            </thead>
            <tbody>
              {scans.map((s) => (
                <tr key={s.id} className="border-t">
                  <td className="p-2">{new Date(s.created_at).toLocaleString()}</td>
                  <td className="p-2">{s.filename}</td>
                  <td className="p-2">{s.prediction}</td>
                  <td className="p-2">{s.confidence.toFixed ? s.confidence.toFixed(2) + '%' : s.confidence}</td>
                </tr>
              ))}
              {scans.length === 0 && (
                <tr>
                  <td className="p-2" colSpan={4}>No scans yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

