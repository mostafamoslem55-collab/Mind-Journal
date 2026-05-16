import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { MOOD_COLORS, MOOD_LABELS, type Mood } from "@/context/JournalContext";

interface MoodBadgeProps {
  mood: Mood;
  size?: "sm" | "md";
}

export function MoodBadge({ mood, size = "md" }: MoodBadgeProps) {
  const color = MOOD_COLORS[mood];
  const label = MOOD_LABELS[mood];
  const isSmall = size === "sm";

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: color + "22",
          borderColor: color + "55",
          paddingHorizontal: isSmall ? 8 : 10,
          paddingVertical: isSmall ? 3 : 5,
        },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: color, width: isSmall ? 6 : 8, height: isSmall ? 6 : 8, borderRadius: isSmall ? 3 : 4 }]} />
      <Text
        style={[
          styles.label,
          { color, fontSize: isSmall ? 11 : 13 },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 20,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  dot: {},
  label: {
    fontFamily: "Inter_500Medium",
  },
});
