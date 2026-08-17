import { useCallback, useEffect, useMemo, useState } from "react";
import type { CameraDeviceInfo, CameraState } from "../types";

async function getCameraDevices(): Promise<CameraDeviceInfo[]> {
  const devices = await navigator.mediaDevices.enumerateDevices();
  return devices
    .filter((device) => device.kind === "videoinput")
    .map((device, index) => ({
      deviceId: device.deviceId,
      label: device.label || `Camera ${index + 1}`
    }));
}

export function useCamera(autoStart = true) {
  const [state, setState] = useState<CameraState>({
    status: "idle",
    permission: "unknown",
    devices: [],
    selectedDeviceId: null,
    stream: null,
    width: null,
    height: null,
    frameRate: null,
    error: null
  });

  const stop = useCallback(() => {
    setState((previous) => {
      previous.stream?.getTracks().forEach((track) => track.stop());
      return { ...previous, stream: null, status: "idle" };
    });
  }, []);

  const refreshDevices = useCallback(async () => {
    if (typeof window === "undefined" || !navigator.mediaDevices) return;
    const devices = await getCameraDevices();
    setState((previous) => ({
      ...previous,
      devices,
      selectedDeviceId: previous.selectedDeviceId ?? devices[0]?.deviceId ?? null
    }));
  }, []);

  const start = useCallback(async (deviceId?: string) => {
    if (typeof window === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setState((previous) => ({ ...previous, status: "error", error: "MediaDevices unsupported" }));
      return;
    }

    setState((previous) => ({ ...previous, status: "running", error: null }));

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: deviceId
          ? {
              deviceId: { exact: deviceId }
            }
          : true
      });

      const [track] = stream.getVideoTracks();
      const settings = track?.getSettings();

      setState((previous) => ({
        ...previous,
        status: "success",
        permission: "granted",
        stream,
        selectedDeviceId: settings?.deviceId ?? deviceId ?? previous.selectedDeviceId,
        width: settings?.width ?? null,
        height: settings?.height ?? null,
        frameRate: settings?.frameRate ?? null
      }));

      await refreshDevices();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to access camera";
      setState((previous) => ({ ...previous, status: "error", permission: "denied", error: message }));
    }
  }, [refreshDevices]);

  const switchCamera = useCallback(async (deviceId: string) => {
    stop();
    await start(deviceId);
  }, [start, stop]);

  useEffect(() => {
    if (!autoStart) return;
    void start();

    return () => {
      stop();
    };
  }, [autoStart, start, stop]);

  useEffect(() => {
    if (typeof window === "undefined" || !navigator.mediaDevices?.addEventListener) return;
    const onChange = () => {
      void refreshDevices();
    };

    navigator.mediaDevices.addEventListener("devicechange", onChange);
    return () => navigator.mediaDevices.removeEventListener("devicechange", onChange);
  }, [refreshDevices]);

  return useMemo(
    () => ({
      ...state,
      start,
      stop,
      switchCamera,
      refreshDevices
    }),
    [refreshDevices, start, state, stop, switchCamera]
  );
}
