import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNetwork } from "./useNetwork";

export type SpeedUnit = "Mbps" | "Kbps" | "Gbps";

function convert(valueMbps: number | null, unit: SpeedUnit): number | null {
  if (valueMbps === null) return null;
  if (unit === "Kbps") return Number((valueMbps * 1000).toFixed(2));
  if (unit === "Gbps") return Number((valueMbps / 1000).toFixed(3));
  return Number(valueMbps.toFixed(2));
}

export function useInternetSpeed(options?: { unit?: SpeedUnit; maxGaugeValue?: number }) {
  const network = useNetwork({ autoSpeedTest: false });
  const [unit, setUnit] = useState<SpeedUnit>(options?.unit ?? "Mbps");
  const [needleValue, setNeedleValue] = useState(0);
  const rafRef = useRef<number | null>(null);

  const maxGaugeValue = options?.maxGaugeValue ?? 100;
  const phase =
    network.speedTestPhase === "upload"
      ? "upload"
      : network.speedTestPhase === "download"
        ? "download"
        : "idle";
  const target =
    phase === "upload"
      ? network.uploadMbps ?? 0
      : phase === "download"
        ? network.downloadMbps ?? network.downlinkMbps ?? 0
        : (network.downloadMbps ?? network.uploadMbps ?? network.downlinkMbps ?? 0);

  useEffect(() => {
    const animate = () => {
      setNeedleValue((previous) => {
        const delta = target - previous;
        const next = previous + delta * 0.12;
        return Math.max(0, Math.min(maxGaugeValue, Number(next.toFixed(2))));
      });
      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [maxGaugeValue, target]);

  const runTest = useCallback(async () => {
    await network.runSpeedTest();
    await network.refresh();
  }, [network]);

  const download = useMemo(() => convert(network.downloadMbps, unit), [network.downloadMbps, unit]);
  const upload = useMemo(() => convert(network.uploadMbps, unit), [network.uploadMbps, unit]);
  const displayNeedle = useMemo(() => convert(needleValue, unit) ?? 0, [needleValue, unit]);

  return {
    ...network,
    unit,
    setUnit,
    runTest,
    download,
    upload,
    gaugePhase: phase,
    needleValue: displayNeedle
  };
}
