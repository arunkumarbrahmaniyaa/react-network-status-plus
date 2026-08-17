import { useMicrophone } from "../../hooks/useMicrophone";

export function MicrophoneTest(props: { autoStart?: boolean }) {
  const microphone = useMicrophone(props.autoStart ?? true);

  return (
    <section className="rtc-card rtc-col-6" aria-label="Microphone test">
      <h3 className="rtc-heading">Microphone</h3>
      <div className="rtc-meter" aria-label="Microphone level meter">
        <div className="rtc-meter-bar" style={{ width: `${Math.round(microphone.level * 100)}%` }} />
      </div>
      <p style={{ marginTop: 8 }}>Level: {Math.round(microphone.level * 100)}%</p>
      <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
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
        <button className="rtc-button" onClick={microphone.toggleMute}>
          {microphone.muted ? "Unmute" : "Mute"}
        </button>
      </div>
      {microphone.error ? <p role="alert">{microphone.error}</p> : null}
    </section>
  );
}
