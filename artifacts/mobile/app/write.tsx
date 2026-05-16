import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";

import { formatDateKey, useJournal, type Mood } from "@/context/JournalContext";
import { useColors } from "@/hooks/useColors";
import { MoodPicker } from "@/components/MoodPicker";
import { getDailyPrompt } from "@/constants/prompts";

export default function WriteScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { date: dateParam } = useLocalSearchParams<{ date?: string }>();
  const { addEntry, getEntryForDate, updateEntry } = useJournal();

  const todayKey = formatDateKey(new Date());
  const dateKey = dateParam ?? todayKey;
  const existingEntry = getEntryForDate(dateKey);

  const [mood, setMood] = useState<Mood | null>(existingEntry?.mood ?? null);
  const [text, setText] = useState(existingEntry?.text ?? "");
  const [isSaving, setIsSaving] = useState(false);

  const prompt = getDailyPrompt();
  const inputRef = useRef<TextInput>(null);

  const canSave = mood !== null && text.trim().length > 0;

  const handleSave = async () => {
    if (!canSave || isSaving) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setIsSaving(true);
    try {
      if (existingEntry) {
        await updateEntry(existingEntry.id, { mood: mood!, text: text.trim() });
      } else {
        await addEntry({
          date: dateKey,
          prompt,
          text: text.trim(),
          mood: mood!,
        });
      }
      router.back();
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscard = () => {
    if (text.trim().length > 0 || mood !== null) {
      Alert.alert("Discard changes?", "Your entry will not be saved.", [
        { text: "Keep Writing", style: "cancel" },
        { text: "Discard", style: "destructive", onPress: () => router.back() },
      ]);
    } else {
      router.back();
    }
  };

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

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
          onPress={handleDiscard}
          style={({ pressed }) => [styles.headerBtn, { opacity: pressed ? 0.6 : 1 }]}
        >
          <Feather name="x" size={22} color={colors.mutedForeground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
          {existingEntry ? "Edit Entry" : "New Entry"}
        </Text>
        <Pressable
          onPress={handleSave}
          disabled={!canSave || isSaving}
          style={({ pressed }) => [
            styles.saveBtn,
            {
              backgroundColor: canSave ? colors.primary : colors.muted,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <Text style={[styles.saveBtnText, { color: canSave ? "#FFFFFF" : colors.mutedForeground, fontFamily: "Inter_600SemiBold" }]}>
            {isSaving ? "Saving…" : "Save"}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 40 + bottomPad },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Date */}
        <Text style={[styles.dateLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          {formatDisplayDate(dateKey)}
        </Text>

        {/* Prompt */}
        <View style={[styles.promptCard, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
          <Text style={[styles.promptMeta, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
            Today's Prompt
          </Text>
          <Text style={[styles.promptText, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}>
            {prompt}
          </Text>
        </View>

        {/* Mood */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
            How are you feeling?
          </Text>
          <MoodPicker value={mood} onChange={setMood} />
        </View>

        {/* Text */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
            Your thoughts
          </Text>
          <Pressable
            onPress={() => inputRef.current?.focus()}
            style={[
              styles.textArea,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <TextInput
              ref={inputRef}
              value={text}
              onChangeText={setText}
              placeholder="Start writing…"
              placeholderTextColor={colors.mutedForeground}
              multiline
              textAlignVertical="top"
              style={[
                styles.textInput,
                {
                  color: colors.foreground,
                  fontFamily: "Inter_400Regular",
                },
              ]}
              autoFocus={!existingEntry}
            />
          </Pressable>
          <Text style={[styles.wordCount, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            {text.trim().split(/\s+/).filter(Boolean).length} words
          </Text>
        </View>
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
  headerBtn: { padding: 4 },
  headerTitle: { fontSize: 17 },
  saveBtn: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
  },
  saveBtnText: { fontSize: 15 },
  content: { paddingHorizontal: 20, paddingTop: 24, gap: 24 },
  dateLabel: { fontSize: 13 },
  promptCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  promptMeta: { fontSize: 11, textTransform: "uppercase", letterSpacing: 0.8 },
  promptText: { fontSize: 15, lineHeight: 23 },
  section: { gap: 12 },
  sectionLabel: { fontSize: 16 },
  textArea: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    minHeight: 220,
  },
  textInput: {
    fontSize: 16,
    lineHeight: 26,
    minHeight: 200,
  },
  wordCount: { fontSize: 12, textAlign: "right" },
});
