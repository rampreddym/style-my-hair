import { Stack, useLocalSearchParams } from "expo-router";
import { Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Initials, LookCard } from "@/components/mirra/parts";
import { Shelf } from "@/components/ui/Shelf";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { findLook, findStylist, type Look } from "@/lib/mirra-data";
import { useMirra } from "@/lib/mirra-store";
import { space, useThemeColors } from "@/lib/theme";

export default function StylistScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const stylist = findStylist(id);
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const { saved } = useMirra();
  const header = (
    <Stack.Screen
      options={{
        headerShown: true,
        title: "",
        headerTintColor: c.foreground,
        headerShadowVisible: false,
        headerBackButtonDisplayMode: "minimal",
        headerStyle: Platform.OS === "web" ? { backgroundColor: c.background } : undefined,
      }}
    />
  );

  if (!stylist) {
    return (
      <View className="flex-1 items-center justify-center bg-background p-margin">
        {header}
        <Text className="text-muted-foreground">This stylist is no longer listed.</Text>
      </View>
    );
  }

  const theirLooks = stylist.looks.map(findLook).filter((l): l is Look => l !== undefined);
  const bring = theirLooks.find((l) => saved.includes(l.id));

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingTop: space.stack, paddingBottom: insets.bottom + space.group }}
    >
      {header}
      <View style={readable} className="px-margin">
        <Initials name={stylist.name} size={72} />
        <Text accessibilityRole="header" className="mt-inset font-display text-[34px] leading-[41px]">
          {stylist.name}
        </Text>
        <Text variant="caption" className="mt-inline text-[15px] leading-[20px]">
          {stylist.studio}, {stylist.miles} mi away
        </Text>
        <View className="mt-inset flex-row flex-wrap gap-stack">
          {stylist.crafts.map((craft) => (
            <View key={craft} className="rounded-full bg-secondary px-item py-stack">
              <Text className="font-medium text-[13px] leading-[18px]">{craft}</Text>
            </View>
          ))}
        </View>
        <Text className="mt-inset">{stylist.about}</Text>
        {bring ? (
          <Text className="mt-inset text-muted-foreground">
            You saved the {bring.name.toLowerCase()}. {stylist.name.split(" ")[0]} cuts it.
          </Text>
        ) : null}

        <Text accessibilityRole="header" className="mt-pause font-display text-[22px] leading-[28px]">
          Services
        </Text>
        <View className="mt-stack">
          {stylist.services.map((s, i) => (
            <View
              key={s.name}
              className={
                i === stylist.services.length - 1
                  ? "min-h-[60px] flex-row items-center py-item"
                  : "min-h-[60px] flex-row items-center border-b-hairline border-border py-item"
              }
            >
              <View className="flex-1 pr-item">
                <Text className="font-medium">{s.name}</Text>
                <Text variant="caption" className="text-[15px] leading-[20px]" style={{ fontVariant: ["tabular-nums"] }}>
                  {s.minutes} min
                </Text>
              </View>
              <Text className="font-medium" style={{ fontVariant: ["tabular-nums"] }}>
                ${s.price}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View style={readable} className="mt-pause px-margin">
        <Text accessibilityRole="header" className="font-display text-[22px] leading-[28px]">
          Looks {stylist.name.split(" ")[0]} cuts
        </Text>
      </View>
      <View className="mt-item">
        <Shelf
          data={theirLooks}
          keyExtractor={(l) => l.id}
          itemWidth={176}
          accessibilityLabel={`Looks ${stylist.name} cuts`}
          renderItem={(look) => <LookCard look={look} height={220} />}
        />
      </View>
    </ScrollView>
  );
}
