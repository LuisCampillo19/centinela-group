import { useEffect, useState } from "react";
import { getApiBase, setApiBase, api } from "../api";

export function Header() {
  const [value, setValue] = useState(getApiBase());
  const [status, setStatus] = useState<"idle" | "ok" | "error">("idle");
  const [editing, setEditing] = useState(false);

  async function checkConnection() {
    try {
      await api.getThreshold();
      setStatus("ok");
    } catch {
      setStatus("error");
    }
  }

  useEffect(() => {
    checkConnection();
    const id = setInterval(checkConnection, 8000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function save() {
    setApiBase(value);
    setEditing(false);
    checkConnection();
  }

  return (
    <header className="app-header">
      <div className="brand">
        <span className="brand-icon">🛡️</span>
        <div>
          <h1>Centinela</h1>
          <p>Motor de detección de fraude transaccional</p>
        </div>
      </div>

      <div className="api-config">
        <span className={`dot dot-${status}`} title={status === "ok" ? "Conectado" : status === "error" ? "Sin conexión" : "Verificando…"} />
        {editing ? (
          <>
            <input
              className="api-input"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="https://tu-func.azurewebsites.net/api"
              onKeyDown={(e) => e.key === "Enter" && save()}
              autoFocus
            />
            <button className="btn btn-ghost btn-sm" onClick={save}>Guardar</button>
          </>
        ) : (
          <button className="api-url-btn" onClick={() => setEditing(true)} title="Cambiar endpoint de la API">
            {getApiBase()}
          </button>
        )}
      </div>
    </header>
  );
}
