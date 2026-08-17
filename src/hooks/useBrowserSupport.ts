import { useMemo } from "react";
import type { BrowserSupportState } from "../types";
import { isBrowser } from "../utils/safeWindow";

function evaluateSupport(): BrowserSupportState {
  if (!isBrowser) {
    return {
      webrtc: false,
      mediaDevices: false,
      permissionsApi: false,
      mediaRecorder: false,
      screenShare: false,
      audioOutputSelection: false,
      networkInformation: false,
      supported: false,
      unsupportedFeatures: ["Browser context unavailable"]
    };
  }

  const nav = navigator as Navigator & {
    connection?: unknown;
    mozConnection?: unknown;
    webkitConnection?: unknown;
  };

  const webrtc = typeof RTCPeerConnection !== "undefined";
  const mediaDevices = !!navigator.mediaDevices?.getUserMedia;
  const permissionsApi = typeof navigator.permissions !== "undefined";
  const mediaRecorder = typeof MediaRecorder !== "undefined";
  const screenShare = !!navigator.mediaDevices?.getDisplayMedia;
  const audioOutputSelection = "setSinkId" in HTMLMediaElement.prototype;
  const networkInformation = !!(nav.connection || nav.mozConnection || nav.webkitConnection);

  const unsupportedFeatures: string[] = [];
  if (!webrtc) unsupportedFeatures.push("WebRTC");
  if (!mediaDevices) unsupportedFeatures.push("MediaDevices API");
  if (!permissionsApi) unsupportedFeatures.push("Permissions API");
  if (!mediaRecorder) unsupportedFeatures.push("MediaRecorder");
  if (!screenShare) unsupportedFeatures.push("Screen Sharing");

  const supported = unsupportedFeatures.length <= 1;

  return {
    webrtc,
    mediaDevices,
    permissionsApi,
    mediaRecorder,
    screenShare,
    audioOutputSelection,
    networkInformation,
    supported,
    unsupportedFeatures
  };
}

export function useBrowserSupport() {
  return useMemo(() => evaluateSupport(), []);
}
