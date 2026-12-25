import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PeopleStack } from "./PeopleStack";
import { SelfReflectionStack } from "./SelfReflectionStack";
import { ArchivedPeopleScreen } from "../screens/ArchivedPeopleScreen";
import { SettingsScreen } from "../screens/SettingsScreen";
import { spacing, typography, useTheme } from "../theme";
import type { MainTabParamList } from "./types";

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabs() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  // Keep the bar clear of the device's gesture/navigation area. Standalone
  // (edge-to-edge) builds may report only the small gesture inset - or none -
  // where Expo Go reports the full navigation bar height, so guarantee a
  // minimum clearance on top of the reported inset.
  const bottomPadding = Math.max(insets.bottom, spacing.lg) + spacing.sm;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: isDark ? colors.accentText : colors.brand[600],
        tabBarInactiveTintColor: colors.neutral.textSecondary,
        tabBarLabelStyle: typography.captionStrong,
        tabBarStyle: {
          backgroundColor: isDark
            ? colors.neutral.surfaceMuted
            : colors.neutral.surface,
          borderTopColor: colors.neutral.border,
          height: 56 + bottomPadding,
          paddingTop: spacing.xs,
          paddingBottom: bottomPadding,
        },
      }}
    >
      <Tab.Screen
        name="People"
        component={PeopleStack}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="people-outline" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Self"
        component={SelfReflectionStack}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="happy-outline" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Archived"
        component={ArchivedPeopleScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="archive-outline" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings-outline" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
