import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { listPeople } from "../api/people.api";
import { Button } from "../components/Button";
import { ChipButton } from "../components/ChipButton";
import { EmptyState } from "../components/EmptyState";
import { ErrorNotice } from "../components/ErrorNotice";
import { LoadingState } from "../components/LoadingState";
import { Screen } from "../components/Screen";
import { useAuth } from "../features/auth/useAuth";
import type { PeopleStackParamList } from "../navigation/types";
import { createThemedStyles, radius, spacing, typography, useTheme } from "../theme";
import type { PersonProfile } from "../types/domain";

type Props = NativeStackScreenProps<PeopleStackParamList, "PeopleList">;

export function PeopleListScreen({ navigation }: Props) {
  const { withAuth } = useAuth();
  const { colors } = useTheme();
  const styles = useStyles();
  const [people, setPeople] = useState<PersonProfile[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (): Promise<void> => {
    setError(null);
    try {
      setPeople(await withAuth((token) => listPeople(token)));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load people.");
    }
  }, [withAuth]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function handleRefresh(): Promise<void> {
    setRefreshing(true);
    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  }

  if (people === null && error === null) {
    return (
      <Screen>
        <LoadingState message="Loading people..." />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>People</Text>
          <Text style={styles.subtitle}>Private profiles for your interactions.</Text>
        </View>
        <ChipButton label="+ New" onPress={() => navigation.navigate("PersonForm", {})} />
      </View>

      {error ? (
        <View style={styles.errorBlock}>
          <ErrorNotice message={error} />
          <Button label="Retry" variant="secondary" onPress={() => void load()} />
        </View>
      ) : null}

      {people && people.length === 0 ? (
        <EmptyState
          title="No people yet"
          message="Create a private profile using an alias to start recording interactions."
          icon={<Ionicons name="person-outline" size={26} color={colors.brand[700]} />}
          action={
            <Button label="Create person" onPress={() => navigation.navigate("PersonForm", {})} />
          }
        />
      ) : null}

      {people && people.length > 0 ? (
        <FlatList
          data={people}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void handleRefresh()}
              tintColor={colors.brand[600]}
            />
          }
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Open ${item.displayName}`}
              onPress={() => navigation.navigate("PersonDetail", { personId: item.id })}
              style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            >
              <View style={styles.avatar}>
                <Ionicons name="person-outline" size={20} color={colors.brand[700]} />
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{item.displayName}</Text>
                <Text style={styles.cardMeta}>
                  {[item.relationshipType, item.monitoringStatus]
                    .filter(Boolean)
                    .join(" · ")}
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={colors.neutral.textMuted}
              />
            </Pressable>
          )}
        />
      ) : null}
    </Screen>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  headerText: {
    flex: 1,
  },
  title: {
    ...typography.title,
    color: colors.neutral.textPrimary,
  },
  subtitle: {
    ...typography.body,
    color: colors.neutral.textSecondary,
    marginTop: spacing.xs,
  },
  errorBlock: {
    marginBottom: spacing.lg,
  },
  list: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.neutral.surface,
    borderWidth: 1,
    borderColor: colors.neutral.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  cardPressed: {
    opacity: 0.85,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.brand[100],
    alignItems: "center",
    justifyContent: "center",
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    ...typography.heading,
    color: colors.neutral.textPrimary,
  },
  cardMeta: {
    ...typography.caption,
    color: colors.neutral.textSecondary,
    marginTop: spacing.xs,
    textTransform: "capitalize",
  },
  }),
);
