import { useState } from "react";
import { Text, View } from "react-native";

import { palette } from "@/constants/theme";
import { NoteDialog } from "./NoteDialog";
import { Action, RecorderInput, recorderStyles as styles } from "./RecorderUI";

export function RenameModal({
  name,
  busy,
  message,
  onCancel,
  onSave,
}: {
  name: string;
  busy: boolean;
  message: string;
  onCancel: () => void;
  onSave: (name: string) => void;
}) {
  const [value, setValue] = useState(name);
  const trimmed = value.trim();
  const disabled = busy || !trimmed;

  return (
    <NoteDialog
      onClose={() => {
        if (!busy) onCancel();
      }}
    >
      <Text accessibilityRole="header" style={styles.label}>
        Rename voice note
      </Text>
      <RecorderInput
        accessibilityLabel="New voice note name"
        placeholderTextColor={palette.muted}
        value={value}
        onChangeText={setValue}
        maxLength={100}
        editable={!busy}
        autoFocus
        selectTextOnFocus
        returnKeyType="done"
        onSubmitEditing={() => {
          if (!disabled) onSave(trimmed);
        }}
      />
      {message ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {message}
        </Text>
      ) : null}
      <View style={styles.row}>
        <Action label="Cancel" disabled={busy} onPress={onCancel} />
        <Action
          label="Save name"
          primary
          disabled={disabled}
          onPress={() => onSave(trimmed)}
        />
      </View>
    </NoteDialog>
  );
}
