// client/src/Components/TicketList.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";

export default function TicketList({ token, userEmail, userRole, refreshKey, onLogout }) {
  const [tickets, setTickets] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [loadingTickets, setLoadingTickets] = useState({});

  // Fetch tickets
  const fetchTickets = async () => {
    if (!token) return;
    try {
      const res = await axios.get("http://localhost:5000/api/tickets", { headers: { Authorization: `Bearer ${token}` } });
      setTickets(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching tickets:", err);
      if (err.response?.status === 401 || err.response?.status === 403) { alert("Session expired. Please log in again."); onLogout(); }
      else alert("❌ Failed to load tickets");
      setTickets([]);
    }
  };

  // Fetch technicians
  const fetchTechnicians = async () => {
    if (!token) return;
    try {
      const res = await axios.get("http://localhost:5000/api/users/technicians", { headers: { Authorization: `Bearer ${token}` } });
      setTechnicians(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching technicians:", err);
      setTechnicians([]);
    }
  };

  useEffect(() => { fetchTickets(); fetchTechnicians(); }, [refreshKey, token]);

  // Update ticket
  const updateTicket = async (ticketId, status, assignedTo) => {
    setLoadingTickets(prev => ({ ...prev, [ticketId]: true }));
    try {
      await axios.put(`http://localhost:5000/api/tickets/${ticketId}`, { status, assignedTo }, { headers: { Authorization: `Bearer ${token}` } });
      setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status, assignedTo } : t));
    } catch (err) {
      console.error("Error updating ticket:", err);
      if (err.response?.status === 401 || err.response?.status === 403) { alert("Session expired. Please log in again."); onLogout(); }
      else alert("❌ Failed to update ticket");
    } finally { setLoadingTickets(prev => ({ ...prev, [ticketId]: false })); }
  };

  if (!token) return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "200px" }}>
      <div style={{ padding: "20px", border: "1px solid #ccc", borderRadius: "8px", backgroundColor: "#fff8f0", textAlign: "center" }}>
        <h3>You are logged out.</h3>
        <p>Please log in to view tickets.</p>
      </div>
    </div>
  );

  return (
    <div style={{ display: "flex", justifyContent: "center", margin: "30px 0" }}>
      <div style={{ width: "100%", maxWidth: "600px" }}>
        <h2 style={{ textAlign: "center", marginBottom: "20px" }}>Tickets</h2>
        {tickets.length === 0 ? <p style={{ textAlign: "center" }}>No tickets found.</p> : (
          <ul style={{ listStyle: "none", padding: 0 }}>
            {tickets.map(ticket => (
              <li key={ticket.id} style={{ marginBottom: "20px", borderBottom: "1px solid #ccc", backgroundColor: "#fefefe", borderRadius: "4px", padding: "10px", opacity: loadingTickets[ticket.id] ? 0.6 : 1 }}>
                <strong>{ticket.title}</strong> - {ticket.description}<br />

                <label>Status:</label>
                <select
                  value={ticket.status}
                  onChange={e => updateTicket(ticket.id, e.target.value, ticket.assignedTo)}
                  disabled={loadingTickets[ticket.id]}
                  style={{ marginLeft: "5px", padding: "5px", marginBottom: "5px" }}
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Pending">Pending</option>
                  <option value="Resolved">Resolved</option>
                </select>
                <br />

                <label>Assigned To:</label>{" "}
                {ticket.assignedTo ? (
                  <span>{ticket.assignedTo}</span> // assigned tickets are read-only
                ) : userRole === "technician" ? (
                  <button
                    onClick={() => updateTicket(ticket.id, ticket.status, userEmail)}
                    disabled={loadingTickets[ticket.id]}
                    style={{ marginLeft: "5px", padding: "4px 10px", borderRadius: "4px", cursor: loadingTickets[ticket.id] ? "not-allowed" : "pointer" }}
                  >
                    {loadingTickets[ticket.id] ? "Assigning..." : "Assign to Me"}
                  </button>
                ) : (
                  <select
                    value={ticket.assignedTo || ""}
                    onChange={e => updateTicket(ticket.id, ticket.status, e.target.value || null)}
                    disabled={loadingTickets[ticket.id] || technicians.length === 0}
                    style={{ marginLeft: "5px", padding: "5px", marginBottom: "5px" }}
                  >
                    <option value="">Unassigned</option>
                    {technicians.map(tech => <option key={tech.id || tech.email} value={tech.email}>{tech.name ? `${tech.name} (${tech.email})` : tech.email}</option>)}
                  </select>
                )}

                {/* Quick resolve button for technicians */}
                {userRole === "technician" && ticket.status !== "Resolved" && (
                  <div style={{ textAlign: "center", marginTop: "5px" }}>
                    <button
                      onClick={() => updateTicket(ticket.id, "Resolved", ticket.assignedTo)}
                      disabled={loadingTickets[ticket.id]}
                      style={{ padding: "4px 10px", borderRadius: "4px", backgroundColor: "#4CAF50", color: "white", border: "none", cursor: loadingTickets[ticket.id] ? "not-allowed" : "pointer" }}
                    >
                      {loadingTickets[ticket.id] ? "Updating..." : "Mark Resolved"}
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
