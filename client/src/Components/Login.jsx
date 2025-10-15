// client/src/App.jsx
import React, { useState } from "react";
import "./styles.css";
import TicketList from "./Components/TicketList";
import TicketForm from "./Components/TicketForm";
import axios from "axios";

function App() {
  const [token, setToken] = useState(null);
  const [userEmail, setUserEmail] = useState("");
  const [userRole, setUserRole] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // -------------------- Login State --------------------
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // -------------------- Login Handler --------------------
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/api/login", {
        email: loginEmail,
        password: loginPassword,
      });
      setToken(res.data.token);
      setUserEmail(res.data.email);
      setUserRole(res.data.role);
      setLoginEmail("");
      setLoginPassword("");
      alert(`✅ Logged in as ${res.data.role}`);
    } catch (err) {
      console.error("Login failed:", err);
      alert("❌ Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  // -------------------- Ticket Refresh --------------------
  const handleTicketAdded = () => {
    setRefreshKey((prev) => prev + 1);
  };

  // -------------------- Logout --------------------
  const handleLogout = () => {
    setToken(null);
    setUserEmail("");
    setUserRole("");
    setRefreshKey(0);
    alert("You have been logged out");
  };

  // -------------------- Render Login Form --------------------
  if (!token) {
    return (
      <div style={{ padding: "20px", maxWidth: "400px", margin: "auto" }}>
        <h1>🎟️ Imigi Helpdesk Login</h1>
        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: "10px" }}>
            <label>Email: </label>
            <input
              type="email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              required
              style={{ width: "100%", padding: "5px" }}
            />
          </div>
          <div style={{ marginBottom: "10px" }}>
            <label>Password: </label>
            <input
              type="password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              required
              style={{ width: "100%", padding: "5px" }}
            />
          </div>
          <button
            type="submit"
            style={{ padding: "6px 12px", cursor: "pointer" }}
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    );
  }

  // -------------------- Render Dashboard --------------------
  return (
    <div style={{ padding: "20px" }}>
      <h1>🎟️ Imigi Helpdesk</h1>

      <TicketForm
        token={token}
        userEmail={userEmail}
        onTicketAdded={handleTicketAdded}
        onLogout={handleLogout}
      />

      <TicketList
        key={refreshKey}
        token={token}
        userEmail={userEmail}
        userRole={userRole}
        refreshKey={refreshKey}
      />
    </div>
  );
}

export default App;
