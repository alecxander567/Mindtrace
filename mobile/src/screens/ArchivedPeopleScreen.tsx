import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { deletePerson, listPeople, restorePerson } from "../api/people.api";
import { Button } from "../components/Button";
import { ConfirmModal } from "../components/ConfirmModal";
import { EmptyState } from "../components/EmptyState";
import { ErrorNotice } from "../components/ErrorNotice";
import { LoadingState } from "../components/LoadingState";
import { Screen } from "../components/Screen";
import { useAlert } from "../features/alerts/useAlert";
import { useAuth } from "../features/auth/useAuth";
import { createThemedStyles, radius, spacing, typography, useTheme } from "../theme";
import type { PersonProfile } from "../types/domain";
import { formatShortDate } from "../utils/date";

/**
 * Archived profiles keep all their records. From here a profile can be
 * restored to the People tab or deleted permanently (which cascades to its
 * interactions, observations, and reports).
 */
export function ArchivedPeopleScreen() {
  const { withAuth } = useAuth();
  const { runWithFeedback } = useAlert();
  const { colors } = useTheme();
  const styles = useStyles();

  const [people, setPeople] = useState<PersonProfile[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<PersonProfile | null>(null);

  const load = useCallback(async (): Promise<void> => {
    setError(null);
    try {
      setPeople(await withAuth((token) => listPeople(token, "archived")));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load archived people.");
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

  async function handleRestore(person: PersonProfile): Promise<void> {
    const result = await runWithFeedback(
      () => withAuth((token) => restorePerson(token, person.id)),
      {
        loading: "Restoring person...",
        success: {
          title: "Person restored",
          message: `${person.displayName} is back in your People list with all their records.`,
        },
        errorTitle: "Could not restore the person",
      },
    );
    if (result.ok) {
      await load();
    }
  }

  async function confirmDelete(): Promise<void> {
    const person = pendingDelete;
    if (!person) {
      return;
    }

    const result = await runWithFeedback(
      () => withAuth((token) => deletePerson(token, person.id)),
      {
        loading: "Deleting permanently...",
        success: {
          title: "Person deleted",
          message: "The profile and all its records were permanently deleted.",
        },
        errorTitle: "Could not delete the person",
      },
    );
    if (result.ok) {
      setPendingDelete(null);
      await load();
    }
  }

  if (people === null && error === null) {
    return (
      <Screen>
        <LoadingState message="Loading archived people..." />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Archived</Text>
        <Text style={styles.subtitle}>
          Archived profiles keep all their records until you restore or delete them.
        </Text>
      </View>

      {error ? (
        <View style={styles.errorBlock}>
          <ErrorNotice message={error} />
          <Button label="Retry" variant="secondary" onPress={() => void load()} />
        </View>
      ) : null}

      {people && people.length === 0 ? (
        <EmptyState
          title="No archived people"
          message="Profiles you archive will appear here, where you can restore them or delete them permanently."
          icon={<Ionicons name="archive-outline" size={26} color={colors.brand[700]} />}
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
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.avatar}>
                  <Ionicons name="archive-outline" size={20} color={colors.brand[700]} />
                </View>
                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle}>{item.displayName}</Text>
                  <Text style={styles.cardMeta}>
                    {[item.relationshipType, `Archived ${formatShortDate(item.updatedAt)}`]
                      .filter(Boolean)
                      .join(" · ")}
                  </Text>
                </View>
              </View>
              <View style={styles.actions}>
                <View style={styles.action}>
                  <Button
                    label="Restore"
                    variant="secondary"
                    accessibilityLabel={`Restore ${item.displayName}`}
                    onPress={() => void handleRestore(item)}
                  />
                </View>
                <View style={styles.action}>
                  <Button
                    label="Delete"
                    variant="destructive"
                    accessibilityLabel={`Delete ${item.displayName} permanently`}
                    onPress={() => setPendingDelete(item)}
                  />
                </View>
              </View>
            </View>
          )}
        />
      ) : null}

      <ConfirmModal
        visible={pendingDelete !== null}
        title="Delete permanently?"
        message={
          pendingDelete
            ? `This permanently deletes ${pendingDelete.displayName} and all of their interactions, questions, observations, and reports. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete permanently"
        destructive
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => void confirmDelete()}
      />
    </Screen>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    header: {
      marginBottom: spacing.lg,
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
    cardHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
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
    },
    actions: {
      flexDirection: "row",
      gap: spacing.md,
      marginTop: spacing.md,
    },
    action: {
      flex: 1,
    },
  }),
);
