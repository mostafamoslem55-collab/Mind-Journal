import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";

import { MOOD_COLORS, MOOD_LABELS, formatDateKey, useJournal, type Mood } from "@/context/JournalContext";
import { useColors } from "@/hooks/useColors";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

export default function CalendarScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { getMoodForDate, getEntryForDate } = useJournal();

  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const todayKey = formatDateKey(today);

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  const goToPrev = () => {
    if (month === 0) { setYear(y => y - 1); setMonth(11); }
    else setMonth(m => m - 1);
  };

  const goToNext = () => {
    if (month === 11) { setYear(y => y + 1); setMonth(0); }
    else setMonth(m => m + 1);
  };

  const handleDayPress = (day: number) => {
    const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const entry = getEntryForDate(dateKey);
    if (entry) {
      router.push({ pathname: "/entry/[id]", params: { id: entry.id } });
    }
  };

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  // Build legend data
  const moodCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const mood = getMoodForDate(key);
    if (mood) moodCounts[mood]++;
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 20, paddingBottom: insets.bottom + 100 + bottomPad },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
        Mood Calendar
      </Text>

      {/* Month navigation */}
      <View style={styles.monthNav}>
        <Pressable onPress={goToPrev} style={({ pressed }) => [styles.navBtn, { opacity: pressed ? 0.6 : 1 }]}>
          <Feather name="chevron-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.monthLabel, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
          {MONTH_NAMES[month]} {year}
        </Text>
        <Pressable
          onPress={goToNext}
          disabled={year === today.getFullYear() && month === today.getMonth()}
          style={({ pressed }) => [
            styles.navBtn,
            { opacity: (year === today.getFullYear() && month === today.getMonth()) ? 0.3 : pressed ? 0.6 : 1 },
          ]}
        >
          <Feather name="chevron-right" size={22} color={colors.foreground} />
        </Pressable>
      </View>

      {/* Weekday headers */}
      <View style={styles.weekdayRow}>
        {WEEKDAYS.map((day) => (
          <View key={day} style={styles.weekdayCell}>
            <Text style={[styles.weekdayLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
              {day}
            </Text>
          </View>
        ))}
      </View>

      {/* Calendar grid */}
      <View style={[styles.grid, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {cells.map((day, idx) => {
          if (day === null) {
            return <View key={`empty-${idx}`} style={styles.dayCell} />;
          }
          const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const mood = getMoodForDate(dateKey) as Mood | undefined;
          const isToday = dateKey === todayKey;
          const hasEntry = !!mood;
          const isFuture = dateKey > todayKey;

          return (
            <Pressable
              key={dateKey}
              onPress={() => hasEntry && handleDayPress(day)}
              style={({ pressed }) => [
                styles.dayCell,
                {
                  opacity: isFuture ? 0.3 : pressed && hasEntry ? 0.7 : 1,
                },
              ]}
            >
              {hasEntry && mood ? (
                <View style={[styles.moodCircle, { backgroundColor: MOOD_COLORS[mood] }]}>
                  <Text style={[styles.dayNumber, { color: "#FFFFFF", fontFamily: "Inter_600SemiBold" }]}>
                    {day}
                  </Text>
                </View>
              ) : (
                <View style={[
                  styles.dayCircle,
                  isToday && { borderColor: colors.primary, borderWidth: 2 },
                ]}>
                  <Text style={[
                    styles.dayNumber,
                    {
                      color: isToday ? colors.primary : isFuture ? colors.mutedForeground : colors.foreground,
                      fontFamily: isToday ? "Inter_600SemiBold" : "Inter_400Regular",
                    },
                  ]}>
                    {day}
                  </Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>

      {/* Legend */}
      <View style={styles.legendSection}>
        <Text style={[styles.legendTitle, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
          This Month
        </Text>
        <View style={styles.legendGrid}>
          {([1, 2, 3, 4, 5] as Mood[]).map((mood) => (
            <View key={mood} style={[styles.legendItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.legendDot, { backgroundColor: MOOD_COLORS[mood] }]} />
              <Text style={[styles.legendLabel, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
                {MOOD_LABELS[mood]}
              </Text>
              <Text style={[styles.legendCount, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                {moodCounts[mood]}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Insight */}
      {Object.values(moodCounts).some(v => v > 0) && (() => {
        const total = Object.values(moodCounts).reduce((a, b) => a + b, 0);
        const weighted = ([1, 2, 3, 4, 5] as Mood[]).reduce((sum, m) => sum + m * moodCounts[m], 0);
        const avg = weighted / total;
        const avgLabel = avg >= 4.5 ? "Great" : avg >= 3.5 ? "Good" : avg >= 2.5 ? "Okay" : avg >= 1.5 ? "Low" : "Struggling";
        const avgColor = MOOD_COLORS[Math.round(avg) as Mood];
        return (
          <View style={[styles.insightCard, { backgroundColor: avgColor + "18", borderColor: avgColor + "44" }]}>
            <Text style={[styles.insightText, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}>
              Your average mood this month is{" "}
              <Text style={{ color: avgColor, fontFamily: "Inter_600SemiBold" }}>{avgLabel}</Text>.
              You've journaled{" "}
              <Text style={{ fontFamily: "Inter_600SemiBold" }}>{total} {total === 1 ? "day" : "days"}</Text>{" "}
              this month.
            </Text>
          </View>
        );
      })()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 20 },
  title: { fontSize: 28 },
  monthNav: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  navBtn: { padding: 6 },
  monthLabel: { fontSize: 18 },
  weekdayRow: { flexDirection: "row" },
  weekdayCell: { flex: 1, alignItems: "center", paddingBottom: 8 },
  weekdayLabel: { fontSize: 12 },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    borderRadius: 18,
    borderWidth: 1,
    overflow: "hidden",
    paddingVertical: 8,
  },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 2,
  },
  moodCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  dayCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  dayNumber: { fontSize: 13 },
  legendSection: { gap: 12 },
  legendTitle: { fontSize: 12, textTransform: "uppercase", letterSpacing: 0.8 },
  legendGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { fontSize: 13 },
  legendCount: { fontSize: 13 },
  insightCard: { borderRadius: 14, borderWidth: 1, padding: 16 },
  insightText: { fontSize: 15, lineHeight: 23 },
});
