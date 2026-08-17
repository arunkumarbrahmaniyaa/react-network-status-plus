import { describe, expect, it } from "vitest";
import { scoreNetwork, scoreToQuality } from "../src/utils/networkQuality";

describe("network quality scoring", () => {
  it("returns zero for offline state", () => {
    const score = scoreNetwork({
      online: false,
      latencyMs: 40,
      jitterMs: 8,
      packetLossPercent: 0,
      downlinkMbps: 30
    });

    expect(score).toBe(0);
    expect(scoreToQuality(score, false)).toBe("offline");
  });

  it("grades poor network conditions", () => {
    const score = scoreNetwork({
      online: true,
      latencyMs: 260,
      jitterMs: 90,
      packetLossPercent: 8,
      downlinkMbps: 1
    });

    expect(score).toBeLessThan(50);
    expect(scoreToQuality(score, true)).toBe("poor");
  });
});
