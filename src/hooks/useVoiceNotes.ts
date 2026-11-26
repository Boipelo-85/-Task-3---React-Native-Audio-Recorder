import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { storageService } from '@/services/storageService';

type Library = Awaited<ReturnType<typeof storageService.load>>;

export function useVoiceNotes() {
  const [library, setLibrary] = useState<Library>();
  const [loadError, setLoadError] = useState(false);
  const request = useRef(0);

  const reload = useCallback(() => {
    const id = ++request.current;
    storageService.load().then(
      (value) => {
        if (request.current === id) {
          setLibrary(value);
          setLoadError(false);
        }
      },
      () => { if (request.current === id) setLoadError(true); },
    );
  }, []);

  useFocusEffect(useCallback(() => {
    reload();
    return () => { request.current += 1; };
  }, [reload]));

  return { library, setLibrary, loadError, retry: reload };
}
