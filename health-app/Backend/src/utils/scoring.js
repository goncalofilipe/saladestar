// pesos por categoria
export const WEIGHTS = {
  financeiro: 0.5,
  acesso: 0.5,
};

// mapping de respostas
export const SCORE_MAP = {
  q1: {
    Sim: 50,
    Não: 0,
  },
  q2: (val) => {
    const n = parseInt(val || 0);

    if (n <= 1) return 10;
    if (n <= 3) return 30;
    return 50;
  },
};

export const calculateSubscores = (answers) => {
  return {
    financeiro: SCORE_MAP.q1[answers.q1] || 0,
    acesso: SCORE_MAP.q2(answers.q2),
  };
};

export const calculateTotalScore = (subscores) => {
  return (
    subscores.financeiro * WEIGHTS.financeiro +
    subscores.acesso * WEIGHTS.acesso
  );
};

export const getLevel = (score) => {
  if (score < 30) return "Baixo";
  if (score < 70) return "Médio";
  return "Alto";
};

export const calculateResult = (answers) => {
  const subscores = calculateSubscores(answers);
  const total = calculateTotalScore(subscores);
  const level = getLevel(total);

  return {
    subscores,
    score_total: total,
    nivel: level,
  };
};

console.log(
  calculateResult({
    q1: "Sim",
    q2: "3",
  })
);