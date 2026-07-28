import { ServiceBusClient } from "@azure/service-bus";
import { DefaultAzureCredential } from "@azure/identity";

const ns = process.env.ServiceBusConnection__fullyQualifiedNamespace!;

export function getServiceBusSender(topicOrQueue: string) {
  const client = new ServiceBusClient(ns, new DefaultAzureCredential());
  return client.createSender(topicOrQueue);
}
