import { app, HttpRequest, HttpResponseInit } from "@azure/functions";
import { randomUUID } from "crypto";
import { getServiceBusSender } from "../shared/serviceBusClient";
import { txContainer } from "../shared/cosmosClient";
import { Transaction } from "../shared/types";

app.http("ingestTransaction", {
  methods: ["POST"], route: "transactions",
  handler: async (req: HttpRequest): Promise<HttpResponseInit> => {
    try {
      const body = await req.json() as Partial<Transaction>;
      if (!body.accountId || !body.amount || !body.merchantId || !body.location) {
        return { status: 400, jsonBody: { error: "Faltan campos obligatorios" } };
      }

      const tx: Transaction = {
        transactionId: randomUUID(),
        accountId: body.accountId,
        amount: body.amount,
        currency: body.currency ?? "COP",
        merchantId: body.merchantId,
        merchantCategory: body.merchantCategory ?? "GENERAL",
        location: body.location,
        timestamp: new Date().toISOString(),
        correlationId: req.headers.get("x-correlation-id") ?? randomUUID(),
      };

      // Guardar en Cosmos
      await txContainer.items.create(tx);

      // Publicar evento en Service Bus
      const sender = getServiceBusSender("transactions");
      await sender.sendMessages({
        body: tx, sessionId: tx.accountId,
        correlationId: tx.correlationId, contentType: "application/json",
      });
      await sender.close();

      // Responder DE INMEDIATO (no espera al scoring)
      return { status: 202, jsonBody: { transactionId: tx.transactionId, status: "RECEIVED" } };
    } catch (error) {
      return { status: 500, jsonBody: { error: "Error interno" } };
    }
  },
});
