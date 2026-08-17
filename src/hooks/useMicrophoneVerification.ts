import { useCallback, useEffect, useMemo, useState } from "react";
import type { VerificationAnswer } from "../types";
import { useMicrophone } from "./useMicrophone";
import { useSpeaker } from "./useSpeaker";

export function useMicrophoneVerification(options?: { autoStart?: boolean; levelThreshold?: number }) {
  const microphone = useMicrophone(options?.autoStart ?? true);
  const speaker = useSpeaker();
  const [canHearTestSound, setCanHearTestSound] = useState<VerificationAnswer>(null);
  const [canSeeMicLevel, setCanSeeMicLevel] = useState<VerificationAnswer>(null);

  useEffect(() => {
    void speaker.refreshDevices();
  }, [speaker]);

  const threshold = options?.levelThreshold ?? 0.06;
  const speakingDetected = microphone.level > threshold;

  const onHearChange = useCallback((value: VerificationAnswer) => {
    setCanHearTestSound(value);
  }, []);

  const onSeeLevelChange = useCallback((value: VerificationAnswer) => {
    setCanSeeMicLevel(value);
  }, []);

  const selectedMicName = useMemo(() => {
    const selected = microphone.devices.find((device) => device.deviceId === microphone.selectedDeviceId);
    return selected?.label ?? "No microphone selected";
  }, [microphone.devices, microphone.selectedDeviceId]);

  return {
    ...microphone,
    selectedMicName,
    speakingDetected,
    speaker,
    playTestSound: speaker.playTest,
    canHearTestSound,
    canSeeMicLevel,
    onHearChange,
    onSeeLevelChange
  };
}
