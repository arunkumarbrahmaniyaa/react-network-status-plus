import { useMemo } from "react";
import { scoreNetwork, scoreToQuality } from "../utils/networkQuality";

export function useConnectionQuality(params: {
  online: boolean;
  latencyMs: number | null;
  jitterMs: number | null;
  packetLossPercent: number | null;
  downlinkMbps: number | null;
}) {
  const score = useMemo(
    () =>
      scoreNetwork({
        online: params.online,
        latencyMs: params.latencyMs,
        jitterMs: params.jitterMs,
        packetLossPercent: params.packetLossPercent,
        downlinkMbps: params.downlinkMbps
      }),
    [params.downlinkMbps, params.jitterMs, params.latencyMs, params.online, params.packetLossPercent]
  );

  const quality = useMemo(() => scoreToQuality(score, params.online), [params.online, score]);

  return { score, quality };
}
