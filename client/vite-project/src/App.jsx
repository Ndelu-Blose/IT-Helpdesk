import { useState, useEffect } from "react";
import reactLogo from "./assets/react.svg";
import viteLogo from "/vite.svg";
import axios from "axios";
import TicketForm from "./Components/TicketForm";
import TicketList from "./Components/TicketList";
import "./App.css";

function App() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(false);

  // Fetch tickets from backend
  useEffect(() => {
    const fetchTickets = async () => {
      try {
        setLoading(true);
        const res = await axios.get("http://localhost:5000/api/tickets");
        setTickets(res.data);
      } catch (err) {
        console.error("❌ Error fetching tickets:", err);
        setError("Failed to load tickets. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    fetchTickets();
  }, [refresh]);

  // Trigger re-fetch when a new ticket is created
  const handleTicketCreated = () => {
    setRefresh((prev) => !prev);
  };

  return (
    <>
      <div>
        {/* Keep original Vite + React logos */}
        <a href="https://vite.dev" target="_blank" rel="noreferrer">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank" rel="noreferrer">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>

      <h1>🎟️ Imigi Helpdesk</h1>

      <div className="card">
        <TicketForm onTicketCreated={handleTicketCreated} />

        {loading ? (
          <p>⏳ Loading tickets...</p>
        ) : error ? (
          <p style={{ color: "red" }}>{error}</p>
        ) : (
          <TicketList tickets={tickets} />
        )}
      </div>

      <p className="read-the-docs">
        Add a ticket above — updates instantly after submission 🚀
      </p>
    </>
  );
}

export default App;
