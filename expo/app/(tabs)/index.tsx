import { Link, useRouter } from "expo-router";
import { Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { LookCard, StylistRow, VisitCard, visitDay } from "@/components/mirra/parts";
import { Button } from "@/components/ui/Button";
import { Shelf } from "@/components/ui/Shelf";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { exampleStylists, exampleVisits, findLook, findStylist, looks } from "@/lib/mirra-data";
import { setExamplesCleared, useMirra } from "@/lib/mirra-store";
import { readable, space } from "@/lib/theme-layout";

export default function TodayScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const router = useRouter();
  const toast = useToast();
  const { examplesCleared, saved } = useMirra();
  const now = new Date();
  const next = examplesCleared ? undefined : exampleVisits().find((v) => v.at > now);
  const nextStylist = findStylist(next?.stylistId);
  const stylists = examplesCleared ? [] : exampleStylists;
  // Saved looks lead the shelf, so what the person chose is the first thing under their thumb.
  const shelf = [...looks.filter((l) => saved.includes(l.id)), ...looks.filter((l) => !saved.includes(l.id))];

  const clear = () => {
    setExamplesCleared(true);
    toast.show({ message: "Examples cleared", action: { label: "Undo", onPress: () => setExamplesCleared(false) } });
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{
        paddingTop: (Platform.OS === "ios" ? 0 : insets.top) + space.inset,
        paddingBottom: clearance + space.group,
      }}
    >
      <View style={readable} className="px-margin">
        <Text variant="caption" className="text-[15px] leading-[20px]">
          {visitDay(now)}
        </Text>
        <Text accessibilityRole="header" className="mt-inline font-display text-[34px] leading-[41px]">
          {next ? "Your next visit" : "Nothing booked"}
        </Text>
        <View className="mt-inset">
          {next && nextStylist ? (
            <Link href="/visits" asChild>
              <Pressable accessibilityRole="link" className="active:opacity-80">
                <VisitCard visit={next} stylist={nextStylist} look={findLook(next.lookId)} />
              </Pressable>
            </Link>
          ) : (
            <View className="items-start gap-item">
              <Text className="text-muted-foreground">Pick a look, then find who cuts it near you.</Text>
              <Button onPress={() => router.push("/stylists")}>Find a stylist</Button>
            </View>
          )}
        </View>
      </View>

      <View style={readable} className="mt-pause px-margin">
        <Text accessibilityRole="header" className="font-display text-[22px] leading-[28px]">
          Looks to try
        </Text>
      </View>
      <View className="mt-item">
        <Shelf
          data={shelf}
          keyExtractor={(l) => l.id}
          itemWidth={216}
          accessibilityLabel="Looks to try"
          renderItem={(look) => <LookCard look={look} height={270} />}
        />
      </View>

      <View style={readable} className="mt-pause px-margin">
        <Text accessibilityRole="header" className="font-display text-[22px] leading-[28px]">
          Near you
        </Text>
        {stylists.length > 0 ? (
          <View className="mt-stack">
            {stylists.map((s, i) => (
              <StylistRow key={s.id} stylist={s} last={i === stylists.length - 1} />
            ))}
          </View>
        ) : (
          <Text className="mt-stack text-muted-foreground">Stylists near you will be listed here.</Text>
        )}
        {examplesCleared ? null : (
          <View className="mt-group flex-row items-center justify-between">
            <Text variant="caption" className="flex-1">
              Example visit and stylists
            </Text>
            <Button variant="ghost" onPress={clear}>
              Clear
            </Button>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
