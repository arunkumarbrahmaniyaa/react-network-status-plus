import type { SummaryItem } from "../../types";

function statusIcon(status: SummaryItem["status"]) {
  if (status === "success") return "✓";
  if (status === "error") return "✕";
  if (status === "warning") return "!";
  return "•";
}

export function ResultSummary(props: {
  items: SummaryItem[];
  onRetry?: () => void;
  successTitle?: string;
  failureTitle?: string;
}) {
  const hasFailure = props.items.some((item) => item.status === "error");

  return (
    <section className="rtc-card rtc-col-12" aria-label="Result summary">
      <h3 className="rtc-heading">
        {hasFailure
          ? props.failureTitle ?? "Some checks need attention"
          : props.successTitle ?? "Ready to Join"}
      </h3>

      <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {props.items.map((item) => (
          <li key={item.key} className={`rtc-result-row rtc-result-${item.status}`}>
            <span>{statusIcon(item.status)} {item.label}</span>
            {item.value ? <strong>{item.value}</strong> : null}
          </li>
        ))}
      </ul>

      {hasFailure ? (
        <button className="rtc-button" style={{ marginTop: 12 }} onClick={props.onRetry}>
          Retry Checks
        </button>
      ) : null}
    </section>
  );
}
