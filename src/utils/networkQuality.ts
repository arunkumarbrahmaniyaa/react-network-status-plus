import type { ConnectionQualityLevel } from "../types";

interface NetworkScoreInput {
  online: boolean;
  latencyMs: number | null;
  jitterMs: number | null;
  packetLossPercent: number | null;
  downlinkMbps: number | null;
}

export function scoreNetwork(input: NetworkScoreInput): number {
  if (!input.online) {
    return 0;
  }

  let score = 100;

  if (input.latencyMs !== null) {
    if (input.latencyMs > 200) score -= 30;
    else if (input.latencyMs > 120) score -= 20;
    else if (input.latencyMs > 80) score -= 10;
  }

  if (input.jitterMs !== null) {
    if (input.jitterMs > 80) score -= 20;
    else if (input.jitterMs > 40) score -= 10;
    else if (input.jitterMs > 20) score -= 5;
  }

  if (input.packetLossPercent !== null) {
    if (input.packetLossPercent > 5) score -= 30;
    else if (input.packetLossPercent > 2) score -= 15;
    else if (input.packetLossPercent > 1) score -= 8;
  }

  if (input.downlinkMbps !== null) {
    if (input.downlinkMbps < 1.5) score -= 30;
    else if (input.downlinkMbps < 3) score -= 20;
    else if (input.downlinkMbps < 5) score -= 10;
  }

  return Math.max(0, Math.min(100, score));
}

export function scoreToQuality(score: number, online: boolean): ConnectionQualityLevel {
  if (!online) {
    return "offline";
  }
  if (score >= 85) return "excellent";
  if (score >= 70) return "good";
  if (score >= 50) return "fair";
  return "poor";
}
