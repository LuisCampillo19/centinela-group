import { app } from "@azure/functions";
import { Transaction, ScoringResult } from "../shared/types";
import { getRecentTransactions, getLastTransaction, getAccountAverage } from "../shared/cosmosClient";
import { getServiceBusSender } from "../shared/serviceBusClient";
import { getThreshold } from "../shared/configClient";
import { evaluateTransaction } from "../rules/engine";

app.serviceBusTopic<Transaction>("scoreTransaction", {
  topicName: "transactions", subscriptionName: "scoring",
  connection: "ServiceBusConnection", isSessionsEnabled: true,
  handler: async (message, context) => {
    const tx = message;
    context.log(`Scoring ${tx.transactionId}`);

    const [recent, last, avg] = await Promise.all([
      getRecentTransactions(tx.accountId, 60),
      getLastTransaction(tx.accountId, tx.transactionId),
      getAccountAverage(tx.accountId, tx.transactionId),
    ]);

    const { score, triggeredRules } = evaluateTransaction(tx, { recent, lastTransaction: last, accountAverage: avg });
    const threshold = await getThreshold();
    const decision = score > threshold ? "CASE_OPENED" : "APPROVED";

    if (decision === "CASE_OPENED") {
      const result: ScoringResult = {
        transactionId: tx.transactionId, accountId: tx.accountId,
        correlationId: tx.correlationId, score, thresholdApplied: threshold,
        decision, triggeredRules, timestamp: new Date().toISOString(),
      };
      const sender = getServiceBusSender("cases");
      await sender.sendMessages({ body: result, correlationId: tx.correlationId });
      await sender.close();
      context.log(`Caso encolado (score: ${score})`);
    }
  },
});
