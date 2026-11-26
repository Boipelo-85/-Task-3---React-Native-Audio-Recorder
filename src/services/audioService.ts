import {
    requestRecordingPermissionsAsync,
    setAudioModeAsync,
} from "expo-audio";

export const audioService = {
  requestPermission: requestRecordingPermissionsAsync,
  setRecordingMode(allowsRecording: boolean) {
    return setAudioModeAsync({ allowsRecording, playsInSilentMode: true });
  },
};
