import { useRouter } from "expo-router";
import { Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { VisitCard, visitDay } from "@/components/mirra/parts";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { exampleVisits, findLook, findStylist } from "@/lib/mirra-data";
import { useMirra } from "@/lib/mirra-store";
import { space } from "@/lib/theme";

export default function VisitsScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const router = useRouter();
  const { examplesCleared } = useMirra();
  const now = new Date();
  const visits = examplesCleared ? [] : exampleVisits();
  const upcoming = visits.filter((v) => v.at > now);
  const past = visits.filter((v) => v.at <= now).sort((a, b) => b.at.getTime() - a.at.getTime());

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{
        ...readable,
        paddingTop: (Platform.OS === "ios" ? 0 : insets.top) + space.inset,
        paddingBottom: clearance + space.group,
        paddingHorizontal: space.margin,
      }}
    >
      <Text accessibilityRole="header" className="font-display text-[34px] leading-[41px]">
        Visits
      </Text>

      {visits.length === 0 ? (
        <View className="items-start gap-item pt-group">
          <Text className="text-muted-foreground">Your booked and past visits will be kept here.</Text>
          <Button onPress={() => router.push("/stylists")}>Find a stylist</Button>
        </View>
      ) : null}

      {upcoming.length > 0 ? (
        <View className="mt-inset gap-item">
          {upcoming.map((v) => {
            const stylist = findStylist(v.stylistId);
            return stylist ? <VisitCard key={v.id} visit={v} stylist={stylist} look={findLook(v.lookId)} /> : null;
          })}
        </View>
      ) : null}

      {past.length > 0 ? (
        <View className="mt-pause">
          <Text accessibilityRole="header" className="font-display text-[22px] leading-[28px]">
            Before
          </Text>
          <View className="mt-stack">
            {past.map((v, i) => {
              const stylist = findStylist(v.stylistId);
              const look = findLook(v.lookId);
              return (
                <View
                  key={v.id}
                  className={
                    i === past.length - 1
                      ? "min-h-[64px] flex-row items-center py-item"
                      : "min-h-[64px] flex-row items-center border-b-hairline border-border py-item"
                  }
                >
                  <View className="flex-1 pr-item">
                    <Text className="font-medium">{look ? `${v.service}, ${look.name.toLowerCase()}` : v.service}</Text>
                    <Text variant="caption" className="text-[15px] leading-[20px]">
                      {stylist?.name} on {visitDay(v.at)}
                    </Text>
                  </View>
                  <Text className="font-medium" style={{ fontVariant: ["tabular-nums"] }}>
                    ${v.price}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      ) : null}

      {visits.length > 0 ? (
        <Text variant="caption" className="mt-group">
          Example visits
        </Text>
      ) : null}
    </ScrollView>
  );
}
