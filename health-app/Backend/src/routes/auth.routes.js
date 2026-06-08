import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { db } from "../db/connection.js";
import { sendApprovalEmail } from "../utils/mailer.js";

const router = express.Router();

const secret = () => process.env.JWT_SECRET || "changeme";

export const requireAuth = (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) return res.status(401).json({ error: "Não autorizado." });
  try {
    req.admin = jwt.verify(auth.slice(7), secret());
    next();
  } catch {
    res.status(401).json({ error: "Token inválido." });
  }
};

// POST /admin/auth/register
router.post("/register", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: "Username e password são obrigatórios." });

  const [rows] = await db.query("SELECT id FROM admins WHERE username = ?", [username]);
  if (rows.length > 0) return res.status(409).json({ error: "Username já existe." });

  const hashed = await bcrypt.hash(password, 10);
  const approvalToken = crypto.randomBytes(32).toString("hex");

  await db.query(
    "INSERT INTO admins (username, active, password, approval_token, updated_at) VALUES (?, false, ?, ?, NOW())",
    [username, hashed, approvalToken]
  );

  await sendApprovalEmail({ username, approvalToken });

  res.json({ message: "Pedido enviado. Aguarda aprovação de um administrador." });
});

// POST /admin/auth/login
router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const [[admin]] = await db.query("SELECT * FROM admins WHERE username = ?", [username]);
  if (!admin) return res.status(401).json({ error: "Credenciais inválidas." });
  if (!admin.active) return res.status(403).json({ error: "Conta ainda não aprovada." });

  const ok = await bcrypt.compare(password, admin.password);
  if (!ok) return res.status(401).json({ error: "Credenciais inválidas." });

  const token = jwt.sign({ id: admin.id, username: admin.username }, secret(), { expiresIn: "7d" });
  res.json({ token, username: admin.username });
});

// GET /admin/auth/verify
router.get("/verify", requireAuth, (req, res) => {
  res.json({ ok: true, admin: req.admin });
});

// GET /admin/auth/approve/:token — info do pedido
router.get("/approve/:token", async (req, res) => {
  const [[admin]] = await db.query(
    "SELECT id, username, created_at as createdAt FROM admins WHERE approval_token = ? AND active = false",
    [req.params.token]
  );
  if (!admin) return res.status(404).json({ error: "Pedido não encontrado ou já processado." });
  res.json(admin);
});

// POST /admin/auth/approve/:token — aprovar ou rejeitar
router.post("/approve/:token", async (req, res) => {
  const { action } = req.body;
  const [[admin]] = await db.query(
    "SELECT id FROM admins WHERE approval_token = ? AND active = false",
    [req.params.token]
  );
  if (!admin) return res.status(404).json({ error: "Pedido não encontrado ou já processado." });

  const active = action === "approve" ? true : false;
  await db.query("UPDATE admins SET active = ?, updated_at = NOW() WHERE id = ?", [active, admin.id]);
  res.json({ status: action === "approve" ? "approved" : "rejected" });
});

// GET /admin/auth/pending — lista pendentes (requer auth)
router.get("/pending", requireAuth, async (req, res) => {
  const [pending] = await db.query(
    "SELECT id, username, created_at as createdAt FROM admins WHERE active = false ORDER BY created_at DESC"
  );
  res.json(pending);
});

// POST /admin/auth/pending/:id — aprovar/rejeitar por id (requer auth)
router.post("/pending/:id", requireAuth, async (req, res) => {
  const { action } = req.body;
  const [[admin]] = await db.query(
    "SELECT id FROM admins WHERE id = ? AND active = false",
    [req.params.id]
  );
  if (!admin) return res.status(404).json({ error: "Pedido não encontrado." });

  const active = action === "approve" ? true : false;
  await db.query("UPDATE admins SET active = ?, updated_at = NOW() WHERE id = ?", [active, admin.id]);
  res.json({ success: true, status: action === "approve" ? "approved" : "rejected" });
});

export default router;
