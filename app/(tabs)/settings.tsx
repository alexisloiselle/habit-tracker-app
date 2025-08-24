import React from "react";
import { Text, View, StyleSheet, Button, FlatList } from "react-native";
import {
  createNewHabit,
  recordAccomplishment,
  saveHabit,
} from "../../data/habitService";
import { format, subDays } from "date-fns";
import { useRouter } from "expo-router";

interface SettingsOption {
  id: string;
  type: "sectionHeader" | "item";
  title?: string;
  render?: () => React.ReactElement;
}

export default function SettingsScreen() {
  const router = useRouter();

  const simulateHabitStreak = async (days: number, habitName: string) => {
    console.log(`Simulating ${days}-day streak...`);
    const newHabit = createNewHabit();
    newHabit.name = habitName;
    newHabit.intention = `This habit was created for a ${days}-day streak simulation.`;
    await saveHabit(newHabit); // Save the new habit to the database

    for (let i = 0; i < days; i++) {
      const date = format(subDays(new Date(), i), "yyyy-MM-dd");
      await recordAccomplishment(newHabit.id, date);
    }
    console.log(
      `${days}-day streak simulated for habit:`,
      newHabit.name,
      newHabit.id
    );
    router.push(`/habit-detail?id=${newHabit.id}`); // Navigate to the created habit's detail page
  };

  const settingsOptions: SettingsOption[] = [
    {
      id: "utility-scripts-header",
      type: "sectionHeader",
      title: "Scripts utilitaires",
    },
    {
      id: "simulate-streak",
      type: "item",
      render: () => (
        <View style={styles.settingsItemContainer}>
          <Text style={styles.settingsItemTitle}>
            Simuler une séquence de 5 jours
          </Text>
          <Button
            title="Exécuter"
            onPress={() => simulateHabitStreak(5, "Simulated Streak Habit")}
          />
        </View>
      ),
    },
    {
      id: "simulate-500-day-streak",
      type: "item",
      render: () => (
        <View style={styles.settingsItemContainer}>
          <Text style={styles.settingsItemTitle}>
            Simuler une séquence de 500 jours
          </Text>
          <Button
            title="Exécuter"
            onPress={() =>
              simulateHabitStreak(500, "Simulated 500-Day Streak Habit")
            }
          />
        </View>
      ),
    },
  ];

  return (
    <FlatList
      data={settingsOptions}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => {
        if (item.type === "sectionHeader") {
          return (
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>{item.title}</Text>
            </View>
          );
        } else {
          return item.render ? item.render() : null;
        }
      }}
      contentContainerStyle={styles.container}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 20,
    backgroundColor: "#fff",
  },
  sectionContainer: {
    marginTop: 20,
    width: "100%",
    padding: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
  },
  settingsItemContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
    marginVertical: 5,
    backgroundColor: "#f0f0f0",
    borderRadius: 10,
  },
  settingsItemTitle: {
    fontSize: 18,
    fontWeight: "bold",
    flexShrink: 1,
    marginRight: 10,
  },
});
