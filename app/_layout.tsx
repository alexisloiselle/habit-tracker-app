import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import { Inter_900Black } from "@expo-google-fonts/inter";

import { useColorScheme } from "@/hooks/useColorScheme";
import { Redirect } from "expo-router";

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded, error] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
    InterBlack: Inter_900Black,
  });

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  if (!loaded) {
    // Async font loading only occurs in development.
    return null;
  }

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" />
        <Stack.Screen
          name="habit-detail"
          options={{ presentation: "modal", title: "Détails de l'habitude" }}
        />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
