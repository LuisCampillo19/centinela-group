import { useState } from "react";
import { api, ApiError } from "../api";
import { CITIES, MERCHANT_CATEGORIES } from "../presets";
import type { TransactionInput } from "../types";

const BLANK: TransactionInput = {
  accountId: "acc_001",
  amount: 50000,
  currency: "COP",
  merchantId: "m_001",
  merchantCategory: "GENERAL",
  location: CITIES["Bogotá, CO"],
};

type Feedback = { kind: "ok" | "error"; text: string } | null;

export function TransactionForm({ onSent }: { onSent?: () => void }) {
  const [form, setForm] = useState<TransactionInput>(BLANK);
  const [cityKey, setCityKey] = useState("Bogotá, CO");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  function fillNormal() {
    setForm({ ...BLANK });
    setCityKey("Bogotá, CO");
    setFeedback(null);
  }

  // AMOUNT_ANOMALY e IMPOSSIBLE_TRAVEL necesitan una transacción previa como línea base.
  // Reusar siempre la misma cuenta la "gasta" (el promedio histórico sube y deja de verse anómala),
  // así que este botón genera una cuenta nueva y manda las dos transacciones en secuencia.
  async function runFraudDemo() {
    setFeedback(null);
    setSending(true);
    const acct = `acc_demo_${Date.now().toString(36)}`;
    try {
      const baseline: TransactionInput = { ...BLANK, accountId: acct };
      setForm(baseline);
      setCityKey("Bogotá, CO");
      await api.sendTransaction(baseline);
      setFeedback({ kind: "ok", text: `Base enviada (cuenta ${acct}), preparando la transacción sospechosa…` });

      await new Promise((r) => setTimeout(r, 8000));

      const fraud: TransactionInput = {
        accountId: acct, amount: 90000000, currency: "COP", merchantId: "m_999",
        merchantCategory: "CRYPTO_EXCHANGE", location: CITIES["Lagos, NG"],
      };
      setForm(fraud);
      setCityKey("Lagos, NG");
      const res = await api.sendTransaction(fraud);
      setFeedback({ kind: "ok", text: `Sospechosa enviada (transactionId: ${res.transactionId}) · revisa "Casos" en ~20s` });
      onSent?.();
    } catch (err) {
      const msg = err instanceof ApiError ? `${err.status}: ${err.message}` : String(err);
      setFeedback({ kind: "error", text: msg });
    } finally {
      setSending(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setFeedback(null);
    try {
      const res = await api.sendTransaction(form);
      setFeedback({ kind: "ok", text: `Recibida (202) · transactionId: ${res.transactionId}` });
      onSent?.();
    } catch (err) {
      const msg = err instanceof ApiError ? `${err.status}: ${err.message}` : String(err);
      setFeedback({ kind: "error", text: msg });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="card">
      <h2>Enviar transacción</h2>
      <div className="preset-row">
        <button type="button" className="btn btn-ghost btn-sm" onClick={fillNormal} disabled={sending}>Rellenar normal</button>
        <button type="button" className="btn btn-ghost btn-sm btn-danger-ghost" onClick={runFraudDemo} disabled={sending}>
          {sending ? "Enviando…" : "Simular fraude (cuenta nueva)"}
        </button>
      </div>

      <form onSubmit={submit} className="tx-form">
        <label>
          Cuenta
          <input value={form.accountId} onChange={(e) => setForm({ ...form, accountId: e.target.value })} required />
        </label>

        <div className="field-row">
          <label>
            Monto
            <input
              type="number"
              min={1}
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
              required
            />
          </label>
          <label>
            Moneda
            <select value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })}>
              <option value="COP">COP</option>
              <option value="USD">USD</option>
            </select>
          </label>
        </div>

        <div className="field-row">
          <label>
            Comercio
            <input value={form.merchantId} onChange={(e) => setForm({ ...form, merchantId: e.target.value })} required />
          </label>
          <label>
            Categoría
            <select
              value={form.merchantCategory}
              onChange={(e) => setForm({ ...form, merchantCategory: e.target.value })}
            >
              {MERCHANT_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>

        <label>
          Ubicación
          <select
            value={cityKey}
            onChange={(e) => {
              setCityKey(e.target.value);
              setForm({ ...form, location: CITIES[e.target.value] });
            }}
          >
            {Object.keys(CITIES).map((k) => (
              <option key={k} value={k}>{k}</option>
            ))}
          </select>
        </label>

        <button type="submit" className="btn btn-primary" disabled={sending}>
          {sending ? "Enviando…" : "Enviar transacción"}
        </button>
      </form>

      {feedback && <p className={`feedback feedback-${feedback.kind}`}>{feedback.text}</p>}
    </div>
  );
}
