// client/src/App.jsx
import React, { useState } from "react";
import "./styles.css";
import TicketList from "./Components/TicketList";
import TicketForm from "./Components/TicketForm";
import axios from "axios";

// -------------------- Login Form Component --------------------
function LoginForm({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/api/login", { email, password });
      onLogin(res.data); // { token, email, role }
    } catch (err) {
      console.error("Login failed:", err);
      alert("❌ Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        padding: "20px",
        maxWidth: "400px",
        margin: "50px auto",
        border: "1px solid #ccc",
        borderRadius: "8px",
        backgroundColor: "#fafafa",
      }}
    >
      <h2 style={{ textAlign: "center" }}>Login</h2>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "10px" }}>
          <label>Email:</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: "100%", padding: "8px", marginTop: "5px" }}
          />
        </div>
        <div style={{ marginBottom: "10px" }}>
          <label>Password:</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: "100%", padding: "8px", marginTop: "5px" }}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: "10px",
            backgroundColor: "#4CAF50",
            color: "#fff",
            border: "none",
            borderRadius: "4px",
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}

// -------------------- Main App Component --------------------
function App() {
  const [token, setToken] = useState(null);
  const [userEmail, setUserEmail] = useState("");
  const [userRole, setUserRole] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // Handle login from LoginForm
  const handleLogin = ({ token, email, role }) => {
    setToken(token);
    setUserEmail(email);
    setUserRole(role);
  };

  // Trigger ticket list refresh
  const handleTicketAdded = () => setRefreshKey((prev) => prev + 1);

  // Logout: clears token and resets state
  const handleLogout = () => {
    setToken(null);
    setUserEmail("");
    setUserRole("");
    setRefreshKey(0);
    alert("You have been logged out.");
  };

  // Show login form if not logged in
  if (!token) return <LoginForm onLogin={handleLogin} />;

  return (
    <div style={{ padding: "20px", maxWidth: "900px", margin: "auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>🎟️ Imigi Helpdesk</h1>
        <button
          onClick={handleLogout}
          style={{
            backgroundColor: "red",
            color: "#fff",
            border: "none",
            padding: "6px 12px",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </div>

      {/* Ticket Creation Form */}
      <TicketForm
        token={token}
        userEmail={userEmail}
        onTicketAdded={handleTicketAdded}
        onLogout={handleLogout} // passed down for token-expiry handling
      />

      {/* Ticket List */}
      <TicketList
        key={refreshKey} // Forces re-render on ticket addition
        token={token}
        userEmail={userEmail}
        userRole={userRole}
        refreshKey={refreshKey}
        onLogout={handleLogout} // passed down for token-expiry handling
      />
    </div>
  );
}

export default App;
