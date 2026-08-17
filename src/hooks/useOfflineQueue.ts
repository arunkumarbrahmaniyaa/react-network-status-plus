import { useCallback, useEffect, useMemo, useState } from "react";
import type { QueueItem } from "../types";

export function useOfflineQueue<T = unknown>(storageKey = "rtc:offline-queue") {
  const [queue, setQueue] = useState<QueueItem<T>[]>([]);
  const [online, setOnline] = useState(typeof navigator !== "undefined" ? navigator.onLine : false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem(storageKey);
    if (raw) {
      try {
        setQueue(JSON.parse(raw) as QueueItem<T>[]);
      } catch {
        setQueue([]);
      }
    }
  }, [storageKey]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(storageKey, JSON.stringify(queue));
  }, [queue, storageKey]);

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  const enqueue = useCallback((payload: T) => {
    setQueue((previous) => [
      ...previous,
      {
        id: crypto.randomUUID(),
        createdAt: Date.now(),
        payload
      }
    ]);
  }, []);

  const remove = useCallback((id: string) => {
    setQueue((previous) => previous.filter((item) => item.id !== id));
  }, []);

  const clear = useCallback(() => {
    setQueue([]);
  }, []);

  return useMemo(
    () => ({
      queue,
      online,
      enqueue,
      remove,
      clear
    }),
    [clear, enqueue, online, queue, remove]
  );
}
