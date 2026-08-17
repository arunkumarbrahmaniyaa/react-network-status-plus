import type { CheckStatus } from "../../types";

function statusFromScore(score: number): CheckStatus {
  if (score >= 85) return "success";
  if (score >= 65) return "warning";
  return "error";
}

export function ReadinessScore(props: { score: number }) {
  const status = statusFromScore(props.score);
  return (
    <section className="rtc-card rtc-col-6" aria-live="polite" aria-label="Readiness score">
      <h3 className="rtc-heading">Overall readiness</h3>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <strong style={{ fontSize: 32 }}>{props.score} / 100</strong>
        <span className={`rtc-status-pill rtc-status-${status}`}>{status.toUpperCase()}</span>
      </div>
      <div className="rtc-meter" style={{ marginTop: 12 }}>
        <div className="rtc-meter-bar" style={{ width: `${props.score}%` }} />
      </div>
    </section>
  );
}
