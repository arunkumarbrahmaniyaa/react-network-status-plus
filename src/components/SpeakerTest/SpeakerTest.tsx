import { useEffect } from "react";
import { useSpeaker } from "../../hooks/useSpeaker";

export function SpeakerTest() {
  const speaker = useSpeaker();

  useEffect(() => {
    void speaker.refreshDevices();
  }, [speaker]);

  return (
    <section className="rtc-card rtc-col-6" aria-label="Speaker test">
      <h3 className="rtc-heading">Speaker</h3>
      <p>Audio output selection: {speaker.supported ? "Supported" : "Not supported"}</p>
      <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
        <select
          value={speaker.selectedDeviceId ?? ""}
          onChange={(event) => speaker.switchSpeaker(event.target.value)}
          aria-label="Select speaker"
        >
          {speaker.devices.map((device) => (
            <option key={device.deviceId} value={device.deviceId}>
              {device.label}
            </option>
          ))}
        </select>
        <button className="rtc-button rtc-button-primary" onClick={() => void speaker.playTest()}>
          Play sound
        </button>
        <button className="rtc-button" onClick={speaker.stop}>
          Stop
        </button>
      </div>
      {speaker.error ? <p role="alert">{speaker.error}</p> : null}
    </section>
  );
}
