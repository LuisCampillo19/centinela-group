import { app } from "@azure/functions";
import { randomUUID } from "crypto";
import { ScoringResult, Case } from "../shared/types";
import { createCase } from "../shared/cosmosClient";
import { generateExplanation } from "../explainer/explainer";

app.serviceBusQueue<ScoringResult>("openCase", {
  queueName: "cases", connection: "ServiceBusConnection",
  handler: async (message, context) => {
    const scoring = message;
    const caseId = `CASE-${randomUUID().slice(0, 8).toUpperCase()}`;
    const explanation = generateExplanation(scoring);
    const now = new Date().toISOString();

    const newCase: Case = {
      id: caseId,
      caseId,
      transactionId: scoring.transactionId,
      accountId: scoring.accountId,
      score: scoring.score,
      thresholdApplied: scoring.thresholdApplied,
      triggeredRules: scoring.triggeredRules,
      explanation,
      status: "OPEN",
      assignedTo: null,
      createdAt: now,
      resolvedAt: null,
      resolvedBy: null,
      auditLog: [{ action: "CASE_OPENED", performedBy: "SYSTEM", timestamp: now }],
    };

    await createCase(newCase);
    context.log(`Caso ${caseId} creado`);
  },
});
