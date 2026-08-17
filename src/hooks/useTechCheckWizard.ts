import { useCallback, useEffect, useMemo, useState } from "react";
import type { TechCheckWizardResult, WizardProgressItem, WizardStep } from "../types";
import { useCameraVerification } from "./useCameraVerification";
import { useInternetSpeed } from "./useInternetSpeed";
import { useMicrophoneVerification } from "./useMicrophoneVerification";

const STEP_ORDER: WizardStep[] = ["camera", "microphone", "internet", "summary"];

interface UseTechCheckWizardOptions {
  autoStartSpeedTest?: boolean;
}

export function useTechCheckWizard(options?: UseTechCheckWizardOptions) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [internetTask, setInternetTask] = useState("Waiting to start speed test");
  const [internetTaskProgress, setInternetTaskProgress] = useState(0);
  const [internetComplete, setInternetComplete] = useState(false);
  const [internetRunning, setInternetRunning] = useState(false);

  const currentStep = STEP_ORDER[currentStepIndex] ?? "camera";
  const camera = useCameraVerification({ autoStart: currentStep === "camera" });
  const microphone = useMicrophoneVerification({ autoStart: currentStep === "microphone" });
  const internet = useInternetSpeed({ unit: "Mbps" });

  const setStep = useCallback((step: WizardStep) => {
    const index = STEP_ORDER.indexOf(step);
    if (index === -1) return;
    setCurrentStepIndex(index);
  }, []);

  const cameraCanContinue = camera.verified === true;
  const microphoneCanContinue = microphone.canHearTestSound === true && microphone.canSeeMicLevel === true;
  const internetCanContinue = internetComplete;

  const canContinue =
    currentStep === "camera"
      ? cameraCanContinue
      : currentStep === "microphone"
        ? microphoneCanContinue
        : currentStep === "internet"
          ? internetCanContinue
          : true;

  const runInternetSequence = useCallback(async () => {
    if (internetRunning) return;

    setInternetRunning(true);
    setInternetComplete(false);

    setInternetTask("Measuring latency...");
    setInternetTaskProgress(12);
    await internet.refresh();

    setInternetTask("Measuring ping...");
    setInternetTaskProgress(28);
    await internet.refresh();

    setInternetTask("Testing download speed...");
    setInternetTaskProgress(55);
    await internet.runTest();

    setInternetTask("Calculating connection quality...");
    setInternetTaskProgress(100);
    await internet.refresh();

    setInternetTask("Internet speed test complete");
    setInternetComplete(true);
    setInternetRunning(false);
  }, [internet, internetRunning]);

  useEffect(() => {
    if (currentStep !== "internet") return;
    if (internetComplete) return;
    if (options?.autoStartSpeedTest === false) return;

    void runInternetSequence();
  }, [currentStep, internetComplete, options?.autoStartSpeedTest, runInternetSequence]);

  useEffect(() => {
    if (currentStep !== "internet") return;
    if (!internetRunning) return;

    if (internet.speedTestPhase === "download") {
      setInternetTask("Testing download speed...");
      setInternetTaskProgress(55);
      return;
    }

    if (internet.speedTestPhase === "upload") {
      setInternetTask("Testing upload speed...");
      setInternetTaskProgress(82);
    }
  }, [currentStep, internet.speedTestPhase, internetRunning]);

  const continueStep = useCallback(() => {
    if (!canContinue) return;
    setCurrentStepIndex((previous) => Math.min(previous + 1, STEP_ORDER.length - 1));
  }, [canContinue]);

  const retryCurrentStep = useCallback(async () => {
    if (currentStep === "camera") {
      camera.onChange(null);
      await camera.start();
      return;
    }

    if (currentStep === "microphone") {
      microphone.onHearChange(null);
      microphone.onSeeLevelChange(null);
      await microphone.start();
      return;
    }

    if (currentStep === "internet") {
      await runInternetSequence();
    }
  }, [camera, currentStep, microphone, runInternetSequence]);

  const networkPassed =
    internet.online && internet.quality !== "poor" && internet.quality !== "offline" && internetComplete;

  const result: TechCheckWizardResult = useMemo(
    () => ({
      cameraVerified: camera.verified === true,
      microphoneVerified: microphone.canSeeMicLevel === true,
      speakerVerified: microphone.canHearTestSound === true,
      networkPassed,
      readyToJoin:
        camera.verified === true &&
        microphone.canHearTestSound === true &&
        microphone.canSeeMicLevel === true &&
        networkPassed,
      downloadSpeed: internet.download,
      uploadSpeed: internet.upload,
      pingMs: internet.rttMs,
      latencyMs: internet.latencyMs,
      jitterMs: internet.jitterMs,
      connectionType: internet.connectionType,
      quality: internet.quality
    }),
    [
      camera.verified,
      internet.connectionType,
      internet.download,
      internet.jitterMs,
      internet.latencyMs,
      internet.quality,
      internet.rttMs,
      internet.upload,
      microphone.canHearTestSound,
      microphone.canSeeMicLevel,
      networkPassed
    ]
  );

  const progressItems: WizardProgressItem[] = useMemo(
    () =>
      STEP_ORDER.map((step, index) => ({
        id: step,
        label:
          step === "camera"
            ? "Camera"
            : step === "microphone"
              ? "Microphone"
              : step === "internet"
                ? "Internet"
                : "Summary",
        status: index < currentStepIndex ? "complete" : index === currentStepIndex ? "current" : "pending"
      })),
    [currentStepIndex]
  );

  return {
    stepOrder: STEP_ORDER,
    currentStep,
    currentStepIndex,
    totalSteps: STEP_ORDER.length,
    progressItems,
    camera,
    microphone,
    internet,
    internetTask,
    internetTaskProgress,
    internetComplete,
    internetRunning,
    canContinue,
    continueStep,
    setStep,
    retryCurrentStep,
    runInternetSequence,
    result
  };
}
