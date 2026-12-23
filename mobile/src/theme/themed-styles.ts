import { useTheme } from "./ThemeContext";
import type { ThemeColors } from "./colors";

/**
 * Turns a palette-based StyleSheet factory into a hook. The result is cached
 * per palette, so each file creates at most one stylesheet per theme.
 *
 * ```ts
 * const useStyles = createThemedStyles((colors) => StyleSheet.create({ ... }));
 * // inside a component:
 * const styles = useStyles();
 * ```
 */
export function createThemedStyles<T>(factory: (colors: ThemeColors) => T): () => T {
  const cache = new Map<ThemeColors, T>();

  return function useThemedStyles(): T {
    const { colors } = useTheme();
    const cached = cache.get(colors);
    if (cached) {
      return cached;
    }
    const created = factory(colors);
    cache.set(colors, created);
    return created;
  };
}
