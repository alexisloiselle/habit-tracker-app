import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  Switch,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  getHabitById,
  saveHabit,
  Habit,
  recordAccomplishment,
  removeAccomplishment,
  isAccomplishedToday,
  getHabitStreak,
  getAccomplishmentDates,
  deleteHabit,
} from "../data/habitService";
import useDebounce from "../hooks/useDebounce";
import { format } from "date-fns";
import CalendarGrid from "../components/CalendarGrid";

export default function HabitDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [currentHabit, setCurrentHabit] = useState<Habit | undefined>(
    undefined
  );
  const [habitName, setHabitName] = useState("");
  const [intention, setIntention] = useState("");
  const [isBadHabitState, setIsBadHabitState] = useState(false);
  const [accomplishedToday, setAccomplishedToday] = useState(false);
  const [streak, setStreak] = useState(0);
  const [accomplishmentDates, setAccomplishmentDates] = useState<string[]>([]);
  const today = format(new Date(), "yyyy-MM-dd");

  const debouncedHabitName = useDebounce(habitName, 500);
  const debouncedIntention = useDebounce(intention, 500);
  const debouncedIsBadHabit = useDebounce(isBadHabitState, 500);

  useEffect(() => {
    const fetchHabitAndAccomplishment = async () => {
      if (id) {
        const habit = await getHabitById(id as string);
        setCurrentHabit(habit);
        if (habit) {
          setHabitName(habit.name);
          setIntention(habit.intention);
          setIsBadHabitState(habit.isBadHabit || false);
          const accomplished = await isAccomplishedToday(habit.id, today);
          setAccomplishedToday(accomplished);
          const currentStreak = await getHabitStreak(habit.id);
          setStreak(currentStreak);
          const dates = await getAccomplishmentDates(habit.id);
          setAccomplishmentDates(dates);
        } else {
          // If habit is not found (e.g., deleted), navigate back
          router.replace("/(tabs)/habits");
        }
      }
    };
    fetchHabitAndAccomplishment();
  }, [id, today]);

  useEffect(() => {
    const saveCurrentHabit = async () => {
      if (currentHabit) {
        const updatedHabit: Habit = {
          ...currentHabit,
          name: debouncedHabitName,
          intention: debouncedIntention,
          isBadHabit: debouncedIsBadHabit,
        };
        if (
          updatedHabit.name !== currentHabit.name ||
          updatedHabit.intention !== currentHabit.intention ||
          updatedHabit.isBadHabit !== currentHabit.isBadHabit
        ) {
          await saveHabit(updatedHabit);
          setCurrentHabit(updatedHabit);
          console.log("Auto-saved habit details:", updatedHabit.id);
        }
      }
    };
    saveCurrentHabit();
  }, [debouncedHabitName, debouncedIntention, debouncedIsBadHabit]);

  const handleToggleAccomplishment = async () => {
    if (currentHabit) {
      if (accomplishedToday) {
        await removeAccomplishment(currentHabit.id, today);
      } else {
        await recordAccomplishment(currentHabit.id, today);
      }
      setAccomplishedToday((prev) => !prev);
      // Re-fetch streak and dates after accomplishment change
      const updatedStreak = await getHabitStreak(currentHabit.id);
      setStreak(updatedStreak);
      const updatedDates = await getAccomplishmentDates(currentHabit.id);
      setAccomplishmentDates(updatedDates);
    }
  };

  const handleDeleteHabit = () => {
    if (currentHabit) {
      Alert.alert(
        "Supprimer l'habitude",
        `Êtes-vous sûr de vouloir supprimer "${currentHabit.name}" ? Cette action est irréversible.`,
        [
          { text: "Annuler", style: "cancel" },
          {
            text: "Supprimer",
            style: "destructive",
            onPress: async () => {
              await deleteHabit(currentHabit.id);
              router.replace("/(tabs)/habits"); // Navigate back to habits list after deletion
            },
          },
        ]
      );
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Nom de l'habitude :</Text>
      <TextInput
        style={styles.input}
        value={habitName}
        onChangeText={setHabitName}
        placeholder="Saisissez le nom de l'habitude"
      />
      <Text style={styles.label}>Intention :</Text>
      <TextInput
        style={styles.input}
        value={intention}
        onChangeText={setIntention}
        placeholder="Saisissez votre intention pour cette habitude"
        multiline
      />
      <View style={styles.switchContainer}>
        <Text style={styles.switchLabel}>Mauvaise habitude ?</Text>
        <Switch onValueChange={setIsBadHabitState} value={isBadHabitState} />
      </View>
      <Text style={styles.streakText}>
        Série actuelle : {streak}{" "}
        {currentHabit?.isBadHabit ? "jours évités" : "jours"}
      </Text>
      <CalendarGrid accomplishmentDates={accomplishmentDates} />
      <TouchableOpacity
        style={[
          styles.accomplishButton,
          accomplishedToday && styles.accomplishedButtonDone,
        ]}
        onPress={handleToggleAccomplishment}
      >
        <Text style={styles.accomplishButtonText}>
          {currentHabit?.isBadHabit
            ? accomplishedToday
              ? "Évitée aujourd'hui !"
              : "Marquer comme évitée"
            : accomplishedToday
            ? "Accomplie aujourd'hui !"
            : "Marquer comme faite"}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteHabit}>
        <Text style={styles.deleteButtonText}>Supprimer l'habitude</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },
  label: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 5,
    marginTop: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 8,
    fontSize: 16,
    marginBottom: 10,
  },
  accomplishButton: {
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
    alignItems: "center",
  },
  accomplishedButtonDone: {
    backgroundColor: "green",
  },
  accomplishButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  streakText: {
    fontSize: 18,
    marginTop: 10,
    fontWeight: "bold",
    textAlign: "center",
  },
  deleteButton: {
    backgroundColor: "#FF3B30",
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
    alignItems: "center",
  },
  deleteButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  switchContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 15,
    marginBottom: 10,
  },
  switchLabel: {
    fontSize: 18,
  },
});
