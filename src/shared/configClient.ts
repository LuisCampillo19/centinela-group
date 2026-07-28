import { AppConfigurationClient } from "@azure/app-configuration";
import { DefaultAzureCredential } from "@azure/identity";

const client = new AppConfigurationClient(process.env.APP_CONFIG_ENDPOINT!, new DefaultAzureCredential());

export async function getThreshold(): Promise<number> {
  try {
    const s = await client.getConfigurationSetting({ key: "scoring:threshold" });
    return parseInt(s.value ?? "60", 10);
  } catch { return 60; }
}
