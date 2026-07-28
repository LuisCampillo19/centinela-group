import { Rule, TransactionHistory } from "./Rule";
import { Transaction, RuleResult } from "../shared/types";

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371, toRad = (d: number) => d * Math.PI / 180;
  const dLat = toRad(lat2 - lat1), dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat/2)**2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

export const impossibleTravelRule: Rule = {
  code: "IMPOSSIBLE_TRAVEL",
  evaluate(tx: Transaction, history: TransactionHistory): RuleResult | null {
    const prev = history.lastTransaction;
    if (!prev) return null;
    const km = haversineKm(prev.location.lat, prev.location.lon, tx.location.lat, tx.location.lon);
    const mins = (new Date(tx.timestamp).getTime() - new Date(prev.timestamp).getTime()) / 60000;
    if (mins <= 0) return null;
    if (km / (mins / 60) > 900) {
      return { code: "IMPOSSIBLE_TRAVEL", points: 17,
        evidence: { prevCity: prev.location.city, currentCity: tx.location.city, distanceKm: Math.round(km), minutesElapsed: Math.round(mins) } };
    }
    return null;
  },
};
