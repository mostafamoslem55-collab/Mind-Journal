import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MOOD_COLORS, formatDateKey, useJournal } from "@/context/JournalContext";
import { useColors } from "@/hooks/useColors";
import { getDailyPrompt } from "@/constants/prompts";
import { MoodBadge } from "@/components/MoodBadge";

export default function TodayScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { entries, isLoaded } = useJournal();

  const todayKey = formatDateKey(new Date());
  const todayEntry = entries.find((e) => e.date === todayKey);
  const prompt = getDailyPrompt();

  const streakCount = useMemo(() => {
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = formatDateKey(d);
      if (entries.find((e) => e.date === key)) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  }, [entries]);

  const totalEntries = entries.length;

  const recentMoods = useMemo(() => {
    return entries.slice(0, 7).map((e) => e.mood);
  }, [entries]);

  const avgMood = useMemo(() => {
    if (recentMoods.length === 0) return null;
    const sum = recentMoods.reduce((a, b) => a + b, 0);
    return Math.round(sum / recentMoods.length);
  }, [recentMoods]);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 24, paddingBottom: insets.bottom + 100 + bottomPad },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.greeting, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          {getGreeting()}
        </Text>
        <Text style={[styles.title, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
          How are you today?
        </Text>
      </View>

      {/* Stats row */}
      {isLoaded && totalEntries > 0 && (
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statValue, { color: colors.primary, fontFamily: "Inter_700Bold" }]}>
              {streakCount}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              day streak
            </Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statValue, { color: colors.primary, fontFamily: "Inter_700Bold" }]}>
              {totalEntries}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              entries
            </Text>
          </View>
          {avgMood !== null && (
            <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.moodDot, { backgroundColor: MOOD_COLORS[avgMood as 1 | 2 | 3 | 4 | 5] }]} />
              <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                avg mood
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Today's prompt */}
      <View style={[styles.promptCard, { backgroundColor: colors.primary }]}>
        <Text style={[styles.promptLabel, { color: "rgba(255,255,255,0.7)", fontFamily: "Inter_500Medium" }]}>
          Today's Prompt
        </Text>
        <Text style={[styles.promptText, { color: "#FFFFFF", fontFamily: "Inter_400Regular" }]}>
          {prompt}
        </Text>
      </View>

      {/* Today's entry or CTA */}
      {todayEntry ? (
        <Pressable
          onPress={() => router.push({ pathname: "/entry/[id]", params: { id: todayEntry.id } })}
          style={({ pressed }) => [
            styles.entryCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: pressed ? 0.85 : 1,
              transform: [{ scale: pressed ? 0.985 : 1 }],
            },
          ]}
        >
          <View style={styles.entryHeader}>
            <Text style={[styles.entryLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
              Today's Entry
            </Text>
            <MoodBadge mood={todayEntry.mood} size="sm" />
          </View>
          <Text
            style={[styles.entryPreview, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}
            numberOfLines={4}
          >
            {todayEntry.text}
          </Text>
          <Text style={[styles.editHint, { color: colors.primary, fontFamily: "Inter_500Medium" }]}>
            Tap to view or edit
          </Text>
        </Pressable>
      ) : (
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push("/write");
          }}
          style={({ pressed }) => [
            styles.writeButton,
            {
              backgroundColor: colors.card,
              borderColor: colors.primary,
              opacity: pressed ? 0.85 : 1,
              transform: [{ scale: pressed ? 0.97 : 1 }],
            },
          ]}
        >
          <Text style={[styles.writeButtonText, { color: colors.primary, fontFamily: "Inter_600SemiBold" }]}>
            Write Today's Entry
          </Text>
          <Text style={[styles.writeButtonSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Track your mood and reflect on your day
          </Text>
        </Pressable>
      )}

      {/* Recent mood strip */}
      {recentMoods.length > 0 && (
        <View>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
            Recent Moods
          </Text>
          <View style={styles.moodStrip}>
            {recentMoods.map((mood, i) => (
              <View
                key={i}
                style={[
                  styles.moodStripDot,
                  { backgroundColor: MOOD_COLORS[mood] },
                ]}
              />
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 20 },
  header: { gap: 4 },
  greeting: { fontSize: 14 },
  title: { fontSize: 28 },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 4,
  },
  statValue: { fontSize: 22 },
  statLabel: { fontSize: 11 },
  moodDot: { width: 20, height: 20, borderRadius: 10 },
  promptCard: {
    borderRadius: 18,
    padding: 20,
    gap: 10,
  },
  promptLabel: { fontSize: 12, textTransform: "uppercase", letterSpacing: 0.8 },
  promptText: { fontSize: 17, lineHeight: 26 },
  entryCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    gap: 10,
  },
  entryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  entryLabel: { fontSize: 12, textTransform: "uppercase", letterSpacing: 0.8 },
  entryPreview: { fontSize: 15, lineHeight: 23 },
  editHint: { fontSize: 13 },
  writeButton: {
    borderRadius: 18,
    borderWidth: 2,
    padding: 22,
    alignItems: "center",
    gap: 8,
  },
  writeButtonText: { fontSize: 18 },
  writeButtonSub: { fontSize: 13 },
  sectionLabel: { fontSize: 12, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 10 },
  moodStrip: { flexDirection: "row", gap: 8 },
  moodStripDot: { width: 28, height: 28, borderRadius: 14 },
});
