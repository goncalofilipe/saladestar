import express from "express";
import { db } from "../db/connection.js";

const router = express.Router();

router.post("/", async (req, res) => {
  const { event, data } = req.body;

  await db.query(
    `INSERT INTO analytics_events (event, data, created_at)
     VALUES (?, ?, NOW())`,
    [event, JSON.stringify(data)]
  );

  res.json({ ok: true });
});

export default router;