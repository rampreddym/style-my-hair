import { Image } from "expo-image";
import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { StylistRow } from "@/components/mirra/parts";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { ZoomTarget } from "@/components/ui/ZoomLink";
import { haptic } from "@/lib/mirra-haptics";
import { READABLE_WIDTH, readable } from "@/lib/layout";
import { exampleStylists, findLook } from "@/lib/mirra-data";
import { toggleSaved, useMirra } from "@/lib/mirra-store";
import { space, useThemeColors } from "@/lib/theme";

export default function LookScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const look = findLook(id);
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const toast = useToast();
  const { width } = useWindowDimensions();
  const { saved, examplesCleared } = useMirra();

  if (!look) {
    return (
      <View className="flex-1 items-center justify-center bg-background p-margin">
        <Stack.Screen options={{ headerShown: true, title: "", headerTintColor: c.foreground }} />
        <Text className="text-muted-foreground">This look is no longer in the lookbook.</Text>
      </View>
    );
  }

  const isSaved = saved.includes(look.id);
  const cutters = examplesCleared ? [] : exampleStylists.filter((s) => s.looks.includes(look.id));
  const heroWidth = Math.min(width, READABLE_WIDTH);

  const onSave = () => {
    haptic();
    toggleSaved(look.id);
    toast.show({
      message: isSaved ? `${look.name} removed from saved` : `${look.name} saved`,
      action: { label: "Undo", onPress: () => toggleSaved(look.id) },
    });
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="never"
      contentContainerStyle={{ paddingBottom: insets.bottom + space.group }}
    >
      <Stack.Screen options={{ headerTintColor: c.foreground }} />
      <ZoomTarget style={{ width: heroWidth, height: heroWidth * 1.25, alignSelf: "center" }}>
        <Image source={look.image} contentFit="cover" style={{ flex: 1 }} accessibilityLabel={`${look.name} haircut`} />
      </ZoomTarget>
      <View style={readable} className="px-margin pt-margin">
        <Text accessibilityRole="header" className="font-display text-[34px] leading-[41px]">
          {look.name}
        </Text>
        <Text variant="caption" className="mt-inline text-[15px] leading-[20px]">
          {look.length} length. {look.upkeep}.
        </Text>
        <Text className="mt-inset">{look.note}</Text>
        <View className="mt-margin items-start">
          <Button variant={isSaved ? "tinted" : "default"} onPress={onSave} accessibilityState={{ selected: isSaved }}>
            {isSaved ? "Saved" : "Save this look"}
          </Button>
        </View>

        {cutters.length > 0 ? (
          <View className="mt-pause">
            <Text accessibilityRole="header" className="font-display text-[22px] leading-[28px]">
              Who cuts it near you
            </Text>
            <View className="mt-stack">
              {cutters.map((s, i) => (
                <StylistRow key={s.id} stylist={s} last={i === cutters.length - 1} />
              ))}
            </View>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}
