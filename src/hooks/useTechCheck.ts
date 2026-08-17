import { useCallback, useEffect, useMemo, useState } from "react";
import type { CheckStatus, ProgressState, StepResult, SummaryItem, TechCheckOptions } from "../types";
import { useBrowserSupport } from "./useBrowserSupport";
import { useCameraVerification } from "./useCameraVerification";
import { useInternetSpeed } from "./useInternetSpeed";
import { useMicrophoneVerification } from "./useMicrophoneVerification";
import { usePermissions } from "./usePermissions";

const defaultOptions: Required<Pick<TechCheckOptions, "autoStart">> = {
  autoStart: false
};

export function useTechCheck(options?: TechCheckOptions) {
  const mergedOptions = { ...defaultOptions, ...options };

  const browser = useBrowserSupport();
  const permissions = usePermissions();
  const camera = useCameraVerification({ autoStart: false });
  const microphone = useMicrophoneVerification({ autoStart: false });
  const internet = useInternetSpeed({ unit: "Mbps" });

  const [running, setRunning] = useState(false);
  const [steps, setSteps] = useState<StepResult[]>([]);
  const [progress, setProgress] = useState<ProgressState>({
    label: "Idle",
    percent: 0,
    active: false
  });

  const pushStep = useCallback((name: string, status: CheckStatus, message: string) => {
    setSteps((previous) => [...previous, { name, status, message }]);
  }, []);

  const setProgressState = useCallback((label: string, percent: number, active = true) => {
    setProgress({ label, percent, active });
  }, []);

  const runAllChecks = useCallback(async () => {
    setRunning(true);
    setSteps([]);
    setProgressState("Checking browser compatibility...", 8);

    pushStep(
      "Browser Compatibility",
      browser.supported ? "success" : "warning",
      browser.supported ? "Browser APIs look compatible" : `Missing: ${browser.unsupportedFeatures.join(", ")}`
    );

    setProgressState("Requesting camera and microphone permissions...", 18);
    await permissions.refresh();
    pushStep(
      "Permissions",
      permissions.camera === "granted" && permissions.microphone === "granted" ? "success" : "warning",
      "Camera and microphone permissions inspected"
    );

    setProgressState("Starting camera preview...", 34);
    await camera.start();
    pushStep("Camera Test", camera.error ? "error" : "success", camera.error ?? "Camera stream is active");

    setProgressState("Starting microphone check...", 52);
    await microphone.start();
    pushStep(
      "Microphone Test",
      microphone.error ? "error" : "success",
      microphone.error ?? "Microphone captures audio"
    );

    setProgressState("Detecting speaker output...", 68);
    await microphone.speaker.refreshDevices();
    pushStep(
      "Speaker Detection",
      microphone.speaker.devices.length > 0 ? "success" : "warning",
      microphone.speaker.devices.length > 0 ? "Output devices detected" : "No speaker device found"
    );

    setProgressState("Testing download and upload speed...", 84);
    await internet.runTest();
    pushStep(
      "Internet Speed",
      internet.online ? "success" : "error",
      internet.online
        ? `Latency ${internet.latencyMs ?? "-"}ms, Download ${internet.download ?? "-"} ${internet.unit}`
        : "You are offline"
    );

    setProgressState("Building final summary...", 100, false);
    setRunning(false);
  }, [
    browser.supported,
    browser.unsupportedFeatures,
    camera,
    internet,
    microphone,
    permissions,
    pushStep,
    setProgressState
  ]);

  const cameraStatus: CheckStatus = useMemo(() => {
    if (camera.error) return "error";
    if (camera.verified === false) return "error";
    if (camera.verified === true) return "success";
    return camera.status;
  }, [camera.error, camera.status, camera.verified]);

  const microphoneStatus: CheckStatus = useMemo(() => {
    if (microphone.error) return "error";
    if (microphone.canHearTestSound === false || microphone.canSeeMicLevel === false) return "error";
    if (microphone.canHearTestSound === true && microphone.canSeeMicLevel === true) return "success";
    return microphone.status;
  }, [microphone.canHearTestSound, microphone.canSeeMicLevel, microphone.error, microphone.status]);

  const networkStatus: CheckStatus = useMemo(() => {
    if (!internet.online) return "error";
    if (internet.quality === "excellent" || internet.quality === "good") return "success";
    if (internet.quality === "fair") return "warning";
    return "error";
  }, [internet.online, internet.quality]);

  const summaryItems: SummaryItem[] = useMemo(
    () => [
      { key: "camera", label: "Camera Verified", status: cameraStatus },
      { key: "microphone", label: "Microphone Verified", status: microphoneStatus },
      {
        key: "speaker",
        label: "Speaker Verified",
        status: microphone.speaker.devices.length > 0 ? "success" : "warning"
      },
      {
        key: "network",
        label: "Internet Connection Good",
        status: networkStatus,
        value: internet.quality
      },
      {
        key: "download",
        label: "Download Speed",
        status: internet.download !== null ? "success" : "warning",
        value: internet.download !== null ? `${internet.download} ${internet.unit}` : "-"
      },
      {
        key: "upload",
        label: "Upload Speed",
        status: internet.upload !== null ? "success" : "warning",
        value: internet.upload !== null ? `${internet.upload} ${internet.unit}` : "-"
      },
      {
        key: "ping",
        label: "Ping",
        status: internet.rttMs !== null ? "success" : "warning",
        value: internet.rttMs !== null ? `${internet.rttMs} ms` : "-"
      },
      {
        key: "ready",
        label: "Ready to Join",
        status: cameraStatus === "success" && microphoneStatus === "success" && networkStatus !== "error" ? "success" : "error"
      }
    ],
    [
      cameraStatus,
      internet.download,
      internet.quality,
      internet.rttMs,
      internet.unit,
      internet.upload,
      microphone.speaker.devices.length,
      microphoneStatus,
      networkStatus
    ]
  );

  const score = useMemo(() => {
    let nextScore = 0;
    if (cameraStatus === "success") nextScore += 25;
    if (microphoneStatus === "success") nextScore += 25;
    if (networkStatus === "success") nextScore += 25;
    if (browser.supported) nextScore += 15;
    if (permissions.camera === "granted" && permissions.microphone === "granted") nextScore += 10;
    return Math.max(0, Math.min(100, nextScore));
  }, [browser.supported, cameraStatus, microphoneStatus, networkStatus, permissions.camera, permissions.microphone]);

  const overallStatus: CheckStatus = useMemo(() => {
    if (summaryItems.some((item) => item.key === "ready" && item.status === "success")) return "success";
    if (score >= 65) return "warning";
    return "error";
  }, [score, summaryItems]);

  const setCameraVerified = useCallback((verified: boolean | null) => {
    camera.onChange(verified);
  }, [camera]);

  const setCanHearTestSound = useCallback((value: boolean | null) => {
    microphone.onHearChange(value);
  }, [microphone]);

  const setCanSeeMicLevel = useCallback((value: boolean | null) => {
    microphone.onSeeLevelChange(value);
  }, [microphone]);

  useEffect(() => {
    if (!mergedOptions.autoStart) return;
    void runAllChecks();
  }, [mergedOptions.autoStart, runAllChecks]);

  return {
    running,
    runAllChecks,
    progress,
    score,
    overallStatus,
    steps,
    summaryItems,
    network: internet,
    camera,
    microphone,
    speaker: microphone.speaker,
    permissions,
    browser,
    setCameraVerified,
    setCanHearTestSound,
    setCanSeeMicLevel
  };
}
