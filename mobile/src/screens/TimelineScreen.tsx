import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { listTimeline } from "../api/timeline.api";
import { BackLink } from "../components/BackLink";
import { Button } from "../components/Button";
import { ErrorNotice } from "../components/ErrorNotice";
import { FilterChips } from "../components/FilterChips";
import { LoadingState } from "../components/LoadingState";
import { Screen } from "../components/Screen";
import { useAuth } from "../features/auth/useAuth";
import type { PeopleStackParamList } from "../navigation/types";
import { createThemedStyles, radius, spacing, typography, useTheme } from "../theme";
import type {
  BehaviorCategory,
  InteractionChannel,
  InteractionStatus,
  TimelineEntry,
} from "../types/domain";
import { CATEGORY_LABELS, CHANNEL_LABELS, POLARITY_LABELS } from "../types/domain";
import { formatShortDate } from "../utils/date";

type Props = NativeStackScreenProps<PeopleStackParamList, "Timeline">;

type ChannelFilter = InteractionChannel | "all";
type StatusFilter = InteractionStatus | "all";
type CategoryFilter = BehaviorCategory | "all";

const CHANNEL_FILTERS: { value: ChannelFilter; label: string }[] = [
  { value: "all", label: "All" },
  ...Object.entries(CHANNEL_LABELS).map(([value, label]) => ({
    value: value as InteractionChannel,
    label,
  })),
];

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "draft", label: "Draft" },
  { value: "pending", label: "Pending" },
  { value: "analyzed", label: "Analyzed" },
];

const CATEGORY_FILTERS: { value: CategoryFilter; label: string }[] = [
  { value: "all", label: "All" },
  ...Object.entries(CATEGORY_LABELS).map(([value, label]) => ({
    value: value as BehaviorCategory,
    label,
  })),
];

export function TimelineScreen({ route, navigation }: Props) {
  const { personId, displayName } = route.params;
  const { withAuth } = useAuth();
  const { colors } = useTheme();
  const styles = useStyles();

  const [entries, setEntries] = useState<TimelineEntry[] | null>(null);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [channel, setChannel] = useState<ChannelFilter>("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [category, setCategory] = useState<CategoryFilter>("all");

  const load = useCallback(
    async (cursor?: string): Promise<void> => {
      setError(null);
      if (cursor) {
        setLoadingMore(true);
      } else {
        setEntries(null);
      }

      try {
        const page = await withAuth((token) =>
          listTimeline(token, personId, {
            ...(channel === "all" ? {} : { channel }),
            ...(status === "all" ? {} : { status }),
            ...(category === "all" ? {} : { category }),
            ...(cursor ? { cursor } : {}),
          }),
        );

        setEntries((current) =>
          cursor && current ? [...current, ...page.items] : page.items,
        );
        setNextCursor(page.nextCursor);
        setHasMore(page.hasMore);
      } catch (loadError) {
        setError(
          loadError instanceof Error ? loadError.message : "Could not load the timeline.",
        );
        if (!cursor) {
          setEntries([]);
        }
      } finally {
        setLoadingMore(false);
      }
    },
    [category, channel, personId, status, withAuth],
  );

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  if (entries === null && !error) {
    return (
      <Screen>
        <LoadingState message="Loading timeline..." />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <BackLink onPress={() => navigation.goBack()} />
      <Text style={styles.title}>Timeline</Text>
      <Text style={styles.subtitle}>
        {displayName ? `${displayName}'s recorded interactions, oldest first.` : "Recorded interactions, oldest first."}
      </Text>

      <FilterChips
        label="Channel"
        options={CHANNEL_FILTERS}
        selected={channel}
        onSelect={setChannel}
      />
      <FilterChips
        label="Status"
        options={STATUS_FILTERS}
        selected={status}
        onSelect={setStatus}
      />
      <FilterChips
        label="Behavior category"
        options={CATEGORY_FILTERS}
        selected={category}
        onSelect={setCategory}
      />

      {error ? <ErrorNotice message={error} /> : null}

      {entries && entries.length === 0 ? (
        <Text style={styles.muted}>No interactions match these filters.</Text>
      ) : null}

      {entries?.map((entry) => (
        <Pressable
          key={entry.id}
          accessibilityRole="button"
          accessibilityLabel={`Open interaction from ${formatShortDate(entry.occurredAt)}`}
          onPress={() =>
            navigation.navigate("InteractionDetail", { interactionId: entry.id })
          }
          style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
        >
          <View style={styles.cardHeader}>
            <Text style={styles.date}>{formatShortDate(entry.occurredAt)}</Text>
            <Text style={styles.channel}>
              {CHANNEL_LABELS[entry.interactionChannel]}
            </Text>
          </View>
          <Text style={styles.meta}>
            {entry.status}
            {entry.reports[0] ? ` · report v${entry.reports[0].reportVersion}` : ""}
          </Text>
          <Text numberOfLines={3} style={styles.body}>
            {entry.initialObservation}
          </Text>

          {entry.observations.map((observation) => (
            <View key={observation.id} style={styles.observation}>
              <View
                style={[
                  styles.dot,
                  { backgroundColor: colors.polarity[observation.polarity] },
                ]}
              />
              <Text style={styles.observationText}>
                {CATEGORY_LABELS[observation.category]} · {observation.description}
                {"  "}
                <Text style={styles.polarity}>
                  {POLARITY_LABELS[observation.polarity]}
                </Text>
              </Text>
            </View>
          ))}
        </Pressable>
      ))}

      {hasMore ? (
        <Button
          label={loadingMore ? "Loading..." : "Load more"}
          variant="secondary"
          disabled={loadingMore}
          onPress={() => void load(nextCursor ?? undefined)}
        />
      ) : null}
    </Screen>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
  title: {
    ...typography.title,
    color: colors.neutral.textPrimary,
  },
  subtitle: {
    ...typography.body,
    color: colors.neutral.textSecondary,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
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
  cardPressed: {
    opacity: 0.85,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  date: {
    ...typography.label,
    color: colors.neutral.textPrimary,
  },
  channel: {
    ...typography.caption,
    color: colors.neutral.textSecondary,
  },
  meta: {
    ...typography.caption,
    color: colors.neutral.textSecondary,
    textTransform: "capitalize",
    marginTop: spacing.xs,
  },
  body: {
    ...typography.body,
    color: colors.neutral.textPrimary,
    marginTop: spacing.sm,
  },
  observation: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
    marginTop: 5,
  },
  observationText: {
    ...typography.body,
    color: colors.neutral.textSecondary,
    flex: 1,
  },
  polarity: {
    ...typography.caption,
    color: colors.neutral.textMuted,
  },
  }),
);
