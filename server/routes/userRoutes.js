import express from "express";
import jwt from "jsonwebtoken";

const router = express.Router();
const SECRET = "imigi_secret"; // Must match server.js secret

// -------------------- JWT Middleware --------------------
export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded; // contains { id, role }
    next();
  } catch (err) {
    console.error("JWT verification failed:", err);
    return res.status(403).json({ message: "Invalid token" });
  }
};

// -------------------- User Routes --------------------
export default function userRoutes(db) {
  // GET /api/users/technicians
  router.get("/technicians", verifyToken, async (req, res) => {
    try {
      const technicians = await db.all(
        "SELECT id, email, role FROM users WHERE role = 'technician'"
      );

      // Return an empty array if no technicians exist
      res.json(technicians || []);
    } catch (err) {
      console.error("Error fetching technicians:", err);
      res.status(500).json({ message: "Server error fetching technicians" });
    }
  });

  return router;
}
