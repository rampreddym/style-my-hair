import { FlatList, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { StylistRow } from "@/components/mirra/parts";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { exampleStylists } from "@/lib/mirra-data";
import { setExamplesCleared, useMirra } from "@/lib/mirra-store";
import { space } from "@/lib/theme";

export default function StylistsScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const { examplesCleared } = useMirra();
  const data = examplesCleared ? [] : [...exampleStylists].sort((a, b) => a.miles - b.miles);

  return (
    <FlatList
      className="flex-1 bg-background"
      data={data}
      keyExtractor={(s) => s.id}
      contentContainerStyle={{
        ...readable,
        paddingTop: (Platform.OS === "ios" ? 0 : insets.top) + space.inset,
        paddingBottom: clearance + space.group,
        paddingHorizontal: space.margin,
      }}
      ListHeaderComponent={
        <View className="pb-stack">
          <Text accessibilityRole="header" className="font-display text-[34px] leading-[41px]">
            Stylists
          </Text>
          <Text variant="caption" className="mt-inline text-[15px] leading-[20px]">
            Nearest first
          </Text>
        </View>
      }
      ListEmptyComponent={
        <View className="items-start gap-item pt-group">
          <Text className="text-muted-foreground">Stylists near you will be listed here.</Text>
          <Button variant="tinted" onPress={() => setExamplesCleared(false)}>
            Show the examples
          </Button>
        </View>
      }
      renderItem={({ item, index }) => <StylistRow stylist={item} last={index === data.length - 1} />}
    />
  );
}
