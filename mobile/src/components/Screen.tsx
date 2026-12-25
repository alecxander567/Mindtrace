import { useFocusEffect } from "@react-navigation/native";
import type { PropsWithChildren } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Dimensions,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import type { ScrollViewInstance, ViewInstance } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { createThemedStyles, spacing } from "../theme";
import { ScrollIntoViewContext } from "./ScrollIntoViewContext";
import type { ScrollFieldIntoView } from "./ScrollIntoViewContext";

interface ScreenProps extends PropsWithChildren {
  scroll?: boolean;
}

export function Screen({ children, scroll = false }: ScreenProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<ScrollViewInstance>(null);
  const focusedFieldRef = useRef<ViewInstance | null>(null);
  const scrollOffsetRef = useRef(0);
  const keyboardHeightRef = useRef(0);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  // Scrolls the focused field so it sits fully inside the visible area above
  // the keyboard. Uses window coordinates (robust under keyboard resize /
  // padding) rather than layout-relative math.
  const adjustFocusedField = useCallback((): void => {
    const field = focusedFieldRef.current;
    const scrollView = scrollViewRef.current;
    if (!field || !scrollView) {
      return;
    }

    field.measureInWindow((_, fieldY, __, fieldHeight) => {
      scrollView.measureInWindow((__, scrollY, ___, scrollHeight) => {
        const margin = spacing.md;
        const screenHeight = Dimensions.get("screen").height;
        const visibleTop = scrollY + margin;
        const visibleBottom =
          Math.min(scrollY + scrollHeight, screenHeight - keyboardHeightRef.current) - margin;

        let delta = 0;
        if (fieldY < visibleTop) {
          delta = fieldY - visibleTop;
        } else if (fieldY + fieldHeight > visibleBottom) {
          delta = fieldY + fieldHeight - visibleBottom;
        }

        if (delta !== 0) {
          scrollView.scrollTo({
            y: Math.max(0, scrollOffsetRef.current + delta),
            animated: true,
          });
        }
      });
    });
  }, []);

  const scrollFieldIntoView = useCallback<ScrollFieldIntoView>(
    (field) => {
      focusedFieldRef.current = field;
      adjustFocusedField();
    },
    [adjustFocusedField],
  );

  // Screens always open at the top. Also forget any previously focused field
  // so stale measurements never scroll a freshly shown screen.
  useFocusEffect(
    useCallback(() => {
      focusedFieldRef.current = null;
      scrollOffsetRef.current = 0;
      scrollViewRef.current?.scrollTo({ y: 0, animated: false });
    }, []),
  );

  // Track keyboard height for bottom padding only. Scroll adjustment itself
  // happens from the field while the user is typing (see TextField), never
  // automatically on navigation or keyboard show.
  useEffect(() => {
    const handleShow = (event: { endCoordinates: { height: number } }): void => {
      keyboardHeightRef.current = event.endCoordinates.height;
      setKeyboardHeight(event.endCoordinates.height);
    };
    const handleHide = (): void => {
      keyboardHeightRef.current = 0;
      setKeyboardHeight(0);
    };

    const subscriptions = [
      Keyboard.addListener("keyboardWillShow", handleShow),
      Keyboard.addListener("keyboardDidShow", handleShow),
      Keyboard.addListener("keyboardWillHide", handleHide),
      Keyboard.addListener("keyboardDidHide", handleHide),
    ];
    return () => {
      for (const subscription of subscriptions) {
        subscription.remove();
      }
    };
  }, []);

  return (
    <ScrollIntoViewContext.Provider value={scrollFieldIntoView}>
      <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          {scroll ? (
            <ScrollView
              ref={scrollViewRef}
              contentContainerStyle={[
                styles.scrollContent,
                // Room to scroll the last field fully above the keyboard, plus
                // the bottom safe-area inset: edge-to-edge production builds
                // draw behind the system navigation/gesture bar (Expo Go does
                // not), so the last element needs the inset to stay clear of it.
                { paddingBottom: spacing.xxl + keyboardHeight + insets.bottom },
              ]}
              keyboardShouldPersistTaps="handled"
              scrollEventThrottle={16}
              onScroll={(event) => {
                scrollOffsetRef.current = event.nativeEvent.contentOffset.y;
              }}
              showsVerticalScrollIndicator={false}
            >
              {children}
            </ScrollView>
          ) : (
            <View style={styles.content}>{children}</View>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ScrollIntoViewContext.Provider>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.neutral.background,
    },
    flex: {
      flex: 1,
    },
    content: {
      flex: 1,
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.lg,
    },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.lg,
      paddingBottom: spacing.xxl,
    },
  }),
);
