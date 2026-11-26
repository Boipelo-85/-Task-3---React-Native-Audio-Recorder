export type RecordingDraft = {
  id: string;
  uri: string;
  duration: number;
  createdAt: number;
};

export type VoiceNote = RecordingDraft & { name: string };
