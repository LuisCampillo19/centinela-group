import { useCallback, useEffect, useState } from "react";
import { Header } from "./components/Header";
import { StatsBar } from "./components/StatsBar";
import { TransactionForm } from "./components/TransactionForm";
import { ThresholdControl } from "./components/ThresholdControl";
import { CasesTable } from "./components/CasesTable";
import { CaseDetailModal } from "./components/CaseDetailModal";
import { api } from "./api";
import type { Case } from "./types";

const POLL_MS = 4000;

export default function App() {
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [threshold, setThreshold] = useState<number | null>(null);
  const [selected, setSelected] = useState<Case | null>(null);

  const refresh = useCallback(async () => {
    try {
      const data = await api.listCases();
      setCases(data);
    } catch {
      /* el punto de conexión en el header ya refleja el error */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, POLL_MS);
    return () => clearInterval(id);
  }, [refresh]);

  return (
    <div className="app-shell">
      <Header />
      <main className="app-main">
        <StatsBar cases={cases} threshold={threshold} />

        <div className="content-grid">
          <div className="content-col-side">
            <TransactionForm onSent={() => setTimeout(refresh, 1500)} />
            <ThresholdControl onChange={setThreshold} />
          </div>
          <div className="content-col-main">
            <CasesTable cases={cases} loading={loading} onSelect={setSelected} />
          </div>
        </div>
      </main>

      {selected && (
        <CaseDetailModal
          case={selected}
          onClose={() => setSelected(null)}
          onResolved={refresh}
        />
      )}
    </div>
  );
}
