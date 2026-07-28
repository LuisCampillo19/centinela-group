import type { Location } from "./types";

export const CITIES: Record<string, Location> = {
  "Bogotá, CO": { city: "Bogotá", country: "CO", lat: 4.711, lon: -74.0721 },
  "Medellín, CO": { city: "Medellín", country: "CO", lat: 6.2442, lon: -75.5812 },
  "Miami, US": { city: "Miami", country: "US", lat: 25.7617, lon: -80.1918 },
  "Lagos, NG": { city: "Lagos", country: "NG", lat: 6.5244, lon: 3.3792 },
  "Tokio, JP": { city: "Tokio", country: "JP", lat: 35.6762, lon: 139.6503 },
};

export const MERCHANT_CATEGORIES = [
  "GENERAL",
  "RETAIL",
  "GROCERY",
  "GAMBLING",
  "CRYPTO_EXCHANGE",
  "MONEY_TRANSFER",
  "ADULT",
];

export const RISKY_CATEGORIES = new Set(["GAMBLING", "CRYPTO_EXCHANGE", "MONEY_TRANSFER", "ADULT"]);
