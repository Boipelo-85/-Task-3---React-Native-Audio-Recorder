import { useRef, useState, type ComponentRef } from "react";
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { formatDate } from "@/utils/formatDate";
import { formatDuration } from "@/utils/formatDuration";

import { AudioProgressBar } from "./AudioProgressBar";
import { borders, cardSurface, displayFont, palette } from "@/constants/theme";

const menuWidth = 154;
const menuHeight = 98;
const menuGap = 4;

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
  const trigger = useRef<ComponentRef<typeof Pressable>>(null);
  const pendingAction = useRef<(() => void) | undefined>(undefined);
  const [anchor, setAnchor] = useState<{ x: number; y: number; width: number; height: number }>();
  const { width, height } = useWindowDimensions();
  const playbackLabel = loading ? "Loading" : playing ? "Pause" : "Play";

  function openMenu() {
    trigger.current?.measureInWindow((x, y, width, height) => {
      setAnchor({ x, y, width, height });
    });
  }

  function selectAction(action: () => void) {
    if (Platform.OS === "ios") pendingAction.current = action;
    setAnchor(undefined);
    if (Platform.OS !== "ios") action();
  }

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
          <View style={[styles.play, playing && styles.playSelected]}>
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
          ref={trigger}
          accessibilityRole="button"
          accessibilityLabel={"Actions for " + note.name}
          accessibilityState={{ expanded: !!anchor }}
          onPress={openMenu}
          style={({ pressed }) => [
            styles.menuButton,
            !!anchor && styles.pressed,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.menuIcon}>⋮</Text>
        </Pressable>
      </View>
      {position !== undefined && (
        <AudioProgressBar position={position} duration={note.duration} />
      )}
      <Modal
        transparent
        visible={!!anchor}
        onRequestClose={() => setAnchor(undefined)}
        onDismiss={() => {
          const action = pendingAction.current;
          pendingAction.current = undefined;
          action?.();
        }}
      >
        {anchor && (
          <View style={styles.overlay}>
            <Pressable
              accessible={false}
              style={StyleSheet.absoluteFill}
              onPress={() => setAnchor(undefined)}
            />
            <View style={[styles.dropdown, {
              left: Math.max(8, Math.min(anchor.x + anchor.width - menuWidth, width - menuWidth - 8)),
              top: anchor.y + anchor.height + menuGap + menuHeight <= height - 8
                ? anchor.y + anchor.height + menuGap
                : Math.max(8, anchor.y - menuHeight - menuGap),
            }]}>
              <Pressable accessibilityRole="button" onPress={() => selectAction(onRename)} style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]}>
                <Text style={styles.menuLabel}>Rename</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => selectAction(onDelete)} style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]}>
                <Text style={[styles.menuLabel, styles.deleteLabel]}>Delete</Text>
              </Pressable>
            </View>
          </View>
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    ...cardSurface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: palette.tint,
    borderTopLeftRadius: borders.radiusCard,
    borderTopRightRadius: borders.radiusCard,
    borderBottomWidth: borders.thin,
    borderColor: palette.border,
  },
  note: {
    flex: 1,
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: borders.radiusTile,
    outlineColor: palette.accent,
    outlineWidth: borders.focus,
  },
  play: {
    width: 42,
    height: 42,
    borderRadius: borders.radiusTile,
    backgroundColor: palette.tile,
    borderWidth: borders.thin,
    borderColor: palette.border,
    alignItems: "center",
    justifyContent: "center",
  },
  playSelected: { borderWidth: borders.focus, borderColor: palette.accent },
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
    fontSize: 22,
    fontFamily: displayFont,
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
    borderRadius: borders.radiusTile,
    outlineColor: palette.accent,
    outlineWidth: borders.focus,
  },
  menuIcon: {
    color: palette.muted,
    fontSize: 23,
  },
  overlay: { flex: 1 },
  dropdown: {
    position: "absolute",
    width: menuWidth,
    padding: 4,
    ...cardSurface,
  },
  menuItem: {
    minHeight: 44, justifyContent: "center", paddingHorizontal: 12,
    borderRadius: borders.radiusTile, outlineColor: palette.accent, outlineWidth: borders.focus,
  },
  menuLabel: { color: palette.text, fontSize: 15, fontWeight: "600" },
  deleteLabel: { color: palette.danger },
  pressed: {
    backgroundColor: palette.background,
  },
});
