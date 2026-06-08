import express from "express";
import { db } from "../db/connection.js";

const router = express.Router();

router.get("/dashboard", async (req, res) => {
  const [v] = await db.query("SELECT COUNT(*) as total FROM visitors");
  const [c] = await db.query("SELECT COUNT(*) as total FROM contacts");
  const [r] = await db.query("SELECT COUNT(*) as total FROM calculator_runs");

  res.json({
    visitors: v[0].total,
    contacts: c[0].total,
    calculator_runs: r[0].total,
  });
});

export default router;