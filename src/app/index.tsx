import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import { DeleteDialog } from "@/components/DeleteDialog";
import {
    Action,
    Screen,
    recorderStyles as styles,
} from "@/components/RecorderUI";
import { RenameModal } from "@/components/RenameModal";
import { SearchBar } from "@/components/SearchBar";
import { VoiceNoteCard } from "@/components/VoiceNoteCard";
import { borders, cardSurface, palette } from "@/constants/theme";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { useVoiceNotes } from "@/hooks/useVoiceNotes";
import { storageService } from "@/services/storageService";
import type { VoiceNote } from "@/types/voiceNote";

type Edit = { kind: "rename" | "delete"; note: VoiceNote };

//The Sort section code
const sortOptions = [
  {
    label: "Newest first",
    compare: (a: VoiceNote, b: VoiceNote) => b.createdAt - a.createdAt,
  },
  {
    label: "Oldest first",
    compare: (a: VoiceNote, b: VoiceNote) => a.createdAt - b.createdAt,
  },
  {
    label: "Name",
    compare: (a: VoiceNote, b: VoiceNote) => a.name.localeCompare(b.name),
  },
];

export default function HomeScreen() {
  const { library, setLibrary, loadError, retry } = useVoiceNotes();
  const { activeId, loadingId, status, toggle, stop } = useAudioPlayer();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState(0);
  const [sortOpen, setSortOpen] = useState(false);
  const [edit, setEdit] = useState<Edit>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const lock = useRef(false);

  useFocusEffect(useCallback(() => stop, [stop]));

  const searchText = query.trim();
  const term = searchText.toLocaleLowerCase();
  const results =
    library?.notes
      .filter((note) => note.name.toLocaleLowerCase().includes(term))
      .sort(sortOptions[sort].compare) ?? [];

  async function applyEdit(change: Edit, name?: string) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setMessage("");
    try {
      if (change.kind === "rename" && name) {
        setLibrary(await storageService.rename(change.note.id, name));
      } else if (change.kind === "delete") {
        if (activeId === change.note.id || loadingId === change.note.id) stop();
        const next = await storageService.remove(change.note.id);
        setLibrary(next);
        if (next.removedAudio?.includes(change.note.uri)) {
          setMessage(
            "The note was removed. Audio file deletion will be retried.",
          );
        }
      }
      setEdit(undefined);
    } catch {
      setMessage(
        change.kind === "rename"
          ? "Could not rename the voice note."
          : "Could not delete the voice note.",
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return (
    <Screen framed>
      <Text accessibilityRole="header" style={[styles.title, local.heading]}>
        Voice Notes
      </Text>
      <View style={local.library}>
        <View style={local.toolbar}>
          <SearchBar
            query={query}
            onChange={(value) => {
              setQuery(value);
              setSortOpen(false);
            }}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={"Sort voice notes, " + sortOptions[sort].label}
            accessibilityState={{ expanded: sortOpen }}
            onPress={() => setSortOpen((open) => !open)}
            style={({ pressed }) => [
              local.sortButton,
              sortOpen && local.sortOptionActive,
              pressed && local.pressed,
            ]}
          >
            <View style={[local.sortLine, { width: 17 }]} />
            <View style={[local.sortLine, { width: 12 }]} />
            <View style={[local.sortLine, { width: 7 }]} />
          </Pressable>
        </View>
        {sortOpen && (
          <View style={local.dropdown}>
            {sortOptions.map((option, index) => (
              <Pressable
                key={option.label}
                accessibilityRole="button"
                accessibilityState={{ selected: index === sort }}
                onPress={() => {
                  setSort(index);
                  setSortOpen(false);
                }}
                style={({ pressed }) => [
                  local.sortOption,
                  index === sort && local.sortOptionActive,
                  pressed && local.pressed,
                ]}
              >
                <Text style={local.sortLabel}>{option.label}</Text>
                {index === sort && <Text style={local.checkmark}>✓</Text>}
              </Pressable>
            ))}
          </View>
        )}
        {loadError ? (
          <>
            <Text accessibilityRole="alert" style={styles.error}>
              Could not load your voice notes.
            </Text>
            <Action label="Retry" onPress={retry} />
          </>
        ) : (
          <FlatList
            style={local.scroll}
            data={results}
            keyExtractor={(note) => note.id}
            contentContainerStyle={[
              local.list,
              !results.length && local.emptyList,
            ]}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <Text style={[styles.muted, local.emptyMessage]}>
                {!library
                  ? "Loading voice notes…"
                  : term
                    ? `No voice notes found for “${searchText}”.`
                    : "No voice notes yet"}
              </Text>
            }
            renderItem={({ item }) => (
              <VoiceNoteCard
                note={item}
                playing={activeId === item.id && status.playing}
                loading={loadingId === item.id}
                position={activeId === item.id ? status.currentTime : undefined}
                onPlay={() => {
                  setMessage("");
                  void toggle(item).catch(() =>
                    setMessage("Could not play this recording."),
                  );
                }}
                onRename={() => {
                  setMessage("");
                  setEdit({ kind: "rename", note: item });
                }}
                onDelete={() => {
                  setMessage("");
                  setEdit({ kind: "delete", note: item });
                }}
              />
            )}
          />
        )}
      </View>
      {!edit && message ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {message}
        </Text>
      ) : null}
      <View style={local.footer}>
        <Action
          label={
            library?.draft ? "Finish saving recording" : "+  Add Voice Note"
          }
          accessibilityLabel={
            library?.draft ? "Finish saving recording" : "Add Voice Note"
          }
          primary={!!library?.draft}
          dashed={!library?.draft}
          disabled={!library || loadError || busy}
          onPress={() => {
            stop();
            router.navigate(library?.draft ? "/save-recording" : "/record");
          }}
        />
      </View>
      {edit?.kind === "rename" && (
        <RenameModal
          key={edit.note.id}
          name={edit.note.name}
          busy={busy}
          message={message}
          onCancel={() => setEdit(undefined)}
          onSave={(name) => void applyEdit(edit, name)}
        />
      )}
      {edit?.kind === "delete" && (
        <DeleteDialog
          name={edit.note.name}
          busy={busy}
          message={message}
          onCancel={() => setEdit(undefined)}
          onConfirm={() => void applyEdit(edit)}
        />
      )}
    </Screen>
  );
}

const local = StyleSheet.create({
  heading: { fontWeight: "700" },
  library: { flex: 1, gap: 16 },
  toolbar: { flexDirection: "row", gap: 10 },
  dropdown: {
    position: "absolute",
    top: 54,
    right: 0,
    zIndex: 2,
    width: 180,
    padding: 4,
    ...cardSurface,
  },
  sortOption: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: borders.radiusTile,
    borderWidth: borders.focus,
    borderColor: "transparent",
    outlineColor: palette.accent,
    outlineWidth: borders.focus,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sortOptionActive: { backgroundColor: palette.tint, borderColor: palette.accent },
  sortLabel: { color: palette.text, fontSize: 15, flexShrink: 1 },
  checkmark: { color: palette.accent, marginLeft: 8 },
  sortButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    backgroundColor: palette.panel,
    borderWidth: borders.focus,
    borderColor: palette.border,
    borderRadius: borders.radiusTile,
    outlineColor: palette.accent,
    outlineWidth: borders.focus,
  },
  sortLine: { height: 2, borderRadius: borders.radiusPill, backgroundColor: palette.muted },
  pressed: { backgroundColor: palette.background, borderColor: palette.accent },
  scroll: { flex: 1 },
  list: { gap: 10, paddingBottom: 12 },
  emptyList: { flexGrow: 1, justifyContent: "center" },
  emptyMessage: { textAlign: "center" },
  footer: { marginTop: "auto", alignItems: "center", paddingVertical: 8 },
});
