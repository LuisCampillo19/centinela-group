import { app, HttpRequest, HttpResponseInit } from "@azure/functions";
import { listCases, getCaseById, resolveCaseById } from "../shared/cosmosClient";

app.http("listCases", { methods: ["GET"], route: "cases",
  handler: async (): Promise<HttpResponseInit> => {
    const cases = await listCases();
    return { status: 200, jsonBody: cases };
  },
});

app.http("getCase", { methods: ["GET"], route: "cases/{caseId}",
  handler: async (req: HttpRequest): Promise<HttpResponseInit> => {
    const found = await getCaseById(req.params.caseId);
    return found ? { status: 200, jsonBody: found } : { status: 404, jsonBody: { error: "Caso no encontrado" } };
  },
});

app.http("resolveCase", { methods: ["PATCH"], route: "cases/{caseId}/resolve",
  handler: async (req: HttpRequest): Promise<HttpResponseInit> => {
    const { status, resolvedBy } = await req.json() as any;
    if (!["CONFIRMED_FRAUD","DISMISSED"].includes(status)) return { status: 400, jsonBody: { error: "Status inválido" } };
    const updated = await resolveCaseById(req.params.caseId, status, resolvedBy ?? "analista");
    if (!updated) return { status: 404, jsonBody: { error: "Caso no encontrado" } };
    return { status: 200, jsonBody: { message: "Caso resuelto" } };
  },
});
