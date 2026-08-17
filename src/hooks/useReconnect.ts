import { useEffect, useRef, useState } from "react";

export function useReconnect() {
  const [reconnecting, setReconnecting] = useState(false);
  const [lastOfflineAt, setLastOfflineAt] = useState<number | null>(null);
  const [lastOnlineAt, setLastOnlineAt] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const onOffline = () => {
      setReconnecting(true);
      setLastOfflineAt(Date.now());
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };

    const onOnline = () => {
      setLastOnlineAt(Date.now());
      timerRef.current = window.setTimeout(() => setReconnecting(false), 1500);
    };

    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);

    return () => {
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  return {
    reconnecting,
    lastOfflineAt,
    lastOnlineAt
  };
}
