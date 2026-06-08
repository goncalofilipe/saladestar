import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import visitorRoutes from "./routes/visitors.routes.js";
import contactRoutes from "./routes/contacts.routes.js";
import calculatorRoutes from "./routes/calculator.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import analyticsRoutes from "./routes/analytics.routes.js";
import authRoutes from "./routes/auth.routes.js";

dotenv.config();

const app = express();

app.use(cors({
  origin: process.env.ALLOWED_ORIGIN || "*",
}));
app.use(express.json());

// routes
app.use("/visitor", visitorRoutes);
app.use("/contacts", contactRoutes);
app.use("/calculator", calculatorRoutes);
app.use("/admin", adminRoutes);
app.use("/admin/auth", authRoutes);
app.use("/analytics", analyticsRoutes);

// teste
app.get("/test", (req, res) => {
  res.json({ ok: true });
});

app.listen(process.env.PORT || 3001, () => {
  console.log("Backend running on port " + (process.env.PORT || 3001));
});