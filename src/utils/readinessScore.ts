import type {
  BrowserSupportState,
  CameraState,
  MicrophoneState,
  NetworkSnapshot,
  PermissionStateMap,
  SpeakerState
} from "../types";
import { scoreNetwork } from "./networkQuality";

interface ReadinessInput {
  network: NetworkSnapshot;
  camera: CameraState;
  microphone: MicrophoneState;
  speaker: SpeakerState;
  permissions: PermissionStateMap;
  browser: BrowserSupportState;
}

export function computeReadinessScore(input: ReadinessInput): number {
  const network = scoreNetwork({
    online: input.network.online,
    latencyMs: input.network.latencyMs,
    jitterMs: input.network.jitterMs,
    packetLossPercent: input.network.packetLossPercent,
    downlinkMbps: input.network.downlinkMbps
  });

  const camera = input.camera.status === "success" ? 100 : input.camera.status === "warning" ? 65 : 25;
  const mic = input.microphone.status === "success" ? 100 : input.microphone.status === "warning" ? 65 : 25;
  const speaker = input.speaker.status === "success" ? 100 : input.speaker.status === "warning" ? 65 : 25;

  const permissionValues = Object.values(input.permissions);
  const permissionGranted = permissionValues.filter((value) => value === "granted").length;
  const permissionScore = Math.round((permissionGranted / permissionValues.length) * 100);

  const browserScore = input.browser.supported ? 100 : Math.max(20, 100 - input.browser.unsupportedFeatures.length * 20);

  return Math.round(network * 0.35 + camera * 0.15 + mic * 0.15 + speaker * 0.1 + permissionScore * 0.1 + browserScore * 0.15);
}
