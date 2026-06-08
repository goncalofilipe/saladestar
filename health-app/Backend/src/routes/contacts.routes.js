import express from "express";
import { db } from "../db/connection.js";

const router = express.Router();

router.post("/", async (req, res) => {
  const { name, email, visitor_id } = req.body;

  const [[existing]] = await db.query(
    "SELECT id FROM contacts WHERE email = ?",
    [email]
  );

  if (existing) {
    return res.json({ success: true, alreadyExists: true, id: existing.id });
  }

  const [result] = await db.query(
    `INSERT INTO contacts (visitor_id, full_name, email, source,
     accepted_terms, accepted_terms_at,
     accepted_privacy_policy, accepted_privacy_policy_at,
     created_at, updated_at)
     VALUES (?, ?, ?, 'feedback_form', 1, NOW(), 1, NOW(), NOW(), NOW())`,
    [visitor_id, name, email]
  );

  res.json({ success: true, id: result.insertId });
});

router.get("/", async (req, res) => {
  const [rows] = await db.query("SELECT * FROM contacts");
  res.json(rows);
});

export default router;