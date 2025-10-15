import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { openDb } from "./db.js";
import ticketRoutes from "./routes/tickets.js";
import userRoutes from "./routes/userRoutes.js";

const PORT = 5000;
const SECRET = "imigi_secret";

async function startServer() {
  // -------------------- INITIALIZE APP --------------------
  const app = express();

  // -------------------- MIDDLEWARE --------------------
  app.use(cors());
  app.use(express.json());

  // -------------------- DATABASE INIT --------------------
  const db = await openDb();

  // Create tables if they don't exist
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE,
      password TEXT,
      role TEXT
    );

    CREATE TABLE IF NOT EXISTS tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      description TEXT,
      status TEXT DEFAULT 'Open',
      assignedTo TEXT,
      createdBy TEXT
    );
  `);

  // Seed demo users if none exist
  const existingUsers = await db.all("SELECT * FROM users");
  if (existingUsers.length === 0) {
    const hash = await bcrypt.hash("password", 10);
    await db.run("INSERT INTO users (email, password, role) VALUES (?, ?, ?)", "user1@example.com", hash, "user");
    await db.run("INSERT INTO users (email, password, role) VALUES (?, ?, ?)", "tech1@example.com", hash, "technician");
    console.log("✅ Demo users added");
  }

  // -------------------- ROUTES --------------------
  
  // User routes (after db init)
  app.use("/api/users", userRoutes(db));

  // Ticket routes
  app.use("/api/tickets", ticketRoutes(db));

  // Login route
  app.post("/api/login", async (req, res) => {
    const { email, password } = req.body;
    const user = await db.get("SELECT * FROM users WHERE email = ?", [email]);
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: "Invalid credentials" });

    const token = jwt.sign({ id: user.id, role: user.role }, SECRET);
    res.json({ token, role: user.role, email: user.email });
  });

  // -------------------- START SERVER --------------------
  app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
  });
}

// Start the server
startServer().catch((err) => console.error(err));
