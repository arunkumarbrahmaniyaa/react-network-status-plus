import type { TechCheckTheme } from "../types";

export const DEFAULT_PING_URL = "https://www.gstatic.com/generate_204";
export const DEFAULT_DOWNLOAD_TEST_URL = "https://speed.cloudflare.com/__down?bytes=1000000";
export const DEFAULT_UPLOAD_TEST_URL = "https://httpbin.org/post";

export const DEFAULT_THEME: TechCheckTheme = {
  primary: "#1d4ed8",
  success: "#15803d",
  warning: "#b45309",
  danger: "#b91c1c",
  surface: "#f8fafc",
  text: "#0f172a",
  radius: "14px"
};

export const NETWORK_HISTORY_SIZE = 25;
