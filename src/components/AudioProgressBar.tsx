import { StyleSheet, Text, View } from "react-native";

import { formatDuration } from "@/utils/formatDuration";

import { borders, palette } from "@/constants/theme";
import { recorderStyles as styles } from "./RecorderUI";

//Audio Progress section
export function AudioProgressBar({
  position,
  duration,
}: {
  position: number;
  duration: number;
}) {
  //Initialazing the progress
  const progress =
    duration > 0 ? Math.min(100, Math.max(0, (position / duration) * 100)) : 0;
  return (
    <View>
      <View
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: Math.round(progress) }}
        style={local.track}
      >
        <View style={[local.fill, { width: `${progress}%` }]} />
      </View>
      <Text style={styles.muted}>
        {formatDuration(position)} / {formatDuration(duration)}
      </Text>
    </View>
  );
}

const local = StyleSheet.create({
  track: {
    height: 5,
    backgroundColor: palette.tint,
    borderColor: palette.border,
    borderWidth: borders.thin,
    borderRadius: borders.radiusPill,
    overflow: "hidden",
  },
  fill: { height: "100%", backgroundColor: palette.accent },
});
