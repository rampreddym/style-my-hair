import { Stack } from "expo-router";
import { Platform } from "react-native";

import { useThemeColors } from "@/lib/theme";

/** The plain back bar pushed screens share. */
export function ScreenHeader({ title = "" }: { title?: string }) {
  const c = useThemeColors();
  return (
    <Stack.Screen
      options={{
        headerShown: true,
        title,
        headerTintColor: c.foreground,
        headerShadowVisible: false,
        headerBackButtonDisplayMode: "minimal",
        headerStyle: Platform.OS === "web" ? { backgroundColor: c.background } : undefined,
      }}
    />
  );
}
