function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("voice-note-audio", 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore("recordings");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function accessAudio<T>(
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const database = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction("recordings", mode);
      const request = operation(transaction.objectStore("recordings"));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error ?? request.error);
    });
  } finally {
    database.close();
  }
}

export const fileService = {
  async persist(source: string, name: string) {
    const response = await fetch(source);
    const blob = await response.blob();
    if (!response.ok || !blob.size) throw new Error("The recording is empty.");
    await accessAudio("readwrite", (store) => store.put(blob, name));
    return name;
  },

  async open(key: string) {
    const blob = await accessAudio("readonly", (store) => store.get(key));
    if (!(blob instanceof Blob))
      throw new Error("The recording file is missing.");
    const uri = URL.createObjectURL(blob);
    return { uri, release: () => URL.revokeObjectURL(uri) };
  },

  async remove(key: string) {
    await accessAudio("readwrite", (store) => store.delete(key));
  },

  async releaseSource(uri: string) {
    URL.revokeObjectURL(uri);
  },
};
