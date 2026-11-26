import { Text, View } from "react-native";

import { NoteDialog } from "./NoteDialog";
import { Action, recorderStyles as styles } from "./RecorderUI";

//Delete Dialog section to confirm the delete
export function DeleteDialog({
  name,
  busy,
  message,
  onCancel,
  onConfirm,
}: {
  name: string;
  busy: boolean;
  message: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (

    //what it will return when you delete the Voice Note
    <NoteDialog
      onClose={() => {
        if (!busy) onCancel();
      }}
    >
      <Text accessibilityRole="header" style={styles.label}>
        Delete voice note?
      </Text>
      <Text style={styles.muted}>{name} will be permanently deleted.</Text>
      {message ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {message}
        </Text>
      ) : null}
      <View style={styles.row}>
        <Action label="Cancel" disabled={busy} onPress={onCancel} />
        <Action
          label="Delete recording"
          danger
          disabled={busy}
          onPress={onConfirm}
        />
      </View>
    </NoteDialog>
  );
}
