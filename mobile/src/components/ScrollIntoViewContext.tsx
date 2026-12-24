import { createContext, useContext } from "react";
import type { ViewInstance } from "react-native";

/**
 * Lets input fields ask their enclosing scroll screen to scroll them into
 * view (above the keyboard). Provided by `Screen` when it renders a
 * ScrollView; a no-op everywhere else.
 */
export type ScrollFieldIntoView = (field: ViewInstance | null) => void;

export const ScrollIntoViewContext = createContext<ScrollFieldIntoView>(() => {});

export function useScrollIntoView(): ScrollFieldIntoView {
  return useContext(ScrollIntoViewContext);
}
