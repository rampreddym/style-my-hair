import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

/** A firm tick for a commit such as saving a look; silent where the device has no haptics. */
export function haptic() {
  if (Platform.OS === "web") return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
}
