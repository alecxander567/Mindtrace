import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { listInteractions } from "../api/interactions.api";
import { listPatterns } from "../api/patterns.api";
import { archivePerson, deletePerson, getPerson } from "../api/people.api";
import { BackLink } from "../components/BackLink";
import { BehaviorSnapshot } from "../components/BehaviorSnapshot";
import { Button } from "../components/Button";
import { ChipButton } from "../components/ChipButton";
import { ConfirmModal } from "../components/ConfirmModal";
import { ErrorNotice } from "../components/ErrorNotice";
import { LoadingState } from "../components/LoadingState";
import { Screen } from "../components/Screen";
import { useAuth } from "../features/auth/useAuth";
import { useAlert } from "../features/alerts/useAlert";
import type { PeopleStackParamList } from "../navigation/types";
import { createThemedStyles, radius, spacing, typography } from "../theme";
import type { Interaction, PersonProfile, BehaviorPattern } from "../types/domain";
import { CHANNEL_LABELS } from "../types/domain";
import { formatShortDate } from "../utils/date";

type Props = NativeStackScreenProps<PeopleStackParamList, "PersonDetail">;

type PendingAction = "archive" | "delete";

export function PersonDetailScreen({ route, navigation }: Props) {
  const { personId } = route.params;
  const { withAuth } = useAuth();
  const { runWithFeedback } = useAlert();
  const styles = useStyles();

  const [person, setPerson] = useState<PersonProfile | null>(null);
  const [interactions, setInteractions] = useState<Interaction[]>([]);
  const [patterns, setPatterns] = useState<BehaviorPattern[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);

  const load = useCallback(async (): Promise<void> => {
    setError(null);
    try {
      const [nextPerson, page, nextPatterns] = await Promise.all([
        withAuth((token) => getPerson(token, personId)),
        withAuth((token) => listInteractions(token, personId)),
        withAuth((token) => listPatterns(token, personId)),
      ]);
      setPerson(nextPerson);
      setInteractions(page.items);
      setPatterns(nextPatterns);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load this profile.");
    }
  }, [personId, withAuth]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  function confirmPending(): void {
    const action = pendingAction;
    if (!action) {
      return;
    }

    void (async () => {
      if (action === "archive") {
        const result = await runWithFeedback(
          () => withAuth((token) => archivePerson(token, personId)),
          {
            loading: "Archiving person...",
            success: {
              title: "Person archived",
              message: "The profile is now marked archived.",
            },
            errorTitle: "Could not archive the person",
          },
        );
        if (result.ok) {
          setPendingAction(null);
          await load();
        }
        return;
      }

      const result = await runWithFeedback(
        () => withAuth((token) => deletePerson(token, personId)),
        {
          loading: "Deleting person...",
          success: {
            title: "Person deleted",
            message: "The profile and all its records were deleted.",
          },
          errorTitle: "Could not delete the person",
        },
      );
      if (result.ok) {
        setPendingAction(null);
        navigation.goBack();
      }
    })();
  }

  if (!person && !error) {
    return (
      <Screen>
        <LoadingState message="Loading profile..." />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <BackLink onPress={() => navigation.goBack()} />

      {error ? <ErrorNotice message={error} /> : null}

      {person ? (
        <>
          <View style={styles.headerRow}>
            <View style={styles.headerText}>
              <Text style={styles.title}>{person.displayName}</Text>
              <Text style={styles.subtitle}>
                {[person.relationshipType, person.monitoringStatus].filter(Boolean).join(" · ")}
              </Text>
            </View>
            <ChipButton
              label="Edit"
              onPress={() => navigation.navigate("PersonForm", { personId })}
            />
          </View>

          {person.privateNotes ? (
            <View style={styles.notes}>
              <Text style={styles.notesLabel}>Private notes</Text>
              <Text style={styles.notesText}>{person.privateNotes}</Text>
            </View>
          ) : null}

          <Text style={styles.sectionTitle}>Behavior monitoring</Text>
          {patterns.length > 0 ? (
            <BehaviorSnapshot patterns={patterns} />
          ) : (
            <Text style={styles.muted}>
              No behavior observations recorded yet. Analyze an interaction or add
              observations to see the summary here.
            </Text>
          )}

          <View style={styles.topActions}>
            <Button
              label="New interaction"
              onPress={() => navigation.navigate("InteractionForm", { personId })}
            />
            <Button
              label="View behavior patterns"
              variant="secondary"
              onPress={() => navigation.navigate("Patterns", { personId })}
            />
            <Button
              label="View timeline"
              variant="secondary"
              onPress={() =>
                navigation.navigate("Timeline", {
                  personId,
                  displayName: person.displayName,
                })
              }
            />
          </View>

          <Text style={styles.sectionTitle}>Interactions</Text>
          {interactions.length === 0 ? (
            <Text style={styles.muted}>No interactions recorded yet.</Text>
          ) : (
            interactions.map((interaction) => (
              <Pressable
                key={interaction.id}
                accessibilityRole="button"
                onPress={() =>
                  navigation.navigate("InteractionDetail", {
                    interactionId: interaction.id,
                  })
                }
                style={styles.card}
              >
                <Text style={styles.cardTitle}>
                  {formatShortDate(interaction.occurredAt)} ·{" "}
                  {CHANNEL_LABELS[interaction.interactionChannel]}
                </Text>
                <Text style={styles.cardMeta}>{interaction.status}</Text>
                <Text numberOfLines={2} style={styles.cardBody}>
                  {interaction.initialObservation}
                </Text>
              </Pressable>
            ))
          )}

          <View style={styles.dangerZone}>
            <Button
              label="Archive person"
              variant="secondary"
              disabled={person.monitoringStatus === "archived"}
              onPress={() => setPendingAction("archive")}
            />
            <Button
              label="Delete person"
              variant="ghost"
              onPress={() => setPendingAction("delete")}
            />
          </View>
        </>
      ) : null}

      <ConfirmModal
        visible={pendingAction !== null}
        title={pendingAction === "delete" ? "Delete person?" : "Archive person?"}
        message={
          pendingAction === "delete"
            ? "This permanently deletes this profile and all of its interactions, questions, and reports."
            : "Their history stays visible, but the profile is marked archived."
        }
        confirmLabel={pendingAction === "delete" ? "Delete" : "Archive"}
        destructive={pendingAction === "delete"}
        onCancel={() => setPendingAction(null)}
        onConfirm={confirmPending}
      />
    </Screen>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
  headerRow: {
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
    textTransform: "capitalize",
  },
  notes: {
    backgroundColor: colors.neutral.surfaceMuted,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  notesLabel: {
    ...typography.caption,
    color: colors.neutral.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: spacing.xs,
  },
  notesText: {
    ...typography.body,
    color: colors.neutral.textPrimary,
  },
  sectionTitle: {
    ...typography.heading,
    color: colors.neutral.textPrimary,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  topActions: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  muted: {
    ...typography.body,
    color: colors.neutral.textSecondary,
    marginBottom: spacing.lg,
  },
  card: {
    backgroundColor: colors.neutral.surface,
    borderWidth: 1,
    borderColor: colors.neutral.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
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
  dangerZone: {
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  }),
);
