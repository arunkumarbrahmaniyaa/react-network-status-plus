import { useCallback, useMemo, useState } from "react";
import { DEFAULT_DOWNLOAD_TEST_URL, DEFAULT_UPLOAD_TEST_URL } from "../constants/defaults";

export interface SpeedTestResult {
  downloadMbps: number | null;
  uploadMbps: number | null;
  inProgress: boolean;
  error: string | null;
  phase: "idle" | "download" | "upload" | "complete";
  run: () => Promise<void>;
}

function toMbps(bytes: number, milliseconds: number): number {
  const bits = bytes * 8;
  const seconds = milliseconds / 1000;
  return Number((bits / seconds / 1_000_000).toFixed(2));
}

export function useSpeedTest(options?: {
  downloadUrl?: string;
  uploadUrl?: string;
  uploadBytes?: number;
}): SpeedTestResult {
  const [downloadMbps, setDownloadMbps] = useState<number | null>(null);
  const [uploadMbps, setUploadMbps] = useState<number | null>(null);
  const [inProgress, setInProgress] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<"idle" | "download" | "upload" | "complete">("idle");

  const config = useMemo(
    () => ({
      downloadUrl: options?.downloadUrl ?? DEFAULT_DOWNLOAD_TEST_URL,
      uploadUrl: options?.uploadUrl ?? DEFAULT_UPLOAD_TEST_URL,
      uploadBytes: options?.uploadBytes ?? 250_000
    }),
    [options?.downloadUrl, options?.uploadBytes, options?.uploadUrl]
  );

  const run = useCallback(async () => {
    setInProgress(true);
    setError(null);
    setPhase("download");

    try {
      const downStart = performance.now();
      const downRes = await fetch(config.downloadUrl, { cache: "no-store" });
      const downBlob = await downRes.blob();
      const downTime = performance.now() - downStart;
      setDownloadMbps(toMbps(downBlob.size, Math.max(1, downTime)));

      setPhase("upload");
      const payload = new Blob([new Uint8Array(config.uploadBytes)]);
      const upStart = performance.now();
      await fetch(config.uploadUrl, {
        method: "POST",
        body: payload
      });
      const upTime = performance.now() - upStart;
      setUploadMbps(toMbps(payload.size, Math.max(1, upTime)));
      setPhase("complete");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Speed test failed");
      setPhase("idle");
    } finally {
      setInProgress(false);
    }
  }, [config.downloadUrl, config.uploadBytes, config.uploadUrl]);

  return { downloadMbps, uploadMbps, inProgress, error, phase, run };
}
