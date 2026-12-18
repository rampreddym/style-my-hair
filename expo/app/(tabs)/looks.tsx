import { useState } from "react";
import { FlatList, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { LookCard } from "@/components/mirra/parts";
import { SegmentedControl } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { useColumns } from "@/lib/layout";
import { looks } from "@/lib/mirra-data";
import { useMirra } from "@/lib/mirra-store";
import { space } from "@/lib/theme";

type Filter = "all" | "saved";

export default function LooksScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const { saved } = useMirra();
  const [filter, setFilter] = useState<Filter>("all");
  const { columns, width: itemWidth } = useColumns(160);
  const data = filter === "saved" ? looks.filter((l) => saved.includes(l.id)) : looks;

  return (
    <FlatList
      className="flex-1 bg-background"
      key={columns}
      data={data}
      numColumns={columns}
      keyExtractor={(l) => l.id}
      columnWrapperStyle={columns > 1 ? { gap: space.item } : undefined}
      contentContainerStyle={{
        paddingTop: (Platform.OS === "ios" ? 0 : insets.top) + space.inset,
        paddingBottom: clearance + space.group,
        paddingHorizontal: space.margin,
        gap: space.item,
      }}
      ListHeaderComponent={
        <View className="gap-inset pb-stack">
          <Text accessibilityRole="header" className="font-display text-[34px] leading-[41px]">
            Looks
          </Text>
          <SegmentedControl<Filter>
            options={[
              { value: "all", label: "All" },
              { value: "saved", label: saved.length > 0 ? `Saved (${saved.length})` : "Saved" },
            ]}
            value={filter}
            onChange={setFilter}
          />
        </View>
      }
      ListEmptyComponent={
        <Text className="pt-group text-center text-muted-foreground">Open a look and save it to keep it here.</Text>
      }
      renderItem={({ item }) => (
        <View style={{ width: itemWidth }}>
          <LookCard look={item} height={itemWidth * 1.25} />
        </View>
      )}
    />
  );
}
