import type { CaseStatus } from "../types";

const LABELS: Record<CaseStatus, string> = {
  OPEN: "Abierto",
  CONFIRMED_FRAUD: "Fraude confirmado",
  DISMISSED: "Descartado",
};

export function StatusBadge({ status }: { status: CaseStatus }) {
  return <span className={`badge badge-${status.toLowerCase()}`}>{LABELS[status]}</span>;
}
