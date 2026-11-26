import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import { DeleteDialog } from "@/components/DeleteDialog";
import {
    Action,
    Screen,
    recorderStyles as styles,
} from "@/components/RecorderUI";
import { palette } from "@/constants/theme";
import { RenameModal } from "@/components/RenameModal";
import { SearchBar } from "@/components/SearchBar";
import { VoiceNoteCard } from "@/components/VoiceNoteCard";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { useVoiceNotes } from "@/hooks/useVoiceNotes";
import { storageService } from "@/services/storageService";
import type { VoiceNote } from "@/types/voiceNote";

type Edit = { kind: "rename" | "delete"; note: VoiceNote };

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

  const term = query.trim().toLocaleLowerCase();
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
    <Screen>
      <View style={local.toolbar}>
        <SearchBar query={query} onChange={setQuery} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={"Sort voice notes, " + sortOptions[sort].label}
          accessibilityState={{ expanded: sortOpen }}
          onPress={() => setSortOpen((open) => !open)}
          style={({ pressed }) => [local.sortButton, pressed && local.pressed]}
        >
          <View style={[local.sortLine, { width: 17 }]} />
          <View style={[local.sortLine, { width: 12 }]} />
          <View style={[local.sortLine, { width: 7 }]} />
        </Pressable>
      </View>
      {sortOpen && (
        <View style={styles.row}>
          {sortOptions.map((option, index) => (
            <Action
              key={option.label}
              label={option.label}
              primary={index === sort}
              onPress={() => {
                setSort(index);
                setSortOpen(false);
              }}
            />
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
          contentContainerStyle={local.list}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <Text style={styles.muted}>
              {!library
                ? "Loading voice notes…"
                : term
                  ? "No voice notes match your search."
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
      {!edit && message ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {message}
        </Text>
      ) : null}
      <View style={local.footer}>
        <Action
          label={library?.draft ? "Finish saving recording" : "+  Add Voice Note"}
          accessibilityLabel={
            library?.draft ? "Finish saving recording" : "Add Voice Note"
          }
          primary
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
  toolbar: { flexDirection: "row", gap: 10, marginTop: 8 },
  sortButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    backgroundColor: palette.panel,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 12,
  },
  sortLine: { height: 2, borderRadius: 1, backgroundColor: palette.muted },
  pressed: { opacity: 0.6 },
  scroll: { flex: 1 },
  list: { gap: 10, paddingBottom: 12 },
  footer: { marginTop: "auto", alignItems: "center", paddingVertical: 8 },
});
