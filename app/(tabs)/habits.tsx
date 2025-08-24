import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Text,
} from "react-native";
import HabitItem from "@/components/HabitItem";
import { useRouter } from "expo-router";
import {
  getAllHabits,
  Habit,
  createNewHabit,
  saveHabit,
  getHabitStreak,
} from "../../data/habitService";
import { useFocusEffect } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";

export default function HabitsScreen() {
  const router = useRouter();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [animationTrigger, setAnimationTrigger] = useState(0);
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();

  const fetchHabits = useCallback(async () => {
    const allHabits = await getAllHabits();
    const habitsWithStreaks = await Promise.all(
      allHabits.map(async (habit) => {
        const streak = await getHabitStreak(habit.id);
        return { ...habit, streak };
      })
    );
    setHabits(habitsWithStreaks);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchHabits();
      setAnimationTrigger((prev) => prev + 1); // Trigger animation reset
    }, [fetchHabits])
  );

  const navigateToHabitDetail = (id: string) => {
    router.push(`/habit-detail?id=${id}`);
  };

  const handleCreateNewHabit = async () => {
    console.log("Add Habit button pressed.");
    const newHabit = createNewHabit();
    console.log("New habit created:", newHabit);
    await saveHabit(newHabit); // Save the new habit to the database
    console.log("New habit saved. Navigating to detail screen.");
    router.push(`/habit-detail?id=${newHabit.id}`);
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={habits}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <HabitItem
            name={item.name}
            onPress={() => navigateToHabitDetail(item.id)}
            streak={item.streak || 0}
            resetAnimationTrigger={animationTrigger}
          />
        )}
        style={styles.list}
        contentContainerStyle={{
          paddingBottom: insets.bottom + tabBarHeight + 20,
        }} // Add extra padding for the button itself
        ListEmptyComponent={
          <Text style={styles.emptyListText}>
            Aucune habitude pour l'instant. Cliquez sur le bouton + pour en
            ajouter une !
          </Text>
        }
      />
      <TouchableOpacity
        style={[
          styles.addButton,
          { bottom: 24 + tabBarHeight }, // Adjust bottom based on safe area and actual tab bar height
        ]}
        onPress={handleCreateNewHabit}
      >
        <Text style={styles.addButtonText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 0,
    paddingHorizontal: 20,
    backgroundColor: "#fff",
  },
  list: {
    flex: 1,
  },
  addButton: {
    backgroundColor: "#007AFF",
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    position: "absolute",
    right: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 30,
  },
  emptyListText: {
    textAlign: "center",
    marginTop: 50,
    fontSize: 18,
    color: "gray",
  },
});
