import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolateColor,
  withDelay,
} from "react-native-reanimated";

interface HabitItemProps {
  name: string;
  onPress: () => void;
  streak: number;
  resetAnimationTrigger?: number; // New prop to trigger animation reset
}

const HabitItem: React.FC<HabitItemProps> = ({
  name,
  onPress,
  streak,
  resetAnimationTrigger,
}) => {
  const backgroundColor = useSharedValue("#f0f0f0");

  const animatedStyle = useAnimatedStyle(() => {
    return {
      backgroundColor: backgroundColor.value,
    };
  });

  const animateToGrey = React.useCallback(() => {
    backgroundColor.value = withDelay(
      100,
      withTiming("#f0f0f0", { duration: 500 })
    );
  }, []);

  const animateToStreakColor = React.useCallback(() => {
    const hue = 120; // Green hue
    const minLightness = 90; // Very light green for streak 1 (higher value means lighter)
    const maxLightness = 50; // Deeper green for high streaks
    const minSaturation = 20; // Less saturated for streak 1
    const maxSaturation = 90; // Highly saturated for high streaks
    const maxStreakConsidered = 200; // Cap the visual effect intensity

    const clampedStreak = Math.min(streak, maxStreakConsidered);
    // Exponential progress for a more noticeable difference at lower streaks
    const progress = Math.pow(
      Math.max(0, (clampedStreak - 1) / (maxStreakConsidered - 1)),
      0.2
    ); // Using 0.2 for a steeper curve at lower streaks

    const currentLightness =
      minLightness - progress * (minLightness - maxLightness);
    const currentSaturation =
      minSaturation + progress * (maxSaturation - minSaturation);

    const streakColor = `hsl(${hue}, ${currentSaturation}%, ${currentLightness}%)`;

    backgroundColor.value = withDelay(
      100,
      withTiming(streakColor, { duration: 500 })
    );
  }, [streak]);

  React.useEffect(() => {
    // Reset to grey first, then animate to streak color
    backgroundColor.value = withTiming("#f0f0f0", { duration: 0 }); // Instant reset to grey

    if (streak > 0) {
      animateToStreakColor();
    } else {
      animateToGrey();
    }
  }, [streak, animateToStreakColor, animateToGrey]);

  React.useEffect(() => {
    animateToGrey();
    setTimeout(() => {
      animateToStreakColor();
    }, 500);
  }, [resetAnimationTrigger, animateToGrey, animateToStreakColor]);

  return (
    <TouchableOpacity onPress={onPress} style={styles.touchableContainer}>
      <Animated.View style={[styles.container, animatedStyle]}>
        <Text style={styles.habitName}>{name}</Text>
        <Text style={styles.streakText}>{streak} jours</Text>
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  touchableContainer: {
    marginVertical: 5,
  },
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
    backgroundColor: "#f0f0f0",
    borderRadius: 10,
  },
  habitName: {
    fontSize: 18,
  },
  streakText: {
    fontSize: 16,
    color: "gray",
  },
  completedHabitName: {
    textDecorationLine: "line-through",
    color: "gray",
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#ccc",
  },
  checkboxCompleted: {
    backgroundColor: "green",
    borderColor: "green",
  },
});

export default HabitItem;
