// client/src/Components/TicketForm.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";

export default function TicketForm({ token, userEmail, onTicketAdded, onLogout }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [technicians, setTechnicians] = useState([]);
  const [assignedTo, setAssignedTo] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch technicians
  useEffect(() => {
    if (!token) return;
    const fetchTechnicians = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/users/technicians", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setTechnicians(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Error loading technicians:", err);
        if (err.response?.status === 401 || err.response?.status === 403) {
          alert("Session expired. Please log in again.");
          onLogout();
        } else {
          alert("❌ Failed to load technicians");
        }
        setTechnicians([]);
      }
    };
    fetchTechnicians();
  }, [token, onLogout]);

  // Submit ticket
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description) return;
    setLoading(true);
    try {
      await axios.post(
        "http://localhost:5000/api/tickets",
        { title, description, createdBy: userEmail, assignedTo: assignedTo || null, status: "Open" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTitle("");
      setDescription("");
      setAssignedTo("");
      onTicketAdded();
      alert("✅ Ticket created successfully!");
    } catch (err) {
      console.error("Error creating ticket:", err);
      if (err.response?.status === 401 || err.response?.status === 403) {
        alert("Session expired. Please log in again.");
        onLogout();
      } else {
        alert("❌ Failed to create ticket");
      }
    } finally {
      setLoading(false);
    }
  };

  if (!token) return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "200px" }}>
      <div style={{ padding: "20px", border: "1px solid #ccc", borderRadius: "8px", backgroundColor: "#fff8f0", textAlign: "center" }}>
        <h3>You are logged out.</h3>
        <p>Please log in to create tickets.</p>
      </div>
    </div>
  );

  return (
    <div style={{ display: "flex", justifyContent: "center", margin: "30px 0" }}>
      <div style={{ width: "100%", maxWidth: "500px", padding: "20px", border: "1px solid #ccc", borderRadius: "8px", backgroundColor: "#f9f9f9", textAlign: "center" }}>
        <h2>Create a Ticket</h2>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px", width: "100%" }}>
          <div>
            <label>Title:</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} required style={{ width: "100%", padding: "8px", marginTop: "5px" }} disabled={loading} />
          </div>
          <div>
            <label>Description:</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} required style={{ width: "100%", padding: "8px", marginTop: "5px", minHeight: "80px" }} disabled={loading} />
          </div>
          <div>
            <label>Assign to Technician:</label>
            <select value={assignedTo} onChange={e => setAssignedTo(e.target.value)} style={{ width: "100%", padding: "8px", marginTop: "5px" }} disabled={loading || technicians.length === 0}>
              <option value="">-- Select Technician --</option>
              {technicians.map(tech => <option key={tech.id || tech.email} value={tech.email}>{tech.name ? `${tech.name} (${tech.email})` : tech.email}</option>)}
            </select>
            <p style={{ fontSize: "0.85em", marginTop: "3px" }}>Selected: {assignedTo || "None"}</p>
          </div>
          <button type="submit" disabled={loading} style={{ padding: "10px 20px", backgroundColor: loading ? "#9E9E9E" : "#4CAF50", color: "white", border: "none", borderRadius: "4px", cursor: loading ? "not-allowed" : "pointer" }}>
            {loading ? "Submitting..." : "Submit Ticket"}
          </button>
        </form>
      </div>
    </div>
  );
}
