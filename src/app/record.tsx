import { router, usePreventRemove } from "expo-router";
import { useEffect } from "react";
import {
    Linking,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

import {
    Action,
    Screen,
    recorderStyles as styles,
} from "@/components/RecorderUI";
import { borders, palette } from "@/constants/theme";
import { useRecorder } from "@/hooks/useRecorder";
import { formatDuration } from "@/utils/formatDuration";

//Recording section screen .
export default function RecordScreen() {
  const {
    phase,
    message,
    needsSettings,
    start,
    togglePause,
    stop,
    discard,
    duration,
  } = useRecorder();
  const isCapturing = phase === "recording" || phase === "paused";
  const disablePrevention = usePreventRemove(
    phase !== "idle" && phase !== "finished",
  );

  //UseEffect section
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return start(() => active);
    });
    return () => {
      active = false;
    };
  }, [start]);

  async function finishRecording() {
    if (await stop()) {
      disablePrevention();
      router.replace("/save-recording");
    }
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={local.content}>
        <Text accessibilityRole="header" style={styles.title}>
          Record
        </Text>
        <View style={local.timerPanel}>
          <View
            style={[local.indicator, phase === "recording" && local.live]}
          />
          <Text
            style={local.timer}
            accessibilityLabel={formatDuration(duration) + " elapsed"}
          >
            {formatDuration(duration)}
          </Text>
          <Text accessibilityLiveRegion="polite" style={styles.muted}>
            {phase === "recording"
              ? "Recording"
              : phase === "paused"
                ? "Paused"
                : phase === "starting"
                  ? "Preparing microphone…"
                  : phase === "stopping"
                    ? "Storing recording…"
                    : phase === "pending"
                      ? "Recording stopped"
                      : "Microphone"}
          </Text>
        </View>
        {message ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {message}
          </Text>
        ) : null}
        {isCapturing && (
          <View style={styles.row}>
            <Action
              label={phase === "paused" ? "Resume" : "Pause"}
              onPress={togglePause}
            />
            <Action
              label="Stop recording"
              primary
              onPress={() => void finishRecording()}
            />
          </View>
        )}
        {phase === "idle" && (
          <View style={styles.row}>
            <Action label="Try again" primary onPress={() => void start()} />
            {needsSettings && Platform.OS !== "web" && (
              <Action
                label="Open settings"
                onPress={() =>
                  void Linking.openSettings().catch(() => undefined)
                }
              />
            )}
            <Action
              label="Back to Home"
              onPress={() => router.dismissTo("/")}
            />
          </View>
        )}
        {phase === "pending" && (
          <View style={styles.row}>
            <Action
              label="Retry storing"
              primary
              onPress={() => void finishRecording()}
            />
            <Action
              label="Discard"
              danger
              onPress={async () => {
                if (await discard()) {
                  disablePrevention();
                  router.dismissTo("/");
                }
              }}
            />
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

// stylin section
const local = StyleSheet.create({
  content: {
    gap: 20,
  },
  timerPanel: {
    ...styles.panel,
    alignItems: "center",
    paddingVertical: 42,
  },
  timer: {
    color: palette.text,
    fontSize: 60,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  indicator: {
    width: 14,
    height: 14,
    borderRadius: borders.radiusPill,
    backgroundColor: palette.border,
  },
  live: {
    backgroundColor: palette.danger,
  },
});
