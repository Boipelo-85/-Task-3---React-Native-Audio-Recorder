export function createVoiceNoteFileName(date = new Date()): string {
  return `voice-note-${date.toISOString().replace(/[:.]/g, '-')}.m4a`;
}
