import { describe, expect, it } from "vitest";
import { computeReadinessScore } from "../src/utils/readinessScore";

describe("computeReadinessScore", () => {
  it("returns high score for healthy diagnostics", () => {
    const score = computeReadinessScore({
      network: {
        online: true,
        connectionType: "wifi",
        effectiveType: "4g",
        downlinkMbps: 40,
        rttMs: 25,
        latencyMs: 22,
        jitterMs: 4,
        packetLossPercent: 0,
        uploadMbps: 20,
        downloadMbps: 32,
        reconnecting: false,
        quality: "excellent",
        lastUpdatedAt: Date.now()
      },
      camera: {
        status: "success",
        permission: "granted",
        devices: [],
        selectedDeviceId: null,
        stream: null,
        width: null,
        height: null,
        frameRate: null,
        error: null
      },
      microphone: {
        status: "success",
        permission: "granted",
        devices: [],
        selectedDeviceId: null,
        stream: null,
        level: 0,
        muted: false,
        error: null
      },
      speaker: {
        status: "success",
        supported: true,
        devices: [],
        selectedDeviceId: null,
        playing: false,
        error: null
      },
      permissions: {
        camera: "granted",
        microphone: "granted",
        notifications: "granted",
        clipboardRead: "granted"
      },
      browser: {
        webrtc: true,
        mediaDevices: true,
        permissionsApi: true,
        mediaRecorder: true,
        screenShare: true,
        audioOutputSelection: true,
        networkInformation: true,
        supported: true,
        unsupportedFeatures: []
      }
    });

    expect(score).toBeGreaterThanOrEqual(90);
  });
});
