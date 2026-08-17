import { useEffect, useId, useRef } from "react";
import { useCameraVerification } from "../../hooks/useCameraVerification";
import type { VerificationAnswer } from "../../types";

export function CameraVerification(props: {
  question?: string;
  onChange?: (verified: VerificationAnswer) => void;
  autoStart?: boolean;
  yesLabel?: string;
  noLabel?: string;
}) {
  const camera = useCameraVerification({ autoStart: props.autoStart ?? true });
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const groupId = useId();

  useEffect(() => {
    if (videoRef.current && camera.stream) {
      videoRef.current.srcObject = camera.stream;
    }
  }, [camera.stream]);

  useEffect(() => {
    props.onChange?.(camera.verified);
  }, [camera.verified, props]);

  return (
    <section className="rtc-card rtc-col-6" aria-label="Camera verification">
      <h3 className="rtc-heading">Camera Verification</h3>
      <p>Selected camera: {camera.selectedCameraName}</p>
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        style={{ width: "100%", minHeight: 200, borderRadius: 12, background: "#0f172a" }}
      />

      {camera.status === "running" ? <p>Loading camera preview...</p> : null}
      {camera.permission === "denied" ? <p role="alert">Camera permission denied</p> : null}
      {camera.error ? <p role="alert">{camera.error}</p> : null}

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
          Refresh cameras
        </button>
      </div>

      <fieldset style={{ marginTop: 14 }}>
        <legend>{props.question ?? "Can you see yourself clearly in the camera preview?"}</legend>
        <label style={{ marginRight: 12 }}>
          <input
            type="radio"
            name={groupId}
            checked={camera.verified === true}
            onChange={() => camera.onChange(true)}
          />
          {props.yesLabel ?? "Yes"}
        </label>
        <label>
          <input
            type="radio"
            name={groupId}
            checked={camera.verified === false}
            onChange={() => camera.onChange(false)}
          />
          {props.noLabel ?? "No"}
        </label>
      </fieldset>
    </section>
  );
}
