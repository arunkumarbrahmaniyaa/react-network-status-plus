import { useCallback, useMemo, useRef, useState } from "react";
import type { SpeakerDeviceInfo, SpeakerState } from "../types";

type AudioElementWithSink = HTMLAudioElement & { setSinkId?: (deviceId: string) => Promise<void> };

async function listOutputDevices(): Promise<SpeakerDeviceInfo[]> {
  const devices = await navigator.mediaDevices.enumerateDevices();
  return devices
    .filter((device) => device.kind === "audiooutput")
    .map((device, index) => ({
      deviceId: device.deviceId,
      label: device.label || `Speaker ${index + 1}`
    }));
}

export function useSpeaker() {
  const audioRef = useRef<AudioElementWithSink | null>(null);
  const [state, setState] = useState<SpeakerState>({
    status: "idle",
    supported: typeof window !== "undefined" && "setSinkId" in HTMLMediaElement.prototype,
    devices: [],
    selectedDeviceId: null,
    playing: false,
    error: null
  });

  const refreshDevices = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    const devices = await listOutputDevices();
    setState((previous) => ({
      ...previous,
      devices,
      selectedDeviceId: previous.selectedDeviceId ?? devices[0]?.deviceId ?? null,
      status: devices.length > 0 ? "success" : "warning"
    }));
  }, []);

  const playTest = useCallback(async (src?: string) => {
    setState((previous) => ({ ...previous, status: "running", error: null }));
    try {
      if (!audioRef.current) {
        audioRef.current = new Audio() as AudioElementWithSink;
      }
      const audio = audioRef.current;
      audio.src = src ?? "https://actions.google.com/sounds/v1/alarms/beep_short.ogg";

      if (state.selectedDeviceId && audio.setSinkId) {
        await audio.setSinkId(state.selectedDeviceId);
      }

      await audio.play();
      setState((previous) => ({ ...previous, playing: true, status: "success" }));

      audio.onended = () => setState((previous) => ({ ...previous, playing: false }));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Speaker test failed";
      setState((previous) => ({ ...previous, status: "error", error: message }));
    }
  }, [state.selectedDeviceId]);

  const stop = useCallback(() => {
    if (!audioRef.current) return;
    audioRef.current.pause();
    audioRef.current.currentTime = 0;
    setState((previous) => ({ ...previous, playing: false }));
  }, []);

  const switchSpeaker = useCallback((deviceId: string) => {
    setState((previous) => ({ ...previous, selectedDeviceId: deviceId }));
  }, []);

  return useMemo(
    () => ({
      ...state,
      refreshDevices,
      playTest,
      stop,
      switchSpeaker
    }),
    [playTest, refreshDevices, state, stop, switchSpeaker]
  );
}
