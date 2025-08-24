import {
  createNewHabit,
  saveHabit,
  recordAccomplishment,
} from "../data/habitService";
import { format, subDays } from "date-fns";

const simulate500DayStreak = async () => {
  console.log("Simulating 500-day streak...");

  const newHabit = createNewHabit();
  newHabit.name = "Simulated 500-Day Streak Habit";
  newHabit.intention =
    "This habit was created for a 500-day streak simulation.";
  await saveHabit(newHabit);

  for (let i = 0; i < 500; i++) {
    const date = format(subDays(new Date(), i), "yyyy-MM-dd");
    await recordAccomplishment(newHabit.id, date);
  }

  console.log(
    "500-day streak simulated for habit:",
    newHabit.name,
    newHabit.id
  );
};

simulate500DayStreak();
