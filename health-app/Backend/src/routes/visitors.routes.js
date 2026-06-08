import express from "express";
import { db } from "../db/connection.js";
import crypto from "crypto";

const router = express.Router();

router.post("/", async (req, res) => {
  const uuid = crypto.randomUUID();

  const result = await db.query(
    `INSERT INTO visitors (uuid, first_seen_at, last_seen_at, created_at, updated_at)
     VALUES (?, NOW(), NOW(), NOW(), NOW())`,
    [uuid]
  );

  res.json({
    id: result[0].insertId,
    uuid,
  });
});

router.get("/", async (req, res) => {
  const [rows] = await db.query("SELECT * FROM visitors");
  res.json(rows);
});

export default router;