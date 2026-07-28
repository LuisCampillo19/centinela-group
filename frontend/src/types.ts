export interface Location {
  city: string;
  country: string;
  lat: number;
  lon: number;
}

export interface TransactionInput {
  accountId: string;
  amount: number;
  currency: string;
  merchantId: string;
  merchantCategory: string;
  location: Location;
}

export interface RuleResult {
  code: string;
  points: number;
  evidence: Record<string, unknown>;
}

export type CaseStatus = "OPEN" | "CONFIRMED_FRAUD" | "DISMISSED";

export interface AuditEntry {
  action: string;
  performedBy: string;
  timestamp: string;
}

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
