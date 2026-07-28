import type { Case } from "../types";

export function StatsBar({ cases, threshold }: { cases: Case[]; threshold: number | null }) {
  const open = cases.filter((c) => c.status === "OPEN").length;
  const confirmed = cases.filter((c) => c.status === "CONFIRMED_FRAUD").length;
  const dismissed = cases.filter((c) => c.status === "DISMISSED").length;
  const avgScore = cases.length ? Math.round(cases.reduce((s, c) => s + c.score, 0) / cases.length) : 0;

  const stats = [
    { label: "Casos totales", value: cases.length, tone: "neutral" },
    { label: "Abiertos", value: open, tone: "warning" },
    { label: "Fraude confirmado", value: confirmed, tone: "danger" },
    { label: "Descartados", value: dismissed, tone: "success" },
    { label: "Score promedio", value: avgScore, tone: "neutral" },
    { label: "Umbral actual", value: threshold ?? "—", tone: "accent" },
  ];

  return (
    <div className="stats-bar">
      {stats.map((s) => (
        <div className={`stat-card stat-${s.tone}`} key={s.label}>
          <span className="stat-value">{s.value}</span>
          <span className="stat-label">{s.label}</span>
        </div>
      ))}
    </div>
  );
}
