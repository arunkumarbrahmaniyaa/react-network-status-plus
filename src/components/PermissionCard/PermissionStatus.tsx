import { usePermissions } from "../../hooks/usePermissions";

export function PermissionStatus() {
  const permissions = usePermissions();

  return (
    <section className="rtc-card rtc-col-6" aria-label="Permission status">
      <h3 className="rtc-heading">Permissions</h3>
      <p>Camera: {permissions.camera}</p>
      <p>Microphone: {permissions.microphone}</p>
      <p>Notifications: {permissions.notifications}</p>
      <p>Clipboard: {permissions.clipboardRead}</p>
      <button className="rtc-button" onClick={() => void permissions.refresh()}>
        Re-check permissions
      </button>
    </section>
  );
}
