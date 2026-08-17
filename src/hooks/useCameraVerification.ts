import { useCallback, useMemo, useState } from "react";
import type { VerificationAnswer } from "../types";
import { useCamera } from "./useCamera";

export function useCameraVerification(options?: { autoStart?: boolean }) {
  const camera = useCamera(options?.autoStart ?? true);
  const [verified, setVerified] = useState<VerificationAnswer>(null);

  const onChange = useCallback((value: VerificationAnswer) => {
    setVerified(value);
  }, []);

  const selectedCameraName = useMemo(() => {
    const selected = camera.devices.find((device) => device.deviceId === camera.selectedDeviceId);
    return selected?.label ?? "No camera selected";
  }, [camera.devices, camera.selectedDeviceId]);

  return {
    ...camera,
    selectedCameraName,
    verified,
    onChange
  };
}
