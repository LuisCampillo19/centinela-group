import { useState } from "react";
import { api } from "../api";
import type { Case } from "../types";
import { StatusBadge } from "./StatusBadge";

export function CaseDetailModal({
  case: c,
  onClose,
  onResolved,
}: {
  case: Case;
  onClose: () => void;
  onResolved: () => void;
}) {
  const [resolving, setResolving] = useState(false);

  async function resolve(status: "CONFIRMED_FRAUD" | "DISMISSED") {
    setResolving(true);
    try {
      await api.resolveCase(c.caseId, status, "analista-ui");
      onResolved();
      onClose();
    } finally {
      setResolving(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 className="mono">{c.caseId}</h2>
            <StatusBadge status={c.status} />
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>

        <div className="modal-grid">
          <div>
            <span className="dim">Cuenta</span>
            <p className="mono">{c.accountId}</p>
          </div>
          <div>
            <span className="dim">Transacción</span>
            <p className="mono">{c.transactionId}</p>
          </div>
          <div>
            <span className="dim">Score</span>
            <p>{c.score} / {c.thresholdApplied}</p>
          </div>
          <div>
            <span className="dim">Creado</span>
            <p>{new Date(c.createdAt).toLocaleString()}</p>
          </div>
        </div>

        <h3>Reglas activadas</h3>
        <div className="rule-chips">
          {c.triggeredRules.map((r) => (
            <span key={r.code} className="rule-chip">
              {r.code} <strong>+{r.points}</strong>
            </span>
          ))}
        </div>

        <h3>Explicación</h3>
        <p className="explanation">{c.explanation}</p>

        {c.status === "OPEN" ? (
          <div className="modal-actions">
            <button className="btn btn-danger" disabled={resolving} onClick={() => resolve("CONFIRMED_FRAUD")}>
              Confirmar fraude
            </button>
            <button className="btn btn-success" disabled={resolving} onClick={() => resolve("DISMISSED")}>
              Descartar
            </button>
          </div>
        ) : (
          <p className="card-footnote">
            Resuelto por {c.resolvedBy ?? "—"} el {c.resolvedAt ? new Date(c.resolvedAt).toLocaleString() : "—"}
          </p>
        )}
      </div>
    </div>
  );
}
