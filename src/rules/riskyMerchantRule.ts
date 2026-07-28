import { Rule, TransactionHistory } from "./Rule";
import { Transaction, RuleResult } from "../shared/types";

const RISKY = ["GAMBLING", "CRYPTO_EXCHANGE", "MONEY_TRANSFER", "ADULT"];

export const riskyMerchantRule: Rule = {
  code: "RISKY_MERCHANT",
  evaluate(tx: Transaction): RuleResult | null {
    if (RISKY.includes(tx.merchantCategory)) {
      return { code: "RISKY_MERCHANT", points: 20,
        evidence: { merchantId: tx.merchantId, merchantCategory: tx.merchantCategory } };
    }
    return null;
  },
};
