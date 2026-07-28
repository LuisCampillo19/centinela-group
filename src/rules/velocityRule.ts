import { Rule, TransactionHistory } from "./Rule";
import { Transaction, RuleResult } from "../shared/types";

export const velocityRule: Rule = {
  code: "VELOCITY",
  evaluate(tx: Transaction, history: TransactionHistory): RuleResult | null {
    const window = 5;
    const cutoff = new Date(Date.now() - window * 60000);
    const count = history.recent.filter(t => new Date(t.timestamp) >= cutoff).length;
    if (count >= 3) {
      return { code: "VELOCITY", points: 35,
        evidence: { txCount: count, windowMinutes: window, baselineRate: "1 cada 5 min" } };
    }
    return null;
  },
};
