export function ProgressIndicator(props: { label: string; percent: number; secondaryLabel?: string }) {
  const boundedPercent = Math.max(0, Math.min(100, Math.round(props.percent)));

  return (
    <section className="rtc-card rtc-col-12" aria-label="Progress indicator" aria-live="polite">
      <h3 className="rtc-heading">{props.label}</h3>
      <div className="rtc-progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={boundedPercent}>
        <div className="rtc-progress-fill" style={{ width: `${boundedPercent}%` }} />
      </div>
      <p style={{ margin: "8px 0 0" }}>{boundedPercent}%</p>
      {props.secondaryLabel ? <p style={{ margin: "6px 0 0", color: "#334155" }}>{props.secondaryLabel}</p> : null}
    </section>
  );
}
