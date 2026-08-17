import { useNetwork } from "../../hooks/useNetwork";

export function NetworkStatus() {
  const network = useNetwork({ autoSpeedTest: false });

  return (
    <section className="rtc-card rtc-col-6" aria-live="polite" aria-label="Network status">
      <h3 className="rtc-heading">Network</h3>
      <p>Status: {network.online ? "Online" : "Offline"}</p>
      <p>Quality: {network.quality}</p>
      <p>Latency: {network.latencyMs ?? "-"} ms</p>
      <p>Jitter: {network.jitterMs ?? "-"} ms</p>
      <p>Packet loss: {network.packetLossPercent ?? "-"}%</p>
      <p>Downlink: {network.downlinkMbps ?? "-"} Mbps</p>
      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <button className="rtc-button" onClick={() => void network.refresh()}>
          Refresh
        </button>
        <button className="rtc-button rtc-button-primary" onClick={() => void network.runSpeedTest()}>
          Run speed test
        </button>
      </div>
    </section>
  );
}
