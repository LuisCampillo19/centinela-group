import { app, HttpRequest, HttpResponseInit } from "@azure/functions";
import { AppConfigurationClient } from "@azure/app-configuration";
import { DefaultAzureCredential } from "@azure/identity";

const cfg = new AppConfigurationClient(process.env.APP_CONFIG_ENDPOINT!, new DefaultAzureCredential());

app.http("getThreshold", { methods: ["GET"], route: "settings/threshold",
  handler: async (): Promise<HttpResponseInit> => {
    const s = await cfg.getConfigurationSetting({ key: "scoring:threshold" });
    return { status: 200, jsonBody: { threshold: parseInt(s.value ?? "60") } };
  },
});

app.http("setThreshold", { methods: ["PUT"], route: "settings/threshold",
  handler: async (req: HttpRequest): Promise<HttpResponseInit> => {
    const { threshold } = await req.json() as any;
    await cfg.setConfigurationSetting({ key: "scoring:threshold", value: String(threshold) });
    return { status: 200, jsonBody: { message: "Umbral actualizado", threshold } };
  },
});
