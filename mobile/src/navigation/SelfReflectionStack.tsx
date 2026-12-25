import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SelfReflectionDetailScreen } from "../screens/SelfReflectionDetailScreen";
import { SelfReflectionFormScreen } from "../screens/SelfReflectionFormScreen";
import { SelfReflectionListScreen } from "../screens/SelfReflectionListScreen";
import { SelfReflectionQuestionsScreen } from "../screens/SelfReflectionQuestionsScreen";
import { SelfReflectionReportScreen } from "../screens/SelfReflectionReportScreen";
import { useTheme } from "../theme";
import type { SelfReflectionStackParamList } from "./types";

const Stack = createNativeStackNavigator<SelfReflectionStackParamList>();

export function SelfReflectionStack() {
  const { colors } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.neutral.background },
      }}
    >
      <Stack.Screen name="SelfReflectionList" component={SelfReflectionListScreen} />
      <Stack.Screen name="SelfReflectionForm" component={SelfReflectionFormScreen} />
      <Stack.Screen
        name="SelfReflectionDetail"
        component={SelfReflectionDetailScreen}
      />
      <Stack.Screen
        name="SelfReflectionQuestions"
        component={SelfReflectionQuestionsScreen}
      />
      <Stack.Screen
        name="SelfReflectionReport"
        component={SelfReflectionReportScreen}
      />
    </Stack.Navigator>
  );
}
