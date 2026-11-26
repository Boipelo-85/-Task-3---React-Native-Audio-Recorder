import AsyncStorage from "@react-native-async-storage/async-storage";

import { STORAGE_KEYS } from "@/constants/storageKeys";
import type { RecordingDraft, VoiceNote } from "@/types/voiceNote";

import { fileService } from "./fileService";

type Library = {
  notes: VoiceNote[];
  draft: RecordingDraft | null;
  removedAudio?: string[];
};

let pendingWrite: Promise<unknown> = Promise.resolve();

async function read(): Promise<Library> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.voiceNotes);
  if (!raw) return { notes: [], draft: null };
  const value = JSON.parse(raw) as Library | VoiceNote[];
  return Array.isArray(value) ? { notes: value, draft: null } : value;
}

function write(library: Library) {
  return AsyncStorage.setItem(STORAGE_KEYS.voiceNotes, JSON.stringify(library));
}

function enqueue<T>(operation: () => Promise<T>) {
  const next = pendingWrite.then(operation);
  pendingWrite = next.catch(() => undefined);
  return next;
}

async function cleanRemovedAudio(library: Library) {
  const removed = library.removedAudio ?? [];
  if (!removed.length) return library;

  // Keep failed file deletions in the library so a later load can retry them.
  const results = await Promise.allSettled(
    removed.map((uri) => fileService.remove(uri)),
  );
  const remaining = removed.filter(
    (_, index) => results[index].status === "rejected",
  );
  if (remaining.length === removed.length) return library;

  const next = {
    ...library,
    removedAudio: remaining.length ? remaining : undefined,
  };
  await write(next).catch(() => undefined);
  return next;
}

function update(change: (library: Library) => Library) {
  return enqueue(async () => {
    const next = change(await read());
    await write(next);
    return cleanRemovedAudio(next);
  });
}

export const storageService = {
  load() {
    return enqueue(async () => cleanRemovedAudio(await read()));
  },

  stage(draft: RecordingDraft) {
    return update((library) => {
      if (library.draft && library.draft.id !== draft.id) {
        throw new Error("Finish saving the previous recording first.");
      }
      return { ...library, draft };
    });
  },

  save(id: string, name: string) {
    return update((library) => {
      const { notes, draft } = library;
      if (draft?.id !== id)
        throw new Error("This recording is no longer available.");
      return { ...library, notes: [{ ...draft, name }, ...notes], draft: null };
    });
  },

  discard(id: string) {
    return update((library) => {
      if (library.draft?.id !== id) return library;
      return {
        ...library,
        draft: null,
        removedAudio: [...(library.removedAudio ?? []), library.draft.uri],
      };
    });
  },

  rename(id: string, name: string) {
    return update((library) => ({
      ...library,
      notes: library.notes.map((note) =>
        note.id === id ? { ...note, name } : note,
      ),
    }));
  },

  remove(id: string) {
    return update((library) => {
      const note = library.notes.find((item) => item.id === id);
      if (!note) return library;
      return {
        ...library,
        notes: library.notes.filter((item) => item.id !== id),
        removedAudio: [...(library.removedAudio ?? []), note.uri],
      };
    });
  },
};
