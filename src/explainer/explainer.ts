import { ScoringResult, RuleResult } from "../shared/types";

const tpl: Record<string, (r: RuleResult) => string> = {
  VELOCITY: (r) =>
    `Se detectaron ${r.evidence.txCount} transacciones en los últimos ${r.evidence.windowMinutes} minutos (línea base: ${r.evidence.baselineRate}).`,
  AMOUNT_ANOMALY: (r) =>
    `Monto de $${Number(r.evidence.amount).toLocaleString()} supera en ${r.evidence.multiplier}x el promedio histórico de la cuenta ($${Number(r.evidence.historicalAvg).toLocaleString()}).`,
  IMPOSSIBLE_TRAVEL: (r) =>
    `Transacción anterior en ${r.evidence.prevCity} hace ${r.evidence.minutesElapsed} minutos; la actual es en ${r.evidence.currentCity}, a ${r.evidence.distanceKm} km de distancia (desplazamiento imposible en ese tiempo).`,
  RISKY_MERCHANT: (r) =>
    `Comercio/categoría de riesgo: ${r.evidence.merchantCategory} (+${r.points} puntos).`,
};

export function generateExplanation(s: ScoringResult): string {
  const header = `Transacción marcada con score ${s.score} (umbral: ${s.thresholdApplied}).\n`;
  return header + s.triggeredRules.map(r => tpl[r.code]?.(r) ?? `${r.code}: +${r.points} puntos`).join("\n");
}
