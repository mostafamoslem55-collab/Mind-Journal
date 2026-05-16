import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";

import { useJournal } from "@/context/JournalContext";
import { useColors } from "@/hooks/useColors";
import { MoodBadge } from "@/components/MoodBadge";

export default function EntryDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { entries, deleteEntry } = useJournal();

  const entry = entries.find((e) => e.id === id);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  if (!entry) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { paddingTop: topPad + 12 }]}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="arrow-left" size={22} color={colors.foreground} />
          </Pressable>
        </View>
        <View style={styles.notFound}>
          <Text style={[styles.notFoundText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Entry not found
          </Text>
        </View>
      </View>
    );
  }

  const handleDelete = () => {
    Alert.alert("Delete Entry", "This entry will be permanently removed.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          await deleteEntry(entry.id);
          router.back();
        },
      },
    ]);
  };

  const handleEdit = () => {
    router.push({ pathname: "/write", params: { date: entry.date } });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 12,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [styles.backBtn, { opacity: pressed ? 0.6 : 1 }]}
        >
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <View style={styles.headerActions}>
          <Pressable
            onPress={handleEdit}
            style={({ pressed }) => [
              styles.actionBtn,
              { backgroundColor: colors.secondary, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Feather name="edit-2" size={16} color={colors.foreground} />
          </Pressable>
          <Pressable
            onPress={handleDelete}
            style={({ pressed }) => [
              styles.actionBtn,
              { backgroundColor: colors.secondary, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Feather name="trash-2" size={16} color={colors.destructive} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 40 + bottomPad },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Date + Mood */}
        <View style={styles.meta}>
          <Text style={[styles.date, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            {formatDisplayDate(entry.date)}
          </Text>
          <MoodBadge mood={entry.mood} size="md" />
        </View>

        {/* Prompt */}
        <View style={[styles.promptCard, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
          <Text style={[styles.promptMeta, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
            Prompt
          </Text>
          <Text style={[styles.promptText, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}>
            {entry.prompt}
          </Text>
        </View>

        {/* Entry text */}
        <Text style={[styles.entryText, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}>
          {entry.text}
        </Text>

        {/* Word count */}
        <Text style={[styles.wordCount, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          {entry.text.trim().split(/\s+/).filter(Boolean).length} words ·{" "}
          {new Date(entry.createdAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
        </Text>
      </ScrollView>
    </View>
  );
}

function formatDisplayDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  backBtn: { padding: 4 },
  headerActions: { flexDirection: "row", gap: 10 },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  content: { paddingHorizontal: 20, paddingTop: 24, gap: 22 },
  meta: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  date: { fontSize: 14 },
  promptCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 6,
  },
  promptMeta: { fontSize: 11, textTransform: "uppercase", letterSpacing: 0.8 },
  promptText: { fontSize: 14, lineHeight: 22, fontStyle: "italic" },
  entryText: { fontSize: 16, lineHeight: 28 },
  wordCount: { fontSize: 12 },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center" },
  notFoundText: { fontSize: 16 },
});
