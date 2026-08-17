import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { MicrophoneDeviceInfo, MicrophoneState } from "../types";

async function getMicrophones(): Promise<MicrophoneDeviceInfo[]> {
  const devices = await navigator.mediaDevices.enumerateDevices();
  return devices
    .filter((device) => device.kind === "audioinput")
    .map((device, index) => ({
      deviceId: device.deviceId,
      label: device.label || `Microphone ${index + 1}`
    }));
}

export function useMicrophone(autoStart = true) {
  const [state, setState] = useState<MicrophoneState>({
    status: "idle",
    permission: "unknown",
    devices: [],
    selectedDeviceId: null,
    stream: null,
    level: 0,
    muted: false,
    error: null
  });

  const rafRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const stopMeter = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    audioContextRef.current?.close();
    audioContextRef.current = null;
  }, []);

  const updateLevel = useCallback((stream: MediaStream) => {
    const audioContext = new AudioContext();
    audioContextRef.current = audioContext;

    const source = audioContext.createMediaStreamSource(stream);
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 2048;
    source.connect(analyser);

    const data = new Uint8Array(analyser.frequencyBinCount);

    const tick = () => {
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (let index = 0; index < data.length; index += 1) {
        const centered = ((data[index] ?? 128) - 128) / 128;
        sum += centered * centered;
      }
      const rms = Math.sqrt(sum / data.length);
      setState((previous) => ({ ...previous, level: Math.min(1, Number((rms * 2.2).toFixed(3)))}));
      rafRef.current = requestAnimationFrame(tick);
    };

    tick();
  }, []);

  const refreshDevices = useCallback(async () => {
    const devices = await getMicrophones();
    setState((previous) => ({
      ...previous,
      devices,
      selectedDeviceId: previous.selectedDeviceId ?? devices[0]?.deviceId ?? null
    }));
  }, []);

  const stop = useCallback(() => {
    stopMeter();
    setState((previous) => {
      previous.stream?.getTracks().forEach((track) => track.stop());
      return { ...previous, stream: null, level: 0, status: "idle" };
    });
  }, [stopMeter]);

  const start = useCallback(async (deviceId?: string) => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setState((previous) => ({ ...previous, status: "error", error: "MediaDevices unsupported" }));
      return;
    }

    setState((previous) => ({ ...previous, status: "running", error: null }));

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: deviceId
          ? {
              deviceId: { exact: deviceId }
            }
          : true
      });

      const [track] = stream.getAudioTracks();
      const settings = track?.getSettings();

      setState((previous) => ({
        ...previous,
        status: "success",
        permission: "granted",
        stream,
        selectedDeviceId: settings?.deviceId ?? deviceId ?? previous.selectedDeviceId
      }));

      updateLevel(stream);
      await refreshDevices();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to access microphone";
      setState((previous) => ({ ...previous, status: "error", permission: "denied", error: message }));
    }
  }, [refreshDevices, updateLevel]);

  const switchMicrophone = useCallback(async (deviceId: string) => {
    stop();
    await start(deviceId);
  }, [start, stop]);

  const toggleMute = useCallback(() => {
    setState((previous) => {
      const muted = !previous.muted;
      previous.stream?.getAudioTracks().forEach((track) => {
        track.enabled = !muted;
      });
      return { ...previous, muted };
    });
  }, []);

  useEffect(() => {
    if (!autoStart) return;
    void start();
    return () => {
      stop();
      stopMeter();
    };
  }, [autoStart, start, stop, stopMeter]);

  useEffect(() => {
    const onChange = () => {
      void refreshDevices();
    };
    navigator.mediaDevices?.addEventListener?.("devicechange", onChange);
    return () => navigator.mediaDevices?.removeEventListener?.("devicechange", onChange);
  }, [refreshDevices]);

  return useMemo(
    () => ({
      ...state,
      start,
      stop,
      switchMicrophone,
      toggleMute,
      refreshDevices
    }),
    [refreshDevices, start, state, stop, switchMicrophone, toggleMute]
  );
}
