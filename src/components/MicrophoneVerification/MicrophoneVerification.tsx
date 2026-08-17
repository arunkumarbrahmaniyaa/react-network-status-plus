import { useEffect, useId } from "react";
import { useMicrophoneVerification } from "../../hooks/useMicrophoneVerification";
import type { VerificationAnswer } from "../../types";

export function MicrophoneVerification(props: {
  onHearChange?: (value: VerificationAnswer) => void;
  onSeeLevelChange?: (value: VerificationAnswer) => void;
  autoStart?: boolean;
}) {
  const microphone = useMicrophoneVerification({ autoStart: props.autoStart ?? true });
  const hearGroupId = useId();
  const meterGroupId = useId();

  useEffect(() => {
    props.onHearChange?.(microphone.canHearTestSound);
  }, [microphone.canHearTestSound, props]);

  useEffect(() => {
    props.onSeeLevelChange?.(microphone.canSeeMicLevel);
  }, [microphone.canSeeMicLevel, props]);

  const levelPercent = Math.round(microphone.level * 100);

  return (
    <section className="rtc-card rtc-col-6" aria-label="Microphone verification">
      <h3 className="rtc-heading">Microphone Verification</h3>
      <p>Selected microphone: {microphone.selectedMicName}</p>

      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
        <span className={`rtc-mic-dot ${microphone.speakingDetected ? "rtc-mic-dot-active" : ""}`} aria-hidden />
        <span>{microphone.speakingDetected ? "Voice detected" : "Speak to test input"}</span>
      </div>

      <div className="rtc-meter" aria-label="Live microphone level">
        <div className="rtc-meter-bar" style={{ width: `${levelPercent}%` }} />
      </div>
      <p style={{ marginTop: 6 }}>Input level: {levelPercent}%</p>

      <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
        <select
          value={microphone.selectedDeviceId ?? ""}
          onChange={(event) => void microphone.switchMicrophone(event.target.value)}
          aria-label="Select microphone"
        >
          {microphone.devices.map((device) => (
            <option key={device.deviceId} value={device.deviceId}>
              {device.label}
            </option>
          ))}
        </select>
        <button className="rtc-button" onClick={() => void microphone.playTestSound()}>
          Play Test Sound
        </button>
      </div>

      <fieldset style={{ marginTop: 14 }}>
        <legend>Can you hear the test sound clearly?</legend>
        <label style={{ marginRight: 12 }}>
          <input
            type="radio"
            name={hearGroupId}
            checked={microphone.canHearTestSound === true}
            onChange={() => microphone.onHearChange(true)}
          />
          Yes
        </label>
        <label>
          <input
            type="radio"
            name={hearGroupId}
            checked={microphone.canHearTestSound === false}
            onChange={() => microphone.onHearChange(false)}
          />
          No
        </label>
      </fieldset>

      <fieldset style={{ marginTop: 12 }}>
        <legend>Can you see the microphone level moving while you speak?</legend>
        <label style={{ marginRight: 12 }}>
          <input
            type="radio"
            name={meterGroupId}
            checked={microphone.canSeeMicLevel === true}
            onChange={() => microphone.onSeeLevelChange(true)}
          />
          Yes
        </label>
        <label>
          <input
            type="radio"
            name={meterGroupId}
            checked={microphone.canSeeMicLevel === false}
            onChange={() => microphone.onSeeLevelChange(false)}
          />
          No
        </label>
      </fieldset>

      {microphone.error ? <p role="alert">{microphone.error}</p> : null}
    </section>
  );
}
