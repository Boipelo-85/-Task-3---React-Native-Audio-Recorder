import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

import "@/global.css";

import { palette } from "@/constants/theme";

export function SearchBar({
  query,
  onChange,
}: {
  query: string;
  onChange: (value: string) => void;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.searchBox, focused && styles.focused]}>
      <Text
        style={styles.icon}
        accessibilityElementsHidden
        importantForAccessibility="no"
      >
        ⌕
      </Text>
      <TextInput
        nativeID="voice-note-search"
        accessibilityLabel="Search voice notes"
        placeholder="Search…"
        placeholderTextColor={palette.muted}
        style={styles.input}
        value={query}
        onChangeText={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  searchBox: {
    flex: 1,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: palette.panel,
    borderWidth: 1,
    borderColor: "#D9DDDB",
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  focused: { borderColor: "#818987" },
  input: { flex: 1, minHeight: 46, fontSize: 16, color: palette.text },
  icon: { fontSize: 23, color: palette.muted },
});
