import * as SQLite from "expo-sqlite";
import { format } from "date-fns";

let database: SQLite.SQLiteDatabase | null = null;

export interface Habit {
  id: string;
  name: string;
  intention: string;
  isBadHabit?: boolean;
  streak?: number;
}

export const initDatabase = async () => {
  try {
    database = await SQLite.openDatabaseAsync("habitTracker.db");
    await database.execAsync(
      `CREATE TABLE IF NOT EXISTS habits (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        intention TEXT,
        is_bad_habit INTEGER DEFAULT 0
      );`
    );
    // Add is_bad_habit column if it doesn't exist (for existing databases)
    await database
      .execAsync(
        `ALTER TABLE habits ADD COLUMN is_bad_habit INTEGER DEFAULT 0;`
      )
      .catch((error) => {
        // Ignore error if column already exists
        if (!error.message.includes("duplicate column name")) {
          console.warn(
            "Failed to add is_bad_habit column (may already exist):",
            error
          );
        }
      });
    await database.execAsync(
      `CREATE TABLE IF NOT EXISTS accomplishments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        habitId TEXT NOT NULL,
        date TEXT NOT NULL,
        FOREIGN KEY (habitId) REFERENCES habits(id) ON DELETE CASCADE
      );`
    );
    console.log("Database tables created or already exists.");
  } catch (error) {
    console.error("Failed to initialize database:", error);
  }
};

// Call initDatabase to ensure it's opened when the app starts
initDatabase();

export const getHabitById = async (id: string): Promise<Habit | undefined> => {
  if (!database) await initDatabase();
  try {
    const result = await database?.getFirstAsync<{
      id: string;
      name: string;
      intention: string;
      is_bad_habit: number;
    }>("SELECT id, name, intention, is_bad_habit FROM habits WHERE id = ?;", [
      id,
    ]);
    if (result) {
      return { ...result, isBadHabit: result.is_bad_habit === 1 };
    }
    return undefined;
  } catch (error) {
    console.error(`Failed to get habit by ID ${id}:`, error);
    return undefined;
  }
};

export const saveHabit = async (habit: Habit): Promise<void> => {
  if (!database) await initDatabase();
  try {
    console.log("Attempting to save habit:", habit);
    await database?.runAsync(
      "INSERT OR REPLACE INTO habits (id, name, intention, is_bad_habit) VALUES (?, ?, ?, ?);",
      [habit.id, habit.name, habit.intention, habit.isBadHabit ? 1 : 0]
    );
    console.log("Habit saved successfully:", habit.id);
  } catch (error) {
    console.error(`Failed to save habit ${habit.id}:`, error);
  }
};

export const createNewHabit = (): Habit => {
  return {
    id: Math.random().toString(36).substring(2) + Date.now().toString(36),
    name: "",
    intention: "",
    isBadHabit: false,
  };
};

export const getAllHabits = async (): Promise<Habit[]> => {
  if (!database) await initDatabase();
  try {
    const results = await database?.getAllAsync<{
      id: string;
      name: string;
      intention: string;
      is_bad_habit: number;
    }>("SELECT id, name, intention, is_bad_habit FROM habits;");
    return results
      ? results.map((r) => ({ ...r, isBadHabit: r.is_bad_habit === 1 }))
      : [];
  } catch (error) {
    console.error("Failed to get all habits:", error);
    return [];
  }
};

export const recordAccomplishment = async (
  habitId: string,
  date: string
): Promise<void> => {
  if (!database) await initDatabase();
  try {
    await database?.runAsync(
      "INSERT INTO accomplishments (habitId, date) VALUES (?, ?);",
      [habitId, date]
    );
    console.log(`Accomplishment recorded for habit ${habitId} on ${date}`);
  } catch (error) {
    console.error(
      `Failed to record accomplishment for habit ${habitId} on ${date}:`,
      error
    );
  }
};

export const removeAccomplishment = async (
  habitId: string,
  date: string
): Promise<void> => {
  if (!database) await initDatabase();
  try {
    await database?.runAsync(
      "DELETE FROM accomplishments WHERE habitId = ? AND date = ?;",
      [habitId, date]
    );
    console.log(`Accomplishment removed for habit ${habitId} on ${date}`);
  } catch (error) {
    console.error(
      `Failed to remove accomplishment for habit ${habitId} on ${date}:`,
      error
    );
  }
};

export const isAccomplishedToday = async (
  habitId: string,
  date: string
): Promise<boolean> => {
  if (!database) await initDatabase();
  try {
    const result = await database?.getFirstAsync<{ count: number }>(
      "SELECT COUNT(*) as count FROM accomplishments WHERE habitId = ? AND date = ?;",
      [habitId, date]
    );
    return (result?.count || 0) > 0;
  } catch (error) {
    console.error(
      `Failed to check accomplishment for habit ${habitId} on ${date}:`,
      error
    );
    return false;
  }
};

export const getHabitStreak = async (habitId: string): Promise<number> => {
  if (!database) await initDatabase();
  try {
    const results = await database?.getAllAsync<{ date: string }>(
      "SELECT date FROM accomplishments WHERE habitId = ? ORDER BY date DESC;",
      [habitId]
    );

    const accomplishmentDatesSet = new Set(results?.map((r) => r.date));

    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0); // Normalize to start of day
    const formattedToday = format(currentDate, "yyyy-MM-dd");
    const isTodayAccomplished = accomplishmentDatesSet.has(formattedToday);

    if (!isTodayAccomplished) {
      return 0;
    }

    streak = 1;

    currentDate.setDate(currentDate.getDate() - 1); // Move to yesterday

    for (let i = 1; ; i++) {
      const formattedDate = format(currentDate, "yyyy-MM-dd");
      const isAccomplished = accomplishmentDatesSet.has(formattedDate);

      if (isAccomplished) {
        streak++;
      } else {
        break;
      }

      currentDate.setDate(currentDate.getDate() - 1); // Move to the previous day
    }
    return streak;
  } catch (error) {
    console.error(`Failed to get streak for habit ${habitId}:`, error);
    return 0;
  }
};

export const getAccomplishmentDates = async (
  habitId: string
): Promise<string[]> => {
  if (!database) await initDatabase();
  try {
    const results = await database?.getAllAsync<{ date: string }>(
      "SELECT date FROM accomplishments WHERE habitId = ? ORDER BY date ASC;",
      [habitId]
    );
    return results ? results.map((r) => r.date) : [];
  } catch (error) {
    console.error(
      `Failed to get accomplishment dates for habit ${habitId}:`,
      error
    );
    return [];
  }
};

export const deleteHabit = async (habitId: string): Promise<void> => {
  if (!database) await initDatabase();
  try {
    // Delete accomplishments first due to FOREIGN KEY ON DELETE CASCADE
    await database?.runAsync("DELETE FROM accomplishments WHERE habitId = ?;", [
      habitId,
    ]);
    await database?.runAsync("DELETE FROM habits WHERE id = ?;", [habitId]);
    console.log(
      `Habit ${habitId} and its accomplishments deleted successfully.`
    );
  } catch (error) {
    console.error(`Failed to delete habit ${habitId}:`, error);
  }
};
