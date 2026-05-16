import { useRouter } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { type JournalEntry } from "@/context/JournalContext";
import { useColors } from "@/hooks/useColors";
import { MoodBadge } from "./MoodBadge";

interface JournalEntryCardProps {
  entry: JournalEntry;
}

function formatDisplayDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;

  if (dateStr === todayStr) return "Today";
  if (dateStr === yesterdayStr) return "Yesterday";

  return date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

export function JournalEntryCard({ entry }: JournalEntryCardProps) {
  const colors = useColors();
  const router = useRouter();
  const preview = entry.text.trim().slice(0, 120);

  return (
    <Pressable
      onPress={() => router.push({ pathname: "/entry/[id]", params: { id: entry.id } })}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.date, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
          {formatDisplayDate(entry.date)}
        </Text>
        <MoodBadge mood={entry.mood} size="sm" />
      </View>
      <Text
        style={[styles.prompt, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}
        numberOfLines={1}
      >
        {entry.prompt}
      </Text>
      {preview.length > 0 && (
        <Text
          style={[styles.preview, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}
          numberOfLines={3}
        >
          {preview}{entry.text.trim().length > 120 ? "…" : ""}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  date: {
    fontSize: 13,
  },
  prompt: {
    fontSize: 12,
    fontStyle: "italic",
  },
  preview: {
    fontSize: 15,
    lineHeight: 22,
  },
});
