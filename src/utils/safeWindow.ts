export const isBrowser = typeof window !== "undefined";

export function safeNavigator(): Navigator | null {
  if (!isBrowser) return null;
  return window.navigator;
}
