import * as Haptics from "expo-haptics";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { MOOD_COLORS, MOOD_LABELS, type Mood } from "@/context/JournalContext";
import { useColors } from "@/hooks/useColors";

const MOODS: Mood[] = [1, 2, 3, 4, 5];

interface MoodPickerProps {
  value: Mood | null;
  onChange: (mood: Mood) => void;
}

export function MoodPicker({ value, onChange }: MoodPickerProps) {
  const colors = useColors();

  const handleSelect = (mood: Mood) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onChange(mood);
  };

  return (
    <View style={styles.container}>
      {MOODS.map((mood) => {
        const isSelected = value === mood;
        const moodColor = MOOD_COLORS[mood];
        return (
          <Pressable
            key={mood}
            onPress={() => handleSelect(mood)}
            style={({ pressed }) => [
              styles.moodItem,
              {
                backgroundColor: isSelected ? moodColor : colors.card,
                borderColor: isSelected ? moodColor : colors.border,
                opacity: pressed ? 0.8 : 1,
                transform: [{ scale: pressed ? 0.94 : isSelected ? 1.06 : 1 }],
              },
            ]}
          >
            <View
              style={[
                styles.dot,
                { backgroundColor: isSelected ? "rgba(255,255,255,0.9)" : moodColor },
              ]}
            />
            <Text
              style={[
                styles.label,
                {
                  color: isSelected ? "#FFFFFF" : colors.foreground,
                  fontFamily: isSelected ? "Inter_600SemiBold" : "Inter_400Regular",
                },
              ]}
            >
              {MOOD_LABELS[mood]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 6,
  },
  moodItem: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 12,
    borderWidth: 1.5,
    gap: 5,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  label: {
    fontSize: 10,
    textAlign: "center",
  },
});
