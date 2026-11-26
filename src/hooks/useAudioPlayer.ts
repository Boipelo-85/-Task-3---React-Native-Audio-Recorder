import {
    useAudioPlayerStatus,
    useAudioPlayer as useExpoPlayer,
} from "expo-audio";
import { useCallback, useEffect, useRef, useState } from "react";

import { fileService } from "@/services/fileService";
import type { VoiceNote } from "@/types/voiceNote";

export function useAudioPlayer() {
  const player = useExpoPlayer(null, { updateInterval: 250 });
  const status = useAudioPlayerStatus(player);
  const [activeId, setActiveId] = useState<string>();
  const [loadingId, setLoadingId] = useState<string>();
  const current = useRef<{ id: string; release: () => void } | null>(null);
  const operation = useRef(0);

  const clear = useCallback(() => {
    operation.current += 1;
    player.pause();
    player.replace(null);
    current.current?.release();
    current.current = null;
  }, [player]);

  const stop = useCallback(() => {
    clear();
    setActiveId(undefined);
    setLoadingId(undefined);
  }, [clear]);

  useEffect(
    () => () => {
      operation.current += 1;
      current.current?.release();
      current.current = null;
    },
    [],
  );

  async function toggle(note: VoiceNote) {
    if (current.current?.id === note.id) {
      if (player.playing) player.pause();
      else {
        if (
          status.didJustFinish ||
          (status.duration > 0 && status.currentTime >= status.duration)
        ) {
          const request = operation.current;
          await player.seekTo(0);
          if (operation.current !== request) return;
        }
        player.play();
      }
      return;
    }

    stop();
    const request = operation.current;
    setLoadingId(note.id);
    try {
      const source = await fileService.open(note.uri);
      if (operation.current !== request) {
        source.release();
        return;
      }
      current.current = { id: note.id, release: source.release };
      player.replace(source.uri);
      setActiveId(note.id);
      player.play();
    } catch (error) {
      if (operation.current !== request) return;
      stop();
      throw error;
    } finally {
      if (operation.current === request) setLoadingId(undefined);
    }
  }

  return { activeId, loadingId, status, toggle, stop };
}
