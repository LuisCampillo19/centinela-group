import type { Case } from "../types";
import { StatusBadge } from "./StatusBadge";

function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diffMs / 60000);
  if (mins < 1) return "hace instantes";
  if (mins < 60) return `hace ${mins} min`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `hace ${hours} h`;
  return new Date(iso).toLocaleDateString();
}

export function CasesTable({
  cases,
  loading,
  onSelect,
}: {
  cases: Case[];
  loading: boolean;
  onSelect: (c: Case) => void;
}) {
  return (
    <div className="card card-flex">
      <div className="card-header-row">
        <h2>Casos</h2>
        {loading && <span className="live-dot" title="Actualizando…" />}
      </div>

      {cases.length === 0 ? (
        <p className="empty-state">
          {loading ? "Cargando casos…" : "Aún no hay casos abiertos. Envía una transacción sospechosa para generar uno."}
        </p>
      ) : (
        <div className="table-scroll">
          <table className="cases-table">
            <thead>
              <tr>
                <th>Caso</th>
                <th>Cuenta</th>
                <th>Score</th>
                <th>Estado</th>
                <th>Creado</th>
              </tr>
            </thead>
            <tbody>
              {cases.map((c) => (
                <tr key={c.caseId} onClick={() => onSelect(c)} className="clickable-row">
                  <td className="mono">{c.caseId}</td>
                  <td className="mono">{c.accountId}</td>
                  <td>
                    <span className="score-pill">
                      {c.score} <span className="score-threshold">/ {c.thresholdApplied}</span>
                    </span>
                  </td>
                  <td><StatusBadge status={c.status} /></td>
                  <td className="dim">{relativeTime(c.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
