import type { StepResult } from "../../types";
import { StatusDot } from "../../icons/status";

export function ProgressSteps(props: { steps: StepResult[] }) {
  return (
    <section className="rtc-card rtc-col-12" aria-label="Tech check progress">
      <h3 className="rtc-heading">Progress</h3>
      <ol style={{ margin: 0, paddingInlineStart: 20 }}>
        {props.steps.map((step) => (
          <li key={step.name} style={{ marginBottom: 6 }}>
            <StatusDot status={step.status} />
            <strong>{step.name}:</strong> {step.message}
          </li>
        ))}
      </ol>
    </section>
  );
}
