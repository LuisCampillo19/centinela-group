import type { Case, TransactionInput } from "./types";

const STORAGE_KEY = "centinela_api_base";
const DEFAULT_BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:7071/api";

export function getApiBase(): string {
  return localStorage.getItem(STORAGE_KEY) ?? DEFAULT_BASE;
}

export function setApiBase(url: string): void {
  localStorage.setItem(STORAGE_KEY, url.trim().replace(/\/+$/, ""));
}

class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${getApiBase()}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new ApiError(res.status, body || res.statusText);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  sendTransaction: (tx: TransactionInput) =>
    request<{ transactionId: string; status: string }>("/transactions", {
      method: "POST",
      body: JSON.stringify(tx),
    }),
  listCases: () => request<Case[]>("/cases"),
  getCase: (caseId: string) => request<Case>(`/cases/${caseId}`),
  resolveCase: (caseId: string, status: "CONFIRMED_FRAUD" | "DISMISSED", resolvedBy: string) =>
    request<{ message: string }>(`/cases/${caseId}/resolve`, {
      method: "PATCH",
      body: JSON.stringify({ status, resolvedBy }),
    }),
  getThreshold: () => request<{ threshold: number }>("/settings/threshold"),
  setThreshold: (threshold: number) =>
    request<{ message: string; threshold: number }>("/settings/threshold", {
      method: "PUT",
      body: JSON.stringify({ threshold }),
    }),
};

export { ApiError };
