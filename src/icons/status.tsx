import type { CheckStatus } from "../types";

export function StatusDot(props: { status: CheckStatus }) {
  const color =
    props.status === "success"
      ? "var(--rtc-success)"
      : props.status === "warning"
        ? "var(--rtc-warning)"
        : props.status === "error"
          ? "var(--rtc-danger)"
          : "#64748b";

  return (
    <span
      aria-hidden
      style={{
        width: 10,
        height: 10,
        borderRadius: 999,
        display: "inline-block",
        background: color,
        marginRight: 8
      }}
    />
  );
}
