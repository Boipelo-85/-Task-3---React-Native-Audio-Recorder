import {
    RecordingPresets,
    useAudioRecorder,
    useAudioRecorderState,
} from "expo-audio";
import { useCallback, useRef, useState } from "react";

import { audioService } from "@/services/audioService";
import { fileService } from "@/services/fileService";
import { storageService } from "@/services/storageService";
import type { RecordingDraft } from "@/types/voiceNote";
import { createVoiceNoteFileName } from "@/utils/fileName";

type Phase =
  | "idle"
  | "starting"
  | "recording"
  | "paused"
  | "stopping"
  | "pending"
  | "finished";

export function useRecorder() {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const status = useAudioRecorderState(recorder, 250);
  const [phase, setPhase] = useState<Phase>("idle");
  const [message, setMessage] = useState("");
  const [finalDuration, setFinalDuration] = useState<number>();
  const [needsSettings, setNeedsSettings] = useState(false);
  const phaseRef = useRef<Phase>("idle");
  const pending = useRef<RecordingDraft | null>(null);

  const transition = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const start = useCallback(
    async (isActive: () => boolean = () => true) => {
      if (phaseRef.current !== "idle") return;
      transition("starting");
      setMessage("");
      setNeedsSettings(false);
      setFinalDuration(undefined);
      try {
        const { draft } = await storageService.load();
        if (!isActive()) return;
        if (draft) {
          setMessage("Finish saving your previous recording from Home.");
          transition("idle");
          return;
        }
        const permission = await audioService.requestPermission();
        if (!isActive()) return;
        if (!permission.granted) {
          setNeedsSettings(!permission.canAskAgain);
          setMessage(
            "Microphone access is required to record a voice note. Allow access and try again.",
          );
          transition("idle");
          return;
        }
        await audioService.setRecordingMode(true);
        if (!isActive()) {
          await audioService.setRecordingMode(false);
          return;
        }
        await recorder.prepareToRecordAsync();
        if (!isActive()) {
          await audioService.setRecordingMode(false);
          return;
        }
        recorder.record();
        transition("recording");
      } catch {
        await audioService.setRecordingMode(false).catch(() => undefined);
        if (isActive()) {
          setMessage(
            "Could not start recording. Check microphone access and try again.",
          );
          transition("idle");
        }
      }
    },
    [recorder, transition],
  );

  function togglePause() {
    const current = phaseRef.current;
    if (current !== "recording" && current !== "paused") return;
    try {
      if (current === "recording") recorder.pause();
      else recorder.record();
      transition(current === "recording" ? "paused" : "recording");
      setMessage("");
    } catch {
      setMessage(
        "Could not change the recording state. Try again or stop the recording.",
      );
    }
  }

  async function stop() {
    const current = phaseRef.current;
    if (!["recording", "paused", "pending"].includes(current)) return false;
    transition("stopping");
    setMessage("");
    try {
      if (!pending.current) {
        const duration = recorder.getStatus().durationMillis / 1000;
        setFinalDuration(duration);
        await recorder.stop();
        if (!recorder.uri) throw new Error("Missing recording file");
        const date = new Date();
        pending.current = {
          id: createVoiceNoteFileName(date),
          uri: recorder.uri,
          duration,
          createdAt: date.getTime(),
        };
      }
      const draft = pending.current;
      const uri = await fileService.persist(draft.uri, draft.id);
      try {
        await storageService.stage({ ...draft, uri });
      } catch (error) {
        await fileService.remove(uri).catch(() => undefined);
        throw error;
      }
      pending.current = null;
      await fileService.releaseSource(draft.uri).catch(() => undefined);
      transition("finished");
      return true;
    } catch {
      transition(pending.current ? "pending" : "idle");
      setMessage(
        pending.current
          ? "Could not store this recording. Try saving it again."
          : "Could not finish the recording. Start a new recording and try again.",
      );
      return false;
    } finally {
      await audioService.setRecordingMode(false).catch(() => undefined);
    }
  }

  async function discard() {
    if (phaseRef.current !== "pending" || !pending.current) return false;
    const source = pending.current.uri;
    transition("stopping");
    await fileService.releaseSource(source).catch(() => undefined);
    pending.current = null;
    transition("finished");
    return true;
  }

  return {
    phase,
    message,
    needsSettings,
    start,
    togglePause,
    stop,
    discard,
    duration: finalDuration ?? status.durationMillis / 1000,
  };
}
