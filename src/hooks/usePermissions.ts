import { useCallback, useEffect, useState } from "react";
import type { PermissionStateLike, PermissionStateMap } from "../types";

const unknownState: PermissionStateLike = "unknown";

async function queryPermission(name: PermissionName): Promise<PermissionStateLike> {
  if (!navigator.permissions?.query) {
    return "unsupported";
  }

  try {
    const status = await navigator.permissions.query({ name } as PermissionDescriptor);
    return status.state;
  } catch {
    return "unknown";
  }
}

export function usePermissions() {
  const [state, setState] = useState<PermissionStateMap>({
    camera: unknownState,
    microphone: unknownState,
    notifications: unknownState,
    clipboardRead: unknownState
  });

  const refresh = useCallback(async () => {
    if (typeof window === "undefined") {
      return;
    }

    const [camera, microphone, notifications, clipboardRead] = await Promise.all([
      queryPermission("camera"),
      queryPermission("microphone"),
      queryPermission("notifications"),
      queryPermission("clipboard-read" as PermissionName)
    ]);

    setState({ camera, microphone, notifications, clipboardRead });
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    ...state,
    refresh
  };
}
