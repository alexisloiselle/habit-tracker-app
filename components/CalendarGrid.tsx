import React from "react";
import { View, StyleSheet, Text, Dimensions } from "react-native";
import { format, subDays, isSameDay } from "date-fns";

interface CalendarGridProps {
  accomplishmentDates: string[];
  numberOfDays?: number;
}

const { width } = Dimensions.get("window");
const CELL_SIZE = (width - 40 - 9 * 5) / 10; // Screen width - horizontal padding - grid gap (9 gaps * 5px) / 10 days per row

const CalendarGrid: React.FC<CalendarGridProps> = ({
  accomplishmentDates,
  numberOfDays = 50,
}) => {
  const dates = [];
  for (let i = numberOfDays - 1; i >= 0; i--) {
    dates.push(subDays(new Date(), i));
  }

  return (
    <View style={styles.container}>
      <Text style={styles.gridTitle}>Les {numberOfDays} derniers jours</Text>
      <View style={styles.grid}>
        {dates.map((date, index) => {
          const isDayAccomplishedInDB = accomplishmentDates.some((aDate) =>
            isSameDay(new Date(aDate), date)
          );
          return (
            <View
              key={index}
              style={[
                styles.gridCell,
                isDayAccomplishedInDB && styles.accomplishedCell,
              ]}
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
    marginBottom: 20,
    alignItems: "center",
  },
  gridTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 5,
    width: width - 40, // Match the padding of the main container
  },
  gridCell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    backgroundColor: "#e0e0e0", // Default for not accomplished or not avoided
    borderRadius: 4,
  },
  accomplishedCell: {
    backgroundColor: "green",
  },
  badHabitAvoidedCell: {
    backgroundColor: "darkgreen", // Darker green for avoiding bad habits
  },
});

export default CalendarGrid;
