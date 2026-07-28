import { CosmosClient } from "@azure/cosmos";
import { DefaultAzureCredential } from "@azure/identity";
import { Case, CaseStatus, Transaction } from "./types";

const client = new CosmosClient({
  endpoint: process.env.COSMOS_ENDPOINT!,
  aadCredentials: new DefaultAzureCredential(),
});

export const txContainer = client.database("centinela").container("transactions");
export const casesContainer = client.database("centinela").container("cases");

export async function getRecentTransactions(accountId: string, minutes = 60): Promise<Transaction[]> {
  const since = new Date(Date.now() - minutes * 60000).toISOString();
  const { resources } = await txContainer.items.query({
    query: "SELECT * FROM c WHERE c.accountId = @acct AND c.timestamp >= @since ORDER BY c.timestamp DESC",
    parameters: [{ name: "@acct", value: accountId }, { name: "@since", value: since }],
  }).fetchAll();
  return resources as Transaction[];
}

export async function getLastTransaction(accountId: string, excludeTransactionId: string): Promise<Transaction | null> {
  const { resources } = await txContainer.items.query({
    query: "SELECT TOP 1 * FROM c WHERE c.accountId = @acct AND c.transactionId != @excludeId ORDER BY c.timestamp DESC",
    parameters: [{ name: "@acct", value: accountId }, { name: "@excludeId", value: excludeTransactionId }],
  }).fetchAll();
  return (resources[0] as Transaction) ?? null;
}

export async function getAccountAverage(accountId: string, excludeTransactionId: string): Promise<number> {
  const { resources } = await txContainer.items.query({
    query: "SELECT VALUE AVG(c.amount) FROM c WHERE c.accountId = @acct AND c.transactionId != @excludeId",
    parameters: [{ name: "@acct", value: accountId }, { name: "@excludeId", value: excludeTransactionId }],
  }).fetchAll();
  return resources[0] ?? 0;
}

export async function createCase(c: Case): Promise<void> {
  await casesContainer.items.create(c);
}

export async function listCases(): Promise<Case[]> {
  const { resources } = await casesContainer.items
    .query({ query: "SELECT * FROM c ORDER BY c.createdAt DESC" }, { enableCrossPartitionQuery: true } as any)
    .fetchAll();
  return resources as Case[];
}

export async function getCaseById(caseId: string): Promise<Case | null> {
  try {
    const { resource } = await casesContainer.item(caseId, caseId).read<Case>();
    return resource ?? null;
  } catch {
    return null;
  }
}

export async function resolveCaseById(caseId: string, status: CaseStatus, resolvedBy: string): Promise<Case | null> {
  const existing = await getCaseById(caseId);
  if (!existing) return null;
  const updated: Case = {
    ...existing,
    status,
    resolvedAt: new Date().toISOString(),
    resolvedBy,
    auditLog: [...existing.auditLog, { action: status, performedBy: resolvedBy, timestamp: new Date().toISOString() }],
  };
  const { resource } = await casesContainer.item(caseId, caseId).replace(updated);
  return (resource as Case) ?? null;
}
