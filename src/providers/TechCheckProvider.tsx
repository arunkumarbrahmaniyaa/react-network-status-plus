import { createContext, useContext } from "react";
import { useTechCheck } from "../hooks/useTechCheck";

type TechCheckContextValue = ReturnType<typeof useTechCheck> | null;

const TechCheckContext = createContext<TechCheckContextValue>(null);

export function TechCheckProvider(props: {
  options?: Parameters<typeof useTechCheck>[0];
  children: React.ReactNode;
}) {
  const value = useTechCheck(props.options);
  return <TechCheckContext.Provider value={value}>{props.children}</TechCheckContext.Provider>;
}

export function useTechCheckContext() {
  const context = useContext(TechCheckContext);
  if (!context) {
    throw new Error("useTechCheckContext must be used within TechCheckProvider");
  }
  return context;
}
