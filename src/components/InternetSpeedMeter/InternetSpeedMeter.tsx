import { useMemo } from "react";
import { useInternetSpeed } from "../../hooks/useInternetSpeed";
import type { SpeedUnit } from "../../hooks/useInternetSpeed";

export function InternetSpeedMeter(props: {
  unit?: SpeedUnit;
  maxGaugeValue?: number;
  title?: string;
}) {
  const internet = useInternetSpeed({ unit: props.unit ?? "Mbps", maxGaugeValue: props.maxGaugeValue ?? 100 });
  const max = props.maxGaugeValue ?? 100;

  const needleRotation = useMemo(() => {
    const value = Math.max(0, Math.min(max, internet.needleValue));
    return -120 + (value / max) * 240;
  }, [internet.needleValue, max]);

  return (
    <section className="rtc-card rtc-col-6" aria-label="Internet speed meter">
      <h3 className="rtc-heading">{props.title ?? "Internet Speed"}</h3>
      <div className="rtc-speed-gauge">
        <svg viewBox="0 0 240 150" role="img" aria-label="Speedometer gauge">
          <path d="M20,130 A100,100 0 0,1 220,130" fill="none" stroke="#cbd5e1" strokeWidth="14" strokeLinecap="round" />
          <path d="M20,130 A100,100 0 0,1 220,130" fill="none" stroke="url(#rtcGaugeGradient)" strokeWidth="10" strokeLinecap="round" strokeDasharray="314" strokeDashoffset={Math.max(0, 314 - (internet.needleValue / max) * 314)} />
          <defs>
            <linearGradient id="rtcGaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>
          <g transform="translate(120 130)">
            <line x1="0" y1="0" x2="0" y2="-85" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" transform={`rotate(${needleRotation})`} />
            <circle cx="0" cy="0" r="7" fill="#0f172a" />
          </g>
        </svg>
      </div>

      <div className="rtc-speed-main">{internet.download ?? "-"} {internet.unit}</div>
      <p style={{ margin: "4px 0 10px" }}>{internet.speedTestInProgress ? "Testing speed..." : "Latest download speed"}</p>

      <div className="rtc-speed-stats">
        <span>Download: {internet.download ?? "-"} {internet.unit}</span>
        <span>Upload: {internet.upload ?? "-"} {internet.unit}</span>
        <span>Ping: {internet.rttMs ?? "-"} ms</span>
        <span>Latency: {internet.latencyMs ?? "-"} ms</span>
        <span>Quality: {internet.quality}</span>
        <span>Type: {internet.connectionType}</span>
        <span>Status: {internet.online ? "Online" : "Offline"}</span>
      </div>

      <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
        <select value={internet.unit} onChange={(event) => internet.setUnit(event.target.value as SpeedUnit)} aria-label="Select speed unit">
          <option value="Mbps">Mbps</option>
          <option value="Kbps">Kbps</option>
          <option value="Gbps">Gbps</option>
        </select>
        <button className="rtc-button rtc-button-primary" onClick={() => void internet.runTest()}>
          Run Speed Test
        </button>
      </div>
    </section>
  );
}
