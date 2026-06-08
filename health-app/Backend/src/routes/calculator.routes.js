import express from "express";
import { db } from "../db/connection.js";
import { calculateResult } from "../utils/scoring.js";

const router = express.Router();

const calculateScore = (answers) => {
  let score = 0;

  if (answers.q1 === "Sim") score += 50;
  if (parseInt(answers.q2 || 0) > 2) score += 50;

  return score;
};

const label = (s) =>
  s <= 30 ? "Baixo" : s <= 70 ? "Médio" : "Alto";

router.post("/", async (req, res) => {
  const { answers, visitor_id } = req.body;

  const score = calculateScore(answers);

  await db.query(
    `INSERT INTO calculator_runs (visitor_id, answers, score, created_at)
     VALUES (?, ?, ?, NOW())`,
    [visitor_id, JSON.stringify(answers), score]
  );


  

const result = calculateResult(answers);

await db.query(
  `INSERT INTO calculator_runs (visitor_id, answers, score, created_at)
   VALUES (?, ?, ?, NOW())`,
  [visitor_id, JSON.stringify(answers), result.score_total]
);

res.json(result);
  res.json({
    score,
    label: label(score),
  });
});

export default router;