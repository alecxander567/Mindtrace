import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { listSelfReflections } from "../api/self-reflections.api";
import { Button } from "../components/Button";
import { ChipButton } from "../components/ChipButton";
import { EmptyState } from "../components/EmptyState";
import { ErrorNotice } from "../components/ErrorNotice";
import { LoadingState } from "../components/LoadingState";
import { Screen } from "../components/Screen";
import { useAuth } from "../features/auth/useAuth";
import type { SelfReflectionStackParamList } from "../navigation/types";
import { createThemedStyles, radius, spacing, typography, useTheme } from "../theme";
import type { SelfReflection } from "../types/domain";
import { ENERGY_LABELS, MOOD_LABELS } from "../types/domain";
import { formatShortDate } from "../utils/date";

type Props = NativeStackScreenProps<SelfReflectionStackParamList, "SelfReflectionList">;

export function SelfReflectionListScreen({ navigation }: Props) {
  const { withAuth } = useAuth();
  const { colors } = useTheme();
  const styles = useStyles();
  const [reflections, setReflections] = useState<SelfReflection[] | null>(null);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (): Promise<void> => {
    setError(null);
    try {
      const page = await withAuth((token) => listSelfReflections(token));
      setReflections(page.items);
      setNextCursor(page.nextCursor);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load your reflections.",
      );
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

  async function handleLoadMore(): Promise<void> {
    if (!nextCursor || loadingMore) {
      return;
    }
    setLoadingMore(true);
    try {
      const page = await withAuth((token) => listSelfReflections(token, nextCursor));
      setReflections((current) => [...(current ?? []), ...page.items]);
      setNextCursor(page.nextCursor);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load more reflections.",
      );
    } finally {
      setLoadingMore(false);
    }
  }

  if (reflections === null && error === null) {
    return (
      <Screen>
        <LoadingState message="Loading your reflections..." />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Self</Text>
          <Text style={styles.subtitle}>
            How your days felt, in your own words.
          </Text>
        </View>
        <ChipButton
          label="+ New"
          onPress={() => navigation.navigate("SelfReflectionForm", {})}
        />
      </View>

      {error ? (
        <View style={styles.errorBlock}>
          <ErrorNotice message={error} />
          <Button label="Retry" variant="secondary" onPress={() => void load()} />
        </View>
      ) : null}

      {reflections && reflections.length === 0 ? (
        <EmptyState
          title="No reflections yet"
          message="Write about how your day felt and what happened. Mindtrace can then help you look at it more closely."
          icon={<Ionicons name="happy-outline" size={26} color={colors.brand[700]} />}
          action={
            <Button
              label="Write a reflection"
              onPress={() => navigation.navigate("SelfReflectionForm", {})}
            />
          }
        />
      ) : null}

      {reflections && reflections.length > 0 ? (
        <FlatList
          data={reflections}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          onEndReached={() => void handleLoadMore()}
          onEndReachedThreshold={0.4}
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
              accessibilityLabel="Open reflection"
              onPress={() =>
                navigation.navigate("SelfReflectionDetail", { reflectionId: item.id })
              }
              style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            >
              <Text style={styles.cardTitle}>
                {formatShortDate(item.occurredAt)}
                {item.mood ? ` · ${MOOD_LABELS[item.mood]}` : ""}
                {item.energy ? ` · ${ENERGY_LABELS[item.energy]}` : ""}
              </Text>
              <Text style={styles.cardMeta}>{item.status}</Text>
              <Text numberOfLines={2} style={styles.cardBody}>
                {item.whatHappened}
              </Text>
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
      backgroundColor: colors.neutral.surface,
      borderWidth: 1,
      borderColor: colors.neutral.border,
      borderRadius: radius.lg,
      padding: spacing.lg,
    },
    cardPressed: {
      opacity: 0.85,
    },
    cardTitle: {
      ...typography.label,
      color: colors.neutral.textPrimary,
    },
    cardMeta: {
      ...typography.caption,
      color: colors.neutral.textSecondary,
      textTransform: "capitalize",
      marginTop: spacing.xs,
    },
    cardBody: {
      ...typography.body,
      color: colors.neutral.textPrimary,
      marginTop: spacing.sm,
    },
  }),
);
