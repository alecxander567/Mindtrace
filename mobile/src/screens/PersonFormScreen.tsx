import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";
import { StyleSheet, Text } from "react-native";
import { createPerson, getPerson, updatePerson } from "../api/people.api";
import { BackLink } from "../components/BackLink";
import { Button } from "../components/Button";
import { ErrorNotice } from "../components/ErrorNotice";
import { LoadingState } from "../components/LoadingState";
import { Screen } from "../components/Screen";
import { TextField } from "../components/TextField";
import { useAuth } from "../features/auth/useAuth";
import { useAlert } from "../features/alerts/useAlert";
import type { PeopleStackParamList } from "../navigation/types";
import { createThemedStyles, spacing, typography } from "../theme";

type Props = NativeStackScreenProps<PeopleStackParamList, "PersonForm">;

export function PersonFormScreen({ route, navigation }: Props) {
  const personId = route.params.personId;
  const { withAuth } = useAuth();
  const { runWithFeedback } = useAlert();
  const styles = useStyles();

  const [displayName, setDisplayName] = useState("");
  const [relationshipType, setRelationshipType] = useState("");
  const [privateNotes, setPrivateNotes] = useState("");
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(personId));

  useEffect(() => {
    if (!personId) {
      return;
    }

    let cancelled = false;

    void (async () => {
      try {
        const person = await withAuth((token) => getPerson(token, personId));
        if (!cancelled) {
          setDisplayName(person.displayName);
          setRelationshipType(person.relationshipType ?? "");
          setPrivateNotes(person.privateNotes ?? "");
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error ? loadError.message : "Could not load this profile.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [personId, withAuth]);

  async function handleSubmit(): Promise<void> {
    const name = displayName.trim();
    if (!name) {
      setFieldError("Display name is required.");
      return;
    }

    setFieldError(undefined);

    const input = {
      displayName: name,
      relationshipType: relationshipType.trim() || undefined,
      privateNotes: privateNotes.trim() || undefined,
    };

    const result = await runWithFeedback(
      () =>
        withAuth((token) =>
          personId ? updatePerson(token, personId, input) : createPerson(token, input),
        ),
      {
        loading: personId ? "Saving changes..." : "Creating person...",
        success: {
          title: personId ? "Person updated" : "Person created",
          message: "Your changes were saved.",
        },
        errorTitle: "Could not save the profile",
      },
    );

    if (result.ok) {
      navigation.goBack();
    }
  }

  if (loading) {
    return (
      <Screen>
        <LoadingState message="Loading profile..." />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <BackLink onPress={() => navigation.goBack()} />
      <Text style={styles.title}>{personId ? "Edit person" : "New person"}</Text>
      <Text style={styles.subtitle}>
        Use an alias. Avoid real names or unnecessary identifying details.
      </Text>

      {error ? <ErrorNotice message={error} /> : null}

      <TextField
        label="Display name"
        value={displayName}
        onChangeText={setDisplayName}
        error={fieldError}
        placeholder="Alex"
        maxLength={120}
      />
      <TextField
        label="Relationship (optional)"
        value={relationshipType}
        onChangeText={setRelationshipType}
        placeholder="friend, colleague, family..."
        maxLength={40}
      />
      <TextField
        label="Private notes (optional)"
        value={privateNotes}
        onChangeText={setPrivateNotes}
        placeholder="Only you can see this."
        multiline
        numberOfLines={4}
        style={styles.multiline}
        maxLength={10_000}
      />

      <Button
        label={personId ? "Save changes" : "Create person"}
        onPress={() => void handleSubmit()}
      />
    </Screen>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    title: {
      ...typography.title,
      color: colors.neutral.textPrimary,
      marginBottom: spacing.xs,
    },
    subtitle: {
      ...typography.body,
      color: colors.neutral.textSecondary,
      marginBottom: spacing.xl,
    },
    multiline: {
      minHeight: 104,
      textAlignVertical: "top",
    },
  }),
);
