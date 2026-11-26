import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export const palette = {
  background: "#F7F9F8",
  panel: "#FFFFFF",
  border: "#DDE6E2",
  text: "#162520",
  muted: "#53645D",
  accent: "#116E58",
  accentText: "#FFFFFF",
  danger: "#A62935",
  tint: "#E4F2EC",
};

export function Screen({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.shell}>{children}</View>
    </SafeAreaView>
  );
}

export function Action({
  label,
  onPress,
  primary,
  danger,
  disabled,
  accessibilityLabel,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
  danger?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        primary && styles.primary,
        (disabled || pressed) && { opacity: 0.55 },
      ]}
    >
      <Text
        style={[
          styles.buttonText,
          primary && { color: palette.accentText },
          danger && { color: palette.danger },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export const recorderStyles = StyleSheet.create({
  title: { color: palette.text, fontSize: 34, fontWeight: "800" },
  label: { color: palette.text, fontSize: 17, fontWeight: "700" },
  muted: { color: palette.muted, fontSize: 15, lineHeight: 22 },
  error: { color: palette.danger, fontSize: 15, lineHeight: 22 },
  input: {
    backgroundColor: palette.panel,
    color: palette.text,
    borderColor: palette.border,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    minHeight: 52,
    fontSize: 16,
  },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  panel: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: palette.panel,
    gap: 12,
  },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.background },
  shell: {
    flex: 1,
    width: "100%",
    maxWidth: 680,
    alignSelf: "center",
    padding: 20,
    gap: 16,
  },
  button: {
    minHeight: 46,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
  },
  primary: { backgroundColor: palette.accent, borderColor: palette.accent },
  buttonText: { color: palette.text, fontSize: 15, fontWeight: "700" },
});
