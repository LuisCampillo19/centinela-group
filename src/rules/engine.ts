import { Transaction, RuleResult } from "../shared/types";
import { Rule, TransactionHistory } from "./Rule";
import { velocityRule } from "./velocityRule";
import { amountRule } from "./amountRule";
import { impossibleTravelRule } from "./impossibleTravelRule";
import { riskyMerchantRule } from "./riskyMerchantRule";

const allRules: Rule[] = [velocityRule, amountRule, impossibleTravelRule, riskyMerchantRule];

export function evaluateTransaction(tx: Transaction, history: TransactionHistory): { score: number; triggeredRules: RuleResult[] } {
  const triggered: RuleResult[] = [];
  for (const rule of allRules) {
    const r = rule.evaluate(tx, history);
    if (r) triggered.push(r);
  }
  return { score: triggered.reduce((s, r) => s + r.points, 0), triggeredRules: triggered };
}
