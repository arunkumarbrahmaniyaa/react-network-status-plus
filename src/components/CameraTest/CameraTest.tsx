import { useEffect, useRef } from "react";
import { useCamera } from "../../hooks/useCamera";

export function CameraTest(props: { autoStart?: boolean }) {
  const camera = useCamera(props.autoStart ?? true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (videoRef.current && camera.stream) {
      videoRef.current.srcObject = camera.stream;
    }
  }, [camera.stream]);

  return (
    <section className="rtc-card rtc-col-6" aria-label="Camera test">
      <h3 className="rtc-heading">Camera</h3>
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        style={{ width: "100%", minHeight: 180, borderRadius: 12, background: "#0f172a" }}
      />
      <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
        <select
          value={camera.selectedDeviceId ?? ""}
          onChange={(event) => void camera.switchCamera(event.target.value)}
          aria-label="Select camera"
        >
          {camera.devices.map((device) => (
            <option key={device.deviceId} value={device.deviceId}>
              {device.label}
            </option>
          ))}
        </select>
        <button className="rtc-button" onClick={() => void camera.refreshDevices()}>
          Refresh devices
        </button>
      </div>
      {camera.error ? <p role="alert">{camera.error}</p> : null}
    </section>
  );
}
