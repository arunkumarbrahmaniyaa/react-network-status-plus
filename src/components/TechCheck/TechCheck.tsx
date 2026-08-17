import "../../styles/base.css";
import { useTechCheck } from "../../hooks/useTechCheck";
import { BrowserCheck } from "../BrowserCheck/BrowserCheck";
import { CameraVerification } from "../CameraVerification/CameraVerification";
import { InternetSpeedMeter } from "../InternetSpeedMeter/InternetSpeedMeter";
import { MicrophoneVerification } from "../MicrophoneVerification/MicrophoneVerification";
import { PermissionStatus } from "../PermissionCard/PermissionStatus";
import { ProgressIndicator } from "../ProgressIndicator/ProgressIndicator";
import { ReadinessScore } from "../ReadinessScore/ReadinessScore";
import { ResultSummary } from "../ResultSummary/ResultSummary";

export function TechCheck(props: {
  autoStart?: boolean;
  title?: string;
  runButtonLabel?: string;
  primaryColor?: string;
  successColor?: string;
  errorColor?: string;
  radius?: number;
  showAnimations?: boolean;
}) {
  const tech = useTechCheck({ autoStart: props.autoStart ?? true });

  const styleVars: Record<string, string> = {
    ...(props.primaryColor ? { ["--rtc-primary" as string]: props.primaryColor } : {}),
    ...(props.successColor ? { ["--rtc-success" as string]: props.successColor } : {}),
    ...(props.errorColor ? { ["--rtc-danger" as string]: props.errorColor } : {}),
    ...(props.radius !== undefined ? { ["--rtc-radius" as string]: `${props.radius}px` } : {})
  };

  return (
    <section className={`rtc-root ${props.showAnimations === false ? "rtc-no-anim" : ""}`} style={{ padding: 16, ...styleVars }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <h2 style={{ margin: 0 }}>{props.title ?? "Pre-call Tech Check"}</h2>
        <button className="rtc-button rtc-button-primary" onClick={() => void tech.runAllChecks()}>
          {props.runButtonLabel ?? "Run checks"}
        </button>
      </header>

      <div className="rtc-grid">
        <ReadinessScore score={tech.score} />
        <ProgressIndicator
          label={tech.progress.label}
          percent={tech.progress.percent}
          secondaryLabel={tech.running ? "Diagnostics in progress" : "Diagnostics idle"}
        />

        <BrowserCheck />
        <PermissionStatus />

        <CameraVerification onChange={tech.setCameraVerified} autoStart={false} />
        <MicrophoneVerification
          onHearChange={tech.setCanHearTestSound}
          onSeeLevelChange={tech.setCanSeeMicLevel}
          autoStart={false}
        />
        <InternetSpeedMeter title="Internet Speed" />

        <ResultSummary items={tech.summaryItems} onRetry={() => void tech.runAllChecks()} />
      </div>
    </section>
  );
}
