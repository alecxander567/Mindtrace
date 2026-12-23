import { useContext } from "react";
import { AlertContext } from "./AlertContext";
import type { AlertContextValue } from "./AlertContext";

export function useAlert(): AlertContextValue {
  const value = useContext(AlertContext);
  if (!value) {
    throw new Error("useAlert must be used within an AlertProvider.");
  }
  return value;
}
