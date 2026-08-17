import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_PING_URL, NETWORK_HISTORY_SIZE } from "../constants/defaults";
import type { NetworkSnapshot } from "../types";
import { scoreToQuality, scoreNetwork } from "../utils/networkQuality";
import { useReconnect } from "./useReconnect";
import { useSpeedTest } from "./useSpeedTest";

type BrowserNetworkInfo = Navigator & {
  connection?: {
    type?: string;
    effectiveType?: string;
    downlink?: number;
    rtt?: number;
    addEventListener?: (type: string, listener: EventListener) => void;
    removeEventListener?: (type: string, listener: EventListener) => void;
  };
};

async function ping(url: string): Promise<number | null> {
  const started = performance.now();
  try {
    await fetch(url, { method: "GET", mode: "no-cors", cache: "no-store" });
    return Math.round(performance.now() - started);
  } catch {
    return null;
  }
}

function computeJitter(samples: number[]): number | null {
  if (samples.length < 2) return null;
  const deltas: number[] = [];
  for (let index = 1; index < samples.length; index += 1) {
    const current = samples[index] ?? 0;
    const previous = samples[index - 1] ?? 0;
    deltas.push(Math.abs(current - previous));
  }
  const avg = deltas.reduce((sum, value) => sum + value, 0) / deltas.length;
  return Number(avg.toFixed(1));
}

export function useNetwork(options?: { pingUrl?: string; autoSpeedTest?: boolean }) {
  const reconnect = useReconnect();
  const speedTest = useSpeedTest();
  const pingUrl = options?.pingUrl ?? DEFAULT_PING_URL;

  const [snapshot, setSnapshot] = useState<NetworkSnapshot>({
    online: typeof navigator !== "undefined" ? navigator.onLine : false,
    connectionType: "unknown",
    effectiveType: "unknown",
    downlinkMbps: null,
    rttMs: null,
    latencyMs: null,
    jitterMs: null,
    packetLossPercent: null,
    uploadMbps: null,
    downloadMbps: null,
    reconnecting: false,
    quality: "offline",
    lastUpdatedAt: Date.now()
  });

  const latencyHistory = useRef<number[]>([]);
  const packetHistory = useRef<boolean[]>([]);

  const runProbe = useCallback(async () => {
    if (typeof window === "undefined") return;

    const nav = navigator as BrowserNetworkInfo;
    const rawLatency = await ping(pingUrl);

    latencyHistory.current = [...latencyHistory.current, rawLatency ?? 0].slice(-NETWORK_HISTORY_SIZE);
    packetHistory.current = [...packetHistory.current, rawLatency !== null].slice(-NETWORK_HISTORY_SIZE);

    const successful = packetHistory.current.filter(Boolean).length;
    const packetLossPercent = Number((((packetHistory.current.length - successful) / packetHistory.current.length) * 100).toFixed(1));

    const online = navigator.onLine;
    const downlink = nav.connection?.downlink ?? null;
    const rtt = nav.connection?.rtt ?? null;
    const latencyMs = rawLatency ?? rtt;
    const jitterMs = computeJitter(latencyHistory.current.filter((value) => value > 0));

    const networkScore = scoreNetwork({
      online,
      latencyMs,
      jitterMs,
      packetLossPercent,
      downlinkMbps: downlink
    });

    const quality = scoreToQuality(networkScore, online);

    setSnapshot((previous) => ({
      ...previous,
      online,
      connectionType: nav.connection?.type ?? "unknown",
      effectiveType: nav.connection?.effectiveType ?? "unknown",
      downlinkMbps: downlink,
      rttMs: rtt,
      latencyMs,
      jitterMs,
      packetLossPercent,
      reconnecting: reconnect.reconnecting,
      quality,
      lastUpdatedAt: Date.now()
    }));
  }, [pingUrl, reconnect.reconnecting]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    void runProbe();

    const timer = window.setInterval(() => {
      void runProbe();
    }, 4000);

    const onNetworkChange = () => {
      void runProbe();
    };

    const nav = navigator as BrowserNetworkInfo;
    nav.connection?.addEventListener?.("change", onNetworkChange);
    window.addEventListener("online", onNetworkChange);
    window.addEventListener("offline", onNetworkChange);

    return () => {
      window.clearInterval(timer);
      nav.connection?.removeEventListener?.("change", onNetworkChange);
      window.removeEventListener("online", onNetworkChange);
      window.removeEventListener("offline", onNetworkChange);
    };
  }, [runProbe]);

  useEffect(() => {
    setSnapshot((previous) => ({
      ...previous,
      reconnecting: reconnect.reconnecting
    }));
  }, [reconnect.reconnecting]);

  useEffect(() => {
    if (!options?.autoSpeedTest) return;
    void speedTest.run();
  }, [options?.autoSpeedTest, speedTest]);

  useEffect(() => {
    setSnapshot((previous) => ({
      ...previous,
      uploadMbps: speedTest.uploadMbps,
      downloadMbps: speedTest.downloadMbps
    }));
  }, [speedTest.downloadMbps, speedTest.uploadMbps]);

  return useMemo(
    () => ({
      ...snapshot,
      refresh: runProbe,
      runSpeedTest: speedTest.run,
      speedTestInProgress: speedTest.inProgress,
      speedTestError: speedTest.error,
      speedTestPhase: speedTest.phase,
      lastOfflineAt: reconnect.lastOfflineAt,
      lastOnlineAt: reconnect.lastOnlineAt
    }),
    [
      reconnect.lastOfflineAt,
      reconnect.lastOnlineAt,
      runProbe,
      snapshot,
      speedTest.error,
      speedTest.inProgress,
      speedTest.phase,
      speedTest.run
    ]
  );
}
