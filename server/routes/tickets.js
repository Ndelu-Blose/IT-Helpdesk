import express from "express";

// The router function now accepts db as a parameter
export default function ticketRoutes(db) {
  const router = express.Router();

  // GET all tickets
  router.get("/", async (req, res) => {
    try {
      const tickets = await db.all("SELECT * FROM tickets");
      res.json(tickets);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error" });
    }
  });

  // POST create a ticket
  router.post("/", async (req, res) => {
    const { title, description, createdBy } = req.body;
    try {
      const result = await db.run(
        "INSERT INTO tickets (title, description, status, createdBy) VALUES (?, ?, ?, ?)",
        title,
        description,
        "Open",
        createdBy
      );
      res.json({ message: "Ticket created", ticketId: result.lastID });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error" });
    }
  });

  // PUT update a ticket
  router.put("/:id", async (req, res) => {
    const { id } = req.params;
    const { status, assignedTo } = req.body;
    try {
      const ticket = await db.get("SELECT * FROM tickets WHERE id = ?", id);
      if (!ticket) return res.status(404).json({ error: "Ticket not found" });

      await db.run(
        "UPDATE tickets SET status = COALESCE(?, status), assignedTo = COALESCE(?, assignedTo) WHERE id = ?",
        status,
        assignedTo,
        id
      );

      res.json({ message: "Ticket updated" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error" });
    }
  });

  return router;
}
