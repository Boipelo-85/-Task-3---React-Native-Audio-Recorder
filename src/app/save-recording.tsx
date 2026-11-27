import { router, usePreventRemove } from "expo-router";
import { useRef, useState } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
} from "react-native";

import {
    Action,
    RecorderInput,
    Screen,
    recorderStyles as styles,
} from "@/components/RecorderUI";
import { palette } from "@/constants/theme";
import { useVoiceNotes } from "@/hooks/useVoiceNotes";
import { storageService } from "@/services/storageService";
import { formatDuration } from "@/utils/formatDuration";

export default function SaveRecordingScreen() {
  const { library, loadError, retry } = useVoiceNotes();
  const draft = library?.draft;
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const lock = useRef(false);
  const disablePrevention = usePreventRemove(busy);

  async function finish(discard: boolean) {
    if (!draft || lock.current || (!discard && !name.trim())) return;
    lock.current = true;
    setBusy(true);
    setMessage("");
    try {
      if (discard) {
        await storageService.discard(draft.id);
      } else {
        await storageService.save(draft.id, name.trim());
      }
      disablePrevention();
      router.dismissTo("/");
    } catch {
      setMessage(
        discard
          ? "Could not discard the recording. Try again."
          : "Could not save the voice note. Try again.",
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ gap: 16 }}
        >
          <Text accessibilityRole="header" style={styles.title}>
            Save recording
          </Text>
          {loadError ? (
            <>
              <Text accessibilityRole="alert" style={styles.error}>
                Could not load the recording.
              </Text>
              <Action label="Retry" onPress={retry} />
            </>
          ) : draft ? (
            <>
              <Text style={styles.muted}>
                {formatDuration(draft.duration)} recorded
              </Text>
              <Text style={styles.label}>Voice note name</Text>
              <RecorderInput
                accessibilityLabel="Voice note name"
                placeholder="e.g. Meeting notes"
                placeholderTextColor={palette.muted}
                value={name}
                onChangeText={setName}
                maxLength={100}
                editable={!busy && !confirmDiscard}
                returnKeyType="done"
                onSubmitEditing={() => {
                  if (!confirmDiscard) void finish(false);
                }}
              />
              {message ? (
                <Text accessibilityRole="alert" style={styles.error}>
                  {message}
                </Text>
              ) : null}
              {confirmDiscard ? (
                <>
                  <Text style={styles.label}>Discard this recording?</Text>
                  <Action
                    label="Keep draft"
                    disabled={busy}
                    onPress={() => setConfirmDiscard(false)}
                  />
                  <Action
                    label="Discard recording"
                    danger
                    disabled={busy}
                    onPress={() => void finish(true)}
                  />
                </>
              ) : (
                <>
                  <Action
                    label="Save voice note"
                    primary
                    disabled={busy || !name.trim()}
                    onPress={() => void finish(false)}
                  />
                  <Action
                    label="Discard…"
                    danger
                    disabled={busy}
                    onPress={() => setConfirmDiscard(true)}
                  />
                </>
              )}
            </>
          ) : (
            <Text style={styles.muted}>
              {library
                ? "There is no recording to save."
                : "Loading recording…"}
            </Text>
          )}
          <Action
            label="Back to Home"
            disabled={busy}
            onPress={() => router.dismissTo("/")}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
