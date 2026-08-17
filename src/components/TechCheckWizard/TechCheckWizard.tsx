import { useEffect, useMemo, useRef } from "react";
import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";
import { useTechCheckWizard } from "../../hooks/useTechCheckWizard";
import type { TechCheckWizardResult, WizardStep } from "../../types";

interface WizardRendererContext {
  wizard: ReturnType<typeof useTechCheckWizard>;
  allowRetry: boolean;
}

type StepRenderers = Partial<Record<WizardStep, (context: WizardRendererContext) => ReactNode>>;

type WizardSlot =
  | "root"
  | "header"
  | "progress"
  | "progressItem"
  | "step"
  | "footer"
  | "cameraPreview"
  | "speedometer"
  | "taskText"
  | "summaryReady"
  | "primaryButton"
  | "secondaryButton";

interface WizardButtonRenderProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  variant: "primary" | "secondary";
  children: ReactNode;
}

interface WizardSelectOption {
  value: string;
  label: string;
}

interface WizardSelectRenderProps {
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  options: WizardSelectOption[];
}

interface WizardRadioRenderProps {
  checked: boolean;
  onChange: () => void;
  label: string;
  name: string;
}

interface WizardTexts {
  title: string;
  stepCounterPrefix: string;
  cancelButton: string;
  continueButton: string;
  cameraStepTitle: string;
  cameraStepDescription: string;
  selectedCamera: string;
  loadingCamera: string;
  cameraDenied: string;
  refreshCameras: string;
  cameraQuestion: string;
  retryCamera: string;
  cameraTipsHeading: string;
  microphoneStepTitle: string;
  selectedMicrophone: string;
  microphoneVoiceDetected: string;
  microphoneVoicePrompt: string;
  microphoneLevelLabel: string;
  playTestSound: string;
  hearQuestion: string;
  seeMeterQuestion: string;
  retryMicrophone: string;
  microphoneTipsHeading: string;
  internetStepTitle: string;
  internetRetry: string;
  summaryStepTitle: string;
  readyToJoin: string;
  needsAttention: string;
  readyButton: string;
  yes: string;
  no: string;
}

const DEFAULT_TEXTS: WizardTexts = {
  title: "Tech Check Wizard",
  stepCounterPrefix: "Step",
  cancelButton: "Cancel",
  continueButton: "Continue",
  cameraStepTitle: "Step 1: Camera",
  cameraStepDescription: "Grant camera access, confirm the preview, and continue only after verification.",
  selectedCamera: "Selected camera",
  loadingCamera: "Loading camera preview...",
  cameraDenied: "Camera permission denied.",
  refreshCameras: "Refresh Cameras",
  cameraQuestion: "Can you see yourself clearly in the camera preview?",
  retryCamera: "Retry Camera Test",
  cameraTipsHeading: "Troubleshooting tips:",
  microphoneStepTitle: "Step 2: Microphone",
  selectedMicrophone: "Selected microphone",
  microphoneVoiceDetected: "Voice detected",
  microphoneVoicePrompt: "Speak to test microphone",
  microphoneLevelLabel: "Input level",
  playTestSound: "Play Test Sound",
  hearQuestion: "Can you hear the test sound clearly?",
  seeMeterQuestion: "Can you see the microphone indicator moving while you speak?",
  retryMicrophone: "Retry Microphone Test",
  microphoneTipsHeading: "Troubleshooting tips:",
  internetStepTitle: "Step 3: Internet",
  internetRetry: "Retry Internet Test",
  summaryStepTitle: "Step 4: Summary",
  readyToJoin: "Ready to Join",
  needsAttention: "Needs Attention",
  readyButton: "Ready to Join",
  yes: "Yes",
  no: "No"
};

function cx(...values: Array<string | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function TechCheckWizard(props: {
  onComplete?: (result: TechCheckWizardResult) => void;
  onCancel?: () => void;
  theme?: Partial<{
    primary: string;
    success: string;
    danger: string;
    text: string;
    radius: string | number;
  }>;
  allowRetry?: boolean;
  autoStartSpeedTest?: boolean;
  stepLabels?: Partial<Record<WizardStep, string>>;
  renderers?: StepRenderers;
  readyButtonLabel?: string;
  texts?: Partial<WizardTexts>;
  slotClassNames?: Partial<Record<WizardSlot, string>>;
  slotStyles?: Partial<Record<WizardSlot, CSSProperties>>;
  renderButton?: (props: WizardButtonRenderProps) => ReactNode;
  renderSelect?: (props: WizardSelectRenderProps) => ReactNode;
  renderRadio?: (props: WizardRadioRenderProps) => ReactNode;
}) {
  const wizard = useTechCheckWizard({ autoStartSpeedTest: props.autoStartSpeedTest ?? true });
  const allowRetry = props.allowRetry ?? true;
  const texts: WizardTexts = { ...DEFAULT_TEXTS, ...(props.texts ?? {}) };

  const cameraVideoRef = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    if (cameraVideoRef.current && wizard.camera.stream) {
      cameraVideoRef.current.srcObject = wizard.camera.stream;
    }
  }, [wizard.camera.stream]);

  const styleVars: Record<string, string> = {
    ...(props.theme?.primary ? { ["--rtc-primary"]: props.theme.primary } : {}),
    ...(props.theme?.success ? { ["--rtc-success"]: props.theme.success } : {}),
    ...(props.theme?.danger ? { ["--rtc-danger"]: props.theme.danger } : {}),
    ...(props.theme?.text ? { ["--rtc-text"]: props.theme.text } : {}),
    ...(props.theme?.radius !== undefined
      ? { ["--rtc-radius"]: typeof props.theme.radius === "number" ? `${props.theme.radius}px` : props.theme.radius }
      : {})
  };

  const stepLabel = (step: WizardStep) =>
    props.stepLabels?.[step] ??
    (step === "camera"
      ? "Camera"
      : step === "microphone"
        ? "Microphone"
        : step === "internet"
          ? "Internet"
          : "Summary");

  const renderButton = (buttonProps: WizardButtonRenderProps) => {
    if (props.renderButton) {
      return props.renderButton(buttonProps);
    }

    return (
      <button
        {...buttonProps}
        className={cx(
          "rtc-button",
          buttonProps.variant === "primary" ? "rtc-button-primary" : undefined,
          buttonProps.variant === "primary" ? props.slotClassNames?.primaryButton : props.slotClassNames?.secondaryButton,
          buttonProps.className
        )}
        style={{
          ...(buttonProps.variant === "primary"
            ? props.slotStyles?.primaryButton
            : props.slotStyles?.secondaryButton),
          ...buttonProps.style
        }}
      >
        {buttonProps.children}
      </button>
    );
  };

  const renderSelect = (selectProps: WizardSelectRenderProps) => {
    if (props.renderSelect) {
      return props.renderSelect(selectProps);
    }

    return (
      <select
        value={selectProps.value}
        onChange={(event) => selectProps.onChange(event.target.value)}
        aria-label={selectProps.ariaLabel}
      >
        {selectProps.options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  };

  const renderRadio = (radioProps: WizardRadioRenderProps) => {
    if (props.renderRadio) {
      return props.renderRadio(radioProps);
    }

    return (
      <label className="rtc-wizard-choice">
        <input
          type="radio"
          checked={radioProps.checked}
          onChange={radioProps.onChange}
          name={radioProps.name}
        />
        {radioProps.label}
      </label>
    );
  };

  const internetNeedleRotation = useMemo(() => {
    const max = 100;
    const value = Math.max(0, Math.min(max, wizard.internet.needleValue));
    return -120 + (value / max) * 240;
  }, [wizard.internet.needleValue]);

  const activeSpeedValue =
    wizard.internet.gaugePhase === "upload"
      ? wizard.internet.upload ?? 0
      : wizard.internet.download ?? wizard.internet.downlinkMbps ?? 0;
  const activeSpeedLabel = wizard.internet.gaugePhase === "upload" ? "Upload" : "Download";

  const renderDefaultStep = () => {
    if (wizard.currentStep === "camera") {
      return (
        <section
          className={cx("rtc-card rtc-col-12 rtc-wizard-step", props.slotClassNames?.step)}
          style={props.slotStyles?.step}
          aria-label="Camera verification step"
        >
          <h3 className="rtc-heading">{texts.cameraStepTitle.replace("Camera", stepLabel("camera"))}</h3>
          <p>{texts.cameraStepDescription}</p>
          <p>{texts.selectedCamera}: {wizard.camera.selectedCameraName}</p>

          <video
            ref={cameraVideoRef}
            autoPlay
            muted
            playsInline
            className={cx("rtc-wizard-camera", props.slotClassNames?.cameraPreview)}
            style={props.slotStyles?.cameraPreview}
            aria-label="Camera preview"
          />

          {wizard.camera.permission === "denied" ? <p role="alert">{texts.cameraDenied}</p> : null}
          {wizard.camera.status === "running" ? <p>{texts.loadingCamera}</p> : null}
          {wizard.camera.error ? <p role="alert">{wizard.camera.error}</p> : null}

          <div className="rtc-wizard-row">
            {renderSelect({
              value: wizard.camera.selectedDeviceId ?? "",
              onChange: (value) => void wizard.camera.switchCamera(value),
              ariaLabel: "Select camera",
              options: wizard.camera.devices.map((device) => ({
                value: device.deviceId,
                label: device.label
              }))
            })}
            {renderButton({
              variant: "secondary",
              onClick: () => void wizard.camera.refreshDevices(),
              children: texts.refreshCameras,
              type: "button"
            })}
          </div>

          <fieldset>
            <legend>{texts.cameraQuestion}</legend>
            {renderRadio({
              checked: wizard.camera.verified === true,
              onChange: () => wizard.camera.onChange(true),
              label: texts.yes,
              name: "wizard-camera-verify"
            })}
            {renderRadio({
              checked: wizard.camera.verified === false,
              onChange: () => wizard.camera.onChange(false),
              label: texts.no,
              name: "wizard-camera-verify"
            })}
          </fieldset>

          {wizard.camera.verified === false ? (
            <div className="rtc-wizard-help" role="alert">
              <p>{texts.cameraTipsHeading}</p>
              <ul>
                <li>Ensure camera permission is enabled in browser settings.</li>
                <li>Switch to a different camera device if available.</li>
                <li>Close any other app currently using the camera.</li>
              </ul>
              {allowRetry ? (
                renderButton({
                  variant: "secondary",
                  onClick: () => void wizard.retryCurrentStep(),
                  children: texts.retryCamera,
                  type: "button"
                })
              ) : null}
            </div>
          ) : null}
        </section>
      );
    }

    if (wizard.currentStep === "microphone") {
      const levelPercent = Math.round(wizard.microphone.level * 100);
      return (
        <section
          className={cx("rtc-card rtc-col-12 rtc-wizard-step", props.slotClassNames?.step)}
          style={props.slotStyles?.step}
          aria-label="Microphone verification step"
        >
          <h3 className="rtc-heading">{texts.microphoneStepTitle.replace("Microphone", stepLabel("microphone"))}</h3>
          <p>{texts.selectedMicrophone}: {wizard.microphone.selectedMicName}</p>

          <div className="rtc-wizard-voice-row">
            <span className={`rtc-mic-dot ${wizard.microphone.speakingDetected ? "rtc-mic-dot-active" : ""}`} />
            <span>{wizard.microphone.speakingDetected ? texts.microphoneVoiceDetected : texts.microphoneVoicePrompt}</span>
          </div>

          <div className="rtc-meter" aria-label="Microphone level">
            <div className="rtc-meter-bar" style={{ width: `${levelPercent}%` }} />
          </div>
          <p style={{ marginTop: 6 }}>{texts.microphoneLevelLabel}: {levelPercent}%</p>

          <div className="rtc-wizard-row">
            {renderSelect({
              value: wizard.microphone.selectedDeviceId ?? "",
              onChange: (value) => void wizard.microphone.switchMicrophone(value),
              ariaLabel: "Select microphone",
              options: wizard.microphone.devices.map((device) => ({
                value: device.deviceId,
                label: device.label
              }))
            })}
            {renderButton({
              variant: "primary",
              onClick: () => void wizard.microphone.playTestSound(),
              children: texts.playTestSound,
              type: "button"
            })}
          </div>

          <fieldset>
            <legend>{texts.hearQuestion}</legend>
            {renderRadio({
              checked: wizard.microphone.canHearTestSound === true,
              onChange: () => wizard.microphone.onHearChange(true),
              label: texts.yes,
              name: "wizard-mic-hear"
            })}
            {renderRadio({
              checked: wizard.microphone.canHearTestSound === false,
              onChange: () => wizard.microphone.onHearChange(false),
              label: texts.no,
              name: "wizard-mic-hear"
            })}
          </fieldset>

          <fieldset>
            <legend>{texts.seeMeterQuestion}</legend>
            {renderRadio({
              checked: wizard.microphone.canSeeMicLevel === true,
              onChange: () => wizard.microphone.onSeeLevelChange(true),
              label: texts.yes,
              name: "wizard-mic-see"
            })}
            {renderRadio({
              checked: wizard.microphone.canSeeMicLevel === false,
              onChange: () => wizard.microphone.onSeeLevelChange(false),
              label: texts.no,
              name: "wizard-mic-see"
            })}
          </fieldset>

          {wizard.microphone.canHearTestSound === false || wizard.microphone.canSeeMicLevel === false ? (
            <div className="rtc-wizard-help" role="alert">
              <p>{texts.microphoneTipsHeading}</p>
              <ul>
                <li>Check microphone permission in browser settings.</li>
                <li>Switch to another microphone from the selector.</li>
                <li>Increase input gain in your OS sound settings.</li>
              </ul>
              {allowRetry ? (
                renderButton({
                  variant: "secondary",
                  onClick: () => void wizard.retryCurrentStep(),
                  children: texts.retryMicrophone,
                  type: "button"
                })
              ) : null}
            </div>
          ) : null}
        </section>
      );
    }

    if (wizard.currentStep === "internet") {
      return (
        <section
          className={cx("rtc-card rtc-col-12 rtc-wizard-step", props.slotClassNames?.step)}
          style={props.slotStyles?.step}
          aria-label="Internet speed step"
        >
          <h3 className="rtc-heading">{texts.internetStepTitle.replace("Internet", stepLabel("internet"))}</h3>
          <div className="rtc-wizard-speed-layout">
            <div
              className={cx("rtc-wizard-speedometer", props.slotClassNames?.speedometer)}
              style={props.slotStyles?.speedometer}
            >
              <svg viewBox="0 0 300 190" role="img" aria-label="Internet speedometer">
                <defs>
                  <linearGradient id="rtcWizardGauge" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="45%" stopColor="#22c55e" />
                    <stop offset="100%" stopColor="#f59e0b" />
                  </linearGradient>
                </defs>
                <path d="M25,155 A125,125 0 0,1 275,155" fill="none" stroke="#d1d5db" strokeWidth="16" strokeLinecap="round" />
                <path
                  d="M25,155 A125,125 0 0,1 275,155"
                  fill="none"
                  stroke="url(#rtcWizardGauge)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray="393"
                  strokeDashoffset={Math.max(0, 393 - (wizard.internet.needleValue / 100) * 393)}
                />
                <g transform="translate(150 155)">
                  <line
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="-105"
                    stroke="#0f172a"
                    strokeWidth="5"
                    strokeLinecap="round"
                    transform={`rotate(${internetNeedleRotation})`}
                  />
                  <circle cx="0" cy="0" r="8" fill="#0f172a" />
                </g>
              </svg>
              <div className="rtc-wizard-speed-value">{activeSpeedValue} {wizard.internet.unit}</div>
              <p style={{ margin: "4px 0 0", textAlign: "center", fontWeight: 600 }}>{activeSpeedLabel} Speed</p>
            </div>

            <div>
              <p
                className={cx("rtc-wizard-task", props.slotClassNames?.taskText)}
                style={props.slotStyles?.taskText}
              >
                {wizard.internetTask}
              </p>
              <div className="rtc-progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={wizard.internetTaskProgress}>
                <div className="rtc-progress-fill" style={{ width: `${wizard.internetTaskProgress}%` }} />
              </div>

              <div className="rtc-wizard-network-grid">
                <div><strong>Download</strong><p>{wizard.internet.download ?? "-"} {wizard.internet.unit}</p></div>
                <div><strong>Upload</strong><p>{wizard.internet.upload ?? "-"} {wizard.internet.unit}</p></div>
                <div><strong>Ping</strong><p>{wizard.internet.rttMs ?? "-"} ms</p></div>
                <div><strong>Latency</strong><p>{wizard.internet.latencyMs ?? "-"} ms</p></div>
                <div><strong>Jitter</strong><p>{wizard.internet.jitterMs ?? "-"} ms</p></div>
                <div><strong>Connection</strong><p>{wizard.internet.connectionType || "unknown"}</p></div>
                <div><strong>Quality</strong><p>{wizard.internet.quality}</p></div>
                <div><strong>Status</strong><p>{wizard.internet.online ? "Online" : "Offline"}</p></div>
              </div>

              {allowRetry ? (
                renderButton({
                  variant: "secondary",
                  onClick: () => void wizard.retryCurrentStep(),
                  children: texts.internetRetry,
                  disabled: wizard.internetRunning,
                  type: "button"
                })
              ) : null}
            </div>
          </div>
        </section>
      );
    }

    return (
      <section
        className={cx("rtc-card rtc-col-12 rtc-wizard-step", props.slotClassNames?.step)}
        style={props.slotStyles?.step}
        aria-label="Final summary step"
      >
        <h3 className="rtc-heading">{texts.summaryStepTitle.replace("Summary", stepLabel("summary"))}</h3>
        <ul className="rtc-wizard-summary-list">
          <li>✅ Camera Verified: {wizard.result.cameraVerified ? "Yes" : "No"}</li>
          <li>✅ Microphone Verified: {wizard.result.microphoneVerified ? "Yes" : "No"}</li>
          <li>✅ Speaker Verified: {wizard.result.speakerVerified ? "Yes" : "No"}</li>
          <li>✅ Internet Connection: {wizard.result.quality}</li>
          <li>Download Speed: {wizard.result.downloadSpeed ?? "-"} Mbps</li>
          <li>Upload Speed: {wizard.result.uploadSpeed ?? "-"} Mbps</li>
          <li>Ping: {wizard.result.pingMs ?? "-"} ms</li>
        </ul>

        <p
          className={cx(
            `rtc-wizard-ready ${wizard.result.readyToJoin ? "rtc-wizard-ready-ok" : "rtc-wizard-ready-bad"}`,
            props.slotClassNames?.summaryReady
          )}
          style={props.slotStyles?.summaryReady}
        >
          {wizard.result.readyToJoin ? texts.readyToJoin : texts.needsAttention}
        </p>

        {renderButton({
          variant: "primary",
          onClick: () => props.onComplete?.(wizard.result),
          disabled: !wizard.result.readyToJoin,
          children: props.readyButtonLabel ?? texts.readyButton,
          type: "button"
        })}
      </section>
    );
  };

  const customRenderer = props.renderers?.[wizard.currentStep];

  return (
    <section
      className={cx("rtc-root", props.slotClassNames?.root)}
      style={{ padding: 16, ...styleVars, ...props.slotStyles?.root }}
    >
      <header className={cx("rtc-wizard-header", props.slotClassNames?.header)} style={props.slotStyles?.header}>
        <div>
          <h2 style={{ margin: 0 }}>{texts.title}</h2>
          <p style={{ margin: "6px 0 0" }}>
            {texts.stepCounterPrefix} {wizard.currentStepIndex + 1} of {wizard.totalSteps}
          </p>
        </div>
        {props.onCancel ? (
          renderButton({
            variant: "secondary",
            onClick: props.onCancel,
            children: texts.cancelButton,
            type: "button"
          })
        ) : null}
      </header>

      <nav
        className={cx("rtc-wizard-progress", props.slotClassNames?.progress)}
        style={props.slotStyles?.progress}
        aria-label="Wizard progress"
      >
        {wizard.progressItems.map((item) => (
          <div
            key={item.id}
            className={cx(
              `rtc-wizard-progress-item rtc-wizard-progress-${item.status}`,
              props.slotClassNames?.progressItem
            )}
            style={props.slotStyles?.progressItem}
          >
            <span className="rtc-wizard-progress-dot" aria-hidden>
              {item.status === "complete" ? "✓" : ""}
            </span>
            <span>{stepLabel(item.id)}</span>
          </div>
        ))}
      </nav>

      <div className="rtc-grid">
        <div className="rtc-col-12 rtc-wizard-transition">
          {customRenderer ? customRenderer({ wizard, allowRetry }) : renderDefaultStep()}
        </div>
      </div>

      {wizard.currentStep !== "summary" ? (
        <footer className={cx("rtc-wizard-footer", props.slotClassNames?.footer)} style={props.slotStyles?.footer}>
          {renderButton({
            variant: "primary",
            onClick: wizard.continueStep,
            disabled: !wizard.canContinue,
            children: texts.continueButton,
            type: "button"
          })}
        </footer>
      ) : null}
    </section>
  );
}
