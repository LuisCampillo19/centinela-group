import { Rule, TransactionHistory } from "./Rule";
import { Transaction, RuleResult } from "../shared/types";

export const amountRule: Rule = {
  code: "AMOUNT_ANOMALY",
  evaluate(tx: Transaction, history: TransactionHistory): RuleResult | null {
    if (history.accountAverage === 0) return null;
    const mult = tx.amount / history.accountAverage;
    if (mult >= 5) {
      return { code: "AMOUNT_ANOMALY", points: 30,
        evidence: { amount: tx.amount, historicalAvg: Math.round(history.accountAverage), multiplier: Math.round(mult * 10) / 10 } };
    }
    return null;
  },
};
