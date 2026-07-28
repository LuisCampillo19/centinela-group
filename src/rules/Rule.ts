import { Transaction, RuleResult } from "../shared/types";

export interface TransactionHistory {
  recent: Transaction[];
  lastTransaction: Transaction | null;
  accountAverage: number;
}

export interface Rule {
  code: string;
  evaluate(tx: Transaction, history: TransactionHistory): RuleResult | null;
}
