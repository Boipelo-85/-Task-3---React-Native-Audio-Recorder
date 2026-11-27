import { useState, type ReactNode } from "react";
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { borders, cardSurface, displayFont, palette } from "@/constants/theme";

export function Screen({ children, framed }: { children: ReactNode; framed?: boolean }) {
  return (
    <SafeAreaView style={[styles.safe, framed && styles.frameInset]}>
      <View style={[styles.shell, framed && styles.frame]}>{children}</View>
    </SafeAreaView>
  );
}

export function Action({
  label,
  onPress,
  primary,
  dashed,
  danger,
  disabled,
  accessibilityLabel,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
  dashed?: boolean;
  danger?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        styles.button,
        dashed ? styles.dashed : primary && styles.primary,
        pressed && (dashed ? styles.dashedPressed : primary ? styles.primaryPressed : styles.pressed),
        focused && styles.focused,
        disabled && styles.disabled,
      ]}
    >
      <Text
        style={[
          styles.buttonText,
          primary && !dashed && { color: palette.accentText },
          danger && { color: palette.danger },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function RecorderInput({ style, onFocus, onBlur, ...props }: TextInputProps) {
  const [focused, setFocused] = useState(false);

  return (
    <TextInput
      {...props}
      style={[recorderStyles.input, style, focused && styles.focused]}
      onFocus={(event) => { setFocused(true); onFocus?.(event); }}
      onBlur={(event) => { setFocused(false); onBlur?.(event); }}
    />
  );
}

export const recorderStyles = StyleSheet.create({
  title: { color: palette.text, fontSize: 40, fontFamily: displayFont },
  label: { color: palette.text, fontSize: 17, fontWeight: "700" },
  muted: { color: palette.muted, fontSize: 15, lineHeight: 22 },
  error: { color: palette.danger, fontSize: 15, lineHeight: 22 },
  input: {
    backgroundColor: palette.panel,
    color: palette.text,
    borderColor: palette.border,
    borderWidth: borders.thin,
    borderRadius: borders.radiusTile,
    outlineColor: palette.accent,
    paddingHorizontal: 14,
    minHeight: 52,
    fontSize: 16,
  },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  panel: {
    padding: 16,
    ...cardSurface,
    gap: 12,
  },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.background },
  frameInset: { padding: 12 },
  frame: {
    boxShadow: borders.shadow,
    borderColor: palette.border,
    borderWidth: borders.card,
    borderRadius: borders.radiusFrame,
  },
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
    borderRadius: borders.radiusTile,
    borderWidth: borders.thin,
    borderColor: palette.border,
    backgroundColor: palette.panel,
    outlineColor: palette.accent,
  },
  primary: { backgroundColor: palette.accent, borderColor: palette.accent },
  primaryPressed: { backgroundColor: palette.pressedAccent, borderColor: palette.pressedAccent },
  dashed: { backgroundColor: "transparent", borderStyle: "dashed", borderWidth: borders.card, borderRadius: borders.radiusAdd },
  dashedPressed: { backgroundColor: palette.panel, borderStyle: "solid", borderColor: palette.accent },
  pressed: { backgroundColor: palette.tint, borderColor: palette.accent },
  focused: { outlineColor: palette.accent, outlineStyle: "solid", outlineWidth: borders.focus, outlineOffset: 2 },
  disabled: { opacity: 0.55 },
  buttonText: { color: palette.text, fontSize: 15, fontWeight: "700" },
});
