export interface Transaction {
  transactionId: string;
  accountId: string;
  amount: number;
  currency: string;
  merchantId: string;
  merchantCategory: string;
  location: { city: string; country: string; lat: number; lon: number };
  timestamp: string;
  correlationId: string;
}

export interface RuleResult {
  code: string;
  points: number;
  evidence: Record<string, unknown>;
}

export interface ScoringResult {
  transactionId: string;
  accountId: string;
  correlationId: string;
  score: number;
  thresholdApplied: number;
  decision: "APPROVED" | "CASE_OPENED";
  triggeredRules: RuleResult[];
  timestamp: string;
}

export interface AuditEntry {
  action: string;
  performedBy: string;
  timestamp: string;
}

export type CaseStatus = "OPEN" | "CONFIRMED_FRAUD" | "DISMISSED";

export interface Case {
  id: string;
  caseId: string;
  transactionId: string;
  accountId: string;
  score: number;
  thresholdApplied: number;
  triggeredRules: RuleResult[];
  explanation: string;
  status: CaseStatus;
  assignedTo: string | null;
  createdAt: string;
  resolvedAt: string | null;
  resolvedBy: string | null;
  auditLog: AuditEntry[];
}
