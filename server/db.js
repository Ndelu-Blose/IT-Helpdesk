// server/db.js
import sqlite3 from "sqlite3";
import { open } from "sqlite";
import bcrypt from "bcryptjs";
import path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export async function openDb() {
  try {
    // ✅ Resolve path relative to this file (not the working directory)
    const dbPath = path.join(__dirname, "database.db");

    // ✅ Ensure the folder exists
    console.log("📁 Using database file:", dbPath);

    const db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    });

    console.log("✅ Connected to SQLite database");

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

    // Insert demo users if table empty
    const users = await db.all("SELECT * FROM users");
    if (users.length === 0) {
      const demoUsers = [
        { email: "user1@example.com", password: "password", role: "user" },
        { email: "user2@example.com", password: "password", role: "user" },
        { email: "tech1@example.com", password: "password", role: "technician" },
        { email: "tech2@example.com", password: "password", role: "technician" },
      ];

      for (const u of demoUsers) {
        const hashed = await bcrypt.hash(u.password, 10);
        await db.run(
          "INSERT INTO users (email, password, role) VALUES (?, ?, ?)",
          u.email,
          hashed,
          u.role
        );
      }
      console.log("👤 Demo users inserted");
    }

    // Insert demo tickets if empty
    const tickets = await db.all("SELECT * FROM tickets");
    if (tickets.length === 0) {
      const demoTickets = [
        {
          title: "Cannot connect to VPN",
          description: "VPN fails to connect on Windows 10",
          status: "Open",
          assignedTo: null,
          createdBy: "user1@example.com",
        },
        {
          title: "Email not syncing",
          description: "Outlook email not updating",
          status: "In Progress",
          assignedTo: "tech1@example.com",
          createdBy: "user2@example.com",
        },
        {
          title: "Software installation request",
          description: "Need Photoshop installed",
          status: "Pending",
          assignedTo: null,
          createdBy: "user1@example.com",
        },
        {
          title: "Computer running slow",
          description: "Laptop freezes randomly",
          status: "Resolved",
          assignedTo: "tech2@example.com",
          createdBy: "user2@example.com",
        },
      ];

      for (const t of demoTickets) {
        await db.run(
          "INSERT INTO tickets (title, description, status, assignedTo, createdBy) VALUES (?, ?, ?, ?, ?)",
          t.title,
          t.description,
          t.status,
          t.assignedTo,
          t.createdBy
        );
      }
      console.log("🎟️ Demo tickets inserted");
    }

    return db;
  } catch (err) {
    console.error("❌ Error opening database:", err);
    throw err;
  }
}
