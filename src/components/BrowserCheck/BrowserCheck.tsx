import { useBrowserSupport } from "../../hooks/useBrowserSupport";

export function BrowserCheck() {
  const support = useBrowserSupport();

  return (
    <section className="rtc-card rtc-col-6" aria-label="Browser compatibility check">
      <h3 className="rtc-heading">Browser compatibility</h3>
      <p>Overall: {support.supported ? "Supported" : "Limited support"}</p>
      {support.unsupportedFeatures.length > 0 ? (
        <ul>
          {support.unsupportedFeatures.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
      ) : (
        <p>All required APIs are available.</p>
      )}
    </section>
  );
}
