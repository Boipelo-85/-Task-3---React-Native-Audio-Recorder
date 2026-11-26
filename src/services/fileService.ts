import { File, Paths } from "expo-file-system";

function recordingFile(uri: string) {
  return uri.startsWith("file://")
    ? new File(uri)
    : new File(Paths.document, uri);
}

export const fileService = {
  async persist(source: string, name: string) {
    const file = new File(source);
    if (!file.exists || !file.size) throw new Error("The recording is empty.");
    await file.copy(new File(Paths.document, name), { overwrite: true });
    return name;
  },

  async open(uri: string) {
    const file = recordingFile(uri);
    if (!file.exists) throw new Error("The recording file is missing.");
    return { uri: file.uri, release() {} };
  },

  async remove(uri: string) {
    const file = recordingFile(uri);
    if (file.exists) file.delete();
  },

  async releaseSource(uri: string) {
    const file = new File(uri);
    if (file.exists) file.delete();
  },
};
