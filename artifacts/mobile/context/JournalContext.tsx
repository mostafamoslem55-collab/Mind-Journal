import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type Mood = 1 | 2 | 3 | 4 | 5;

export interface JournalEntry {
  id: string;
  date: string;
  prompt: string;
  text: string;
  mood: Mood;
  createdAt: string;
  updatedAt: string;
}

interface JournalContextValue {
  entries: JournalEntry[];
  addEntry: (entry: Omit<JournalEntry, "id" | "createdAt" | "updatedAt">) => Promise<JournalEntry>;
  updateEntry: (id: string, updates: Partial<Omit<JournalEntry, "id" | "createdAt">>) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
  getEntryForDate: (dateStr: string) => JournalEntry | undefined;
  getMoodForDate: (dateStr: string) => Mood | undefined;
  isLoaded: boolean;
}

const JournalContext = createContext<JournalContextValue | null>(null);

const STORAGE_KEY = "@mindful_journal_entries";

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export function JournalProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          setEntries(JSON.parse(raw));
        } catch {
          setEntries([]);
        }
      }
      setIsLoaded(true);
    });
  }, []);

  const persist = useCallback(async (updated: JournalEntry[]) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }, []);

  const addEntry = useCallback(
    async (entry: Omit<JournalEntry, "id" | "createdAt" | "updatedAt">) => {
      const now = new Date().toISOString();
      const newEntry: JournalEntry = {
        ...entry,
        id: generateId(),
        createdAt: now,
        updatedAt: now,
      };
      const updated = [newEntry, ...entries];
      setEntries(updated);
      await persist(updated);
      return newEntry;
    },
    [entries, persist]
  );

  const updateEntry = useCallback(
    async (id: string, updates: Partial<Omit<JournalEntry, "id" | "createdAt">>) => {
      const updated = entries.map((e) =>
        e.id === id ? { ...e, ...updates, updatedAt: new Date().toISOString() } : e
      );
      setEntries(updated);
      await persist(updated);
    },
    [entries, persist]
  );

  const deleteEntry = useCallback(
    async (id: string) => {
      const updated = entries.filter((e) => e.id !== id);
      setEntries(updated);
      await persist(updated);
    },
    [entries, persist]
  );

  const getEntryForDate = useCallback(
    (dateStr: string) => entries.find((e) => e.date === dateStr),
    [entries]
  );

  const getMoodForDate = useCallback(
    (dateStr: string) => entries.find((e) => e.date === dateStr)?.mood,
    [entries]
  );

  return (
    <JournalContext.Provider
      value={{ entries, addEntry, updateEntry, deleteEntry, getEntryForDate, getMoodForDate, isLoaded }}
    >
      {children}
    </JournalContext.Provider>
  );
}

export function useJournal() {
  const ctx = useContext(JournalContext);
  if (!ctx) throw new Error("useJournal must be used within JournalProvider");
  return ctx;
}

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export const MOOD_LABELS: Record<Mood, string> = {
  1: "Struggling",
  2: "Low",
  3: "Okay",
  4: "Good",
  5: "Great",
};

export const MOOD_COLORS: Record<Mood, string> = {
  1: "#D97070",
  2: "#E9A96D",
  3: "#E8C84A",
  4: "#A8C97A",
  5: "#5E8A6E",
};
