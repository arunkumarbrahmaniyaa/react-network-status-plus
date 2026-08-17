import { useState } from "react";
import { TechCheckWizard, type TechCheckWizardResult } from "../../src";

export default function App() {
  const [wizardResult, setWizardResult] = useState<TechCheckWizardResult | null>(null);

  return (
    <main className="demo-shell">
      <header className="demo-header">
        <h1>React Tech Check Demo</h1>
        <p>Guided step-by-step pre-call diagnostics wizard.</p>
      </header>

      <section className="demo-main">
        <TechCheckWizard
          autoStartSpeedTest
          allowRetry
          onComplete={(result) => {
            setWizardResult(result);
          }}
          onCancel={() => {
            setWizardResult(null);
          }}
          readyButtonLabel="Ready to Join"
          theme={{
            primary: "#2563eb",
            success: "#16a34a",
            danger: "#ef4444",
            radius: 12
          }}
          texts={{
            title: "Studio Tech Check",
            continueButton: "Next Step",
            cancelButton: "Exit",
            cameraQuestion: "Do you see yourself clearly in this preview?",
            hearQuestion: "Did you hear the speaker test sound?",
            seeMeterQuestion: "Is the microphone meter responding while you speak?",
            readyButton: "Join Session"
          }}
          renderButton={({ variant, children, ...buttonProps }) => (
            <button
              {...buttonProps}
              className={`demo-btn ${variant === "primary" ? "demo-btn-primary" : "demo-btn-secondary"}`}
            >
              {children}
            </button>
          )}
          renderSelect={({ value, onChange, ariaLabel, options }) => (
            <select
              value={value}
              onChange={(event) => onChange(event.target.value)}
              aria-label={ariaLabel}
              className="demo-select"
            >
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          )}
          renderRadio={({ checked, onChange, label, name }) => (
            <label className="demo-radio">
              <input type="radio" checked={checked} onChange={onChange} name={name} />
              <span>{label}</span>
            </label>
          )}
        />

        {wizardResult ? (
          <section className="demo-result-card" aria-live="polite">
            <h2>Wizard Completion Payload</h2>
            <pre>{JSON.stringify(wizardResult, null, 2)}</pre>
          </section>
        ) : null}
      </section>
    </main>
  );
}
