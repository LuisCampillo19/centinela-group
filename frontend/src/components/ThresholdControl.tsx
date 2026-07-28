import { useEffect, useState } from "react";
import { api } from "../api";

export function ThresholdControl({ onChange }: { onChange?: (t: number) => void }) {
  const [current, setCurrent] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      const { threshold } = await api.getThreshold();
      setCurrent(threshold);
      setDraft(String(threshold));
      onChange?.(threshold);
    } catch {
      /* silencioso: el banner de conexión ya informa del error */
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function save() {
    const value = Number(draft);
    if (!Number.isFinite(value) || value < 0) return;
    setSaving(true);
    try {
      await api.setThreshold(value);
      await load();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="card">
      <h2>Umbral de score</h2>
      <p className="card-hint">Transacciones con score mayor a este valor abren un caso.</p>
      <div className="threshold-row">
        <input
          type="number"
          min={0}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="threshold-input"
        />
        <button className="btn btn-primary" onClick={save} disabled={saving || draft === String(current)}>
          {saving ? "Guardando…" : "Actualizar"}
        </button>
      </div>
      {current !== null && <p className="card-footnote">Valor activo: {current} puntos</p>}
    </div>
  );
}
