import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { InteractionDetailScreen } from "../screens/InteractionDetailScreen";
import { InteractionFormScreen } from "../screens/InteractionFormScreen";
import { PatternsScreen } from "../screens/PatternsScreen";
import { PeopleListScreen } from "../screens/PeopleListScreen";
import { PersonDetailScreen } from "../screens/PersonDetailScreen";
import { PersonFormScreen } from "../screens/PersonFormScreen";
import { QuestionsScreen } from "../screens/QuestionsScreen";
import { ReportScreen } from "../screens/ReportScreen";
import { TimelineScreen } from "../screens/TimelineScreen";
import { useTheme } from "../theme";
import type { PeopleStackParamList } from "./types";

const Stack = createNativeStackNavigator<PeopleStackParamList>();

export function PeopleStack() {
  const { colors } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.neutral.background },
      }}
    >
      <Stack.Screen name="PeopleList" component={PeopleListScreen} />
      <Stack.Screen name="PersonDetail" component={PersonDetailScreen} />
      <Stack.Screen name="PersonForm" component={PersonFormScreen} />
      <Stack.Screen name="InteractionForm" component={InteractionFormScreen} />
      <Stack.Screen name="InteractionDetail" component={InteractionDetailScreen} />
      <Stack.Screen name="Questions" component={QuestionsScreen} />
      <Stack.Screen name="Report" component={ReportScreen} />
      <Stack.Screen name="Timeline" component={TimelineScreen} />
      <Stack.Screen name="Patterns" component={PatternsScreen} />
    </Stack.Navigator>
  );
}
