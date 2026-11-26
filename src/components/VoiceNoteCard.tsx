import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { formatDate } from "@/utils/formatDate";
import { formatDuration } from "@/utils/formatDuration";

import { AudioProgressBar } from "./AudioProgressBar";
import { Action, recorderStyles } from "./RecorderUI";
import { palette } from "@/constants/theme";

export function VoiceNoteCard({
  note,
  playing,
  loading,
  position,
  onPlay,
  onRename,
  onDelete,
}: {
  note: { name: string; duration: number; createdAt: number };
  playing: boolean;
  loading: boolean;
  position?: number;
  onPlay: () => void;
  onRename: () => void;
  onDelete: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const playbackLabel = loading ? "Loading" : playing ? "Pause" : "Play";

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={playbackLabel + " " + note.name}
          accessibilityState={{ disabled: loading }}
          disabled={loading}
          onPress={onPlay}
          style={({ pressed }) => [styles.note, pressed && styles.pressed]}
        >
          <View style={styles.play}>
            <Text style={styles.playIcon}>
              {loading ? "…" : playing ? "Ⅱ" : "▶"}
            </Text>
          </View>
          <View style={styles.noteText}>
            <Text style={styles.name} numberOfLines={1}>
              {note.name}
            </Text>
            <Text style={styles.detail}>
              {formatDate(note.createdAt)} · {formatDuration(note.duration)}
            </Text>
          </View>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={"Actions for " + note.name}
          accessibilityState={{ expanded: menuOpen }}
          onPress={() => setMenuOpen((open) => !open)}
          style={({ pressed }) => [
            styles.menuButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.menuIcon}>⋮</Text>
        </Pressable>
      </View>
      {position !== undefined && (
        <AudioProgressBar position={position} duration={note.duration} />
      )}
      {menuOpen && (
        <View style={recorderStyles.row}>
          <Action
            label="Rename"
            onPress={() => {
              setMenuOpen(false);
              onRename();
            }}
          />
          <Action
            label="Delete"
            danger
            onPress={() => {
              setMenuOpen(false);
              onDelete();
            }}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 16,
    backgroundColor: palette.panel,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  note: {
    flex: 1,
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  play: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: palette.tint,
    alignItems: "center",
    justifyContent: "center",
  },
  playIcon: {
    color: palette.accent,
    fontSize: 16,
    fontWeight: "700",
  },
  noteText: {
    flex: 1,
    gap: 4,
  },
  name: {
    color: palette.text,
    fontSize: 16,
    fontWeight: "700",
  },
  detail: {
    color: palette.muted,
    fontSize: 13,
  },
  menuButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  menuIcon: {
    color: palette.muted,
    fontSize: 23,
  },
  pressed: {
    opacity: 0.6,
  },
});
