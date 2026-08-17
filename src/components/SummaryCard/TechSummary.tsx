import type { CheckStatus } from "../../types";

function statusClass(status: CheckStatus) {
  if (status === "success") return "rtc-status-success";
  if (status === "warning") return "rtc-status-warning";
  if (status === "error") return "rtc-status-error";
  return "";
}

export function TechSummary(props: {
  camera: CheckStatus;
  microphone: CheckStatus;
  speaker: CheckStatus;
  network: CheckStatus;
  browser: CheckStatus;
}) {
  const rows: Array<[string, CheckStatus]> = [
    ["Camera", props.camera],
    ["Microphone", props.microphone],
    ["Speaker", props.speaker],
    ["Internet", props.network],
    ["Browser", props.browser]
  ];

  return (
    <section className="rtc-card rtc-col-6" aria-label="Tech summary">
      <h3 className="rtc-heading">Summary</h3>
      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {rows.map(([name, status]) => (
          <li key={name} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span>{name}</span>
            <span className={`rtc-status-pill ${statusClass(status)}`}>{status}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
