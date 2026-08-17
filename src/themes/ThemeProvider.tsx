import { createContext, useContext, useMemo } from "react";
import { DEFAULT_THEME } from "../constants/defaults";
import type { TechCheckTheme } from "../types";

const ThemeContext = createContext<TechCheckTheme>(DEFAULT_THEME);

export function TechCheckThemeProvider(props: {
  value?: Partial<TechCheckTheme>;
  children: React.ReactNode;
}) {
  const theme = useMemo(() => ({ ...DEFAULT_THEME, ...props.value }), [props.value]);

  return <ThemeContext.Provider value={theme}>{props.children}</ThemeContext.Provider>;
}

export function useTechCheckTheme() {
  return useContext(ThemeContext);
}
