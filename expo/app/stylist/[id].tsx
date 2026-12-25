import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ScreenHeader } from "@/components/mirra/header";
import { LoadProblem, Portrait, RowsSkeleton, SignInPrompt } from "@/components/mirra/parts";
import { Button } from "@/components/ui/Button";
import { Shelf } from "@/components/ui/Shelf";
import { Text } from "@/components/ui/Text";
import { ApiError, getStylist } from "@/lib/api.gen";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { canBook, useAccount } from "@/lib/mirra-account";
import { miles, money } from "@/lib/mirra-data";
import { useLive } from "@/lib/mirra-live";
import { symbolProps } from "@/lib/symbols";
import { hairline, radius, space, useThemeColors } from "@/lib/theme";

export default function StylistScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const c = useThemeColors();
  const account = useAccount();
  const booking = canBook(account);
  const [missing, setMissing] = useState(false);
  const live = useLive(booking && id ? `stylist:${id}` : null, () =>
    getStylist({ id }).catch((error: unknown) => {
      if (error instanceof ApiError && (error.status === 404 || error.status === 400)) setMissing(true);
      throw error;
    }),
  );
  const [picked, setPicked] = useState<string[]>([]);
  const stylist = live.data;

  if (!stylist) {
    return (
      <View className="flex-1 bg-background px-margin" style={{ paddingTop: space.stack }}>
        <ScreenHeader />
        <View style={readable}>
          {account.status === "signedOut" ? (
            <SignInPrompt reason="Sign in to see this stylist and book a visit." />
          ) : missing ? (
            <Text className="pt-stack text-muted-foreground">This stylist is no longer listed.</Text>
          ) : account.status === "signedIn" && !booking ? (
            <Text className="pt-stack text-muted-foreground">Booking is for customer accounts.</Text>
          ) : live.state === "failed" || live.state === "unavailable" ? (
            <LoadProblem what="This stylist" unavailable={live.state === "unavailable"} onRetry={live.reload} />
          ) : (
            <RowsSkeleton rows={4} />
          )}
        </View>
      </View>
    );
  }

  const chosen = picked.map((p) => stylist.services.find((s) => s.id === p)).filter((s) => s !== undefined);
  const price = chosen.reduce((sum, s) => sum + s.price, 0);
  const minutes = chosen.reduce((sum, s) => sum + s.minutes, 0);
  const where = [stylist.studio, stylist.address, stylist.miles !== null ? `${miles(stylist.miles)} mi away` : null].filter(Boolean).join(", ");
  const toggle = (serviceId: string) => {
    tick();
    setPicked((now) => (now.includes(serviceId) ? now.filter((p) => p !== serviceId) : [...now, serviceId]));
  };

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingTop: space.stack, paddingBottom: insets.bottom + space.group + (chosen.length > 0 ? 96 : 0) }}
      >
        <View style={readable} className="px-margin">
          <Portrait name={stylist.name} photoUrl={stylist.photoUrl} size={72} />
          <Text accessibilityRole="header" className="mt-inset font-display text-[34px] leading-[41px]">
            {stylist.name}
          </Text>
          {where ? (
            <Text variant="caption" className="mt-inline text-[15px] leading-[20px]">
              {where}
            </Text>
          ) : null}
          {stylist.rating !== null ? (
            <Text variant="caption" className="mt-inline text-[15px] leading-[20px]" style={{ fontVariant: ["tabular-nums"] }}>
              Rated {stylist.rating.toFixed(1)} from {stylist.reviewCount} {stylist.reviewCount === 1 ? "review" : "reviews"}
            </Text>
          ) : null}
          {stylist.crafts.length > 0 ? (
            <View className="mt-inset flex-row flex-wrap gap-stack">
              {stylist.crafts.map((craft) => (
                <View key={craft} className="rounded-full bg-secondary px-item py-stack">
                  <Text className="font-medium text-[13px] leading-[18px]">{craft}</Text>
                </View>
              ))}
            </View>
          ) : null}
          {stylist.about ? <Text className="mt-inset">{stylist.about}</Text> : null}

          <Text accessibilityRole="header" className="mt-pause font-display text-[22px] leading-[28px]">
            Services
          </Text>
          {stylist.services.length === 0 ? (
            <Text className="mt-stack text-muted-foreground">{stylist.name} has not listed services yet.</Text>
          ) : (
            <Text variant="caption" className="mt-inline text-[15px] leading-[20px]">
              Choose one or more to book.
            </Text>
          )}
          <View className="mt-stack">
            {stylist.services.map((s, i) => {
              const on = picked.includes(s.id);
              return (
                <Pressable
                  key={s.id}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={`${s.name}, ${s.minutes} minutes, ${money(s.price)}`}
                  onPress={() => toggle(s.id)}
                  className={
                    i === stylist.services.length - 1
                      ? "min-h-[60px] flex-row items-center gap-item py-item active:opacity-70"
                      : "min-h-[60px] flex-row items-center gap-item border-b-hairline border-border py-item active:opacity-70"
                  }
                >
                  <View
                    className={on ? "h-[24px] w-[24px] items-center justify-center rounded-full bg-primary" : "h-[24px] w-[24px] rounded-full border-2 border-input"}
                  >
                    {on ? <SymbolView {...symbolProps("checkmark", { weight: "bold" })} size={16} tintColor={c.primaryForeground} /> : null}
                  </View>
                  <View className="flex-1">
                    <Text className="font-medium">{s.name}</Text>
                    <Text variant="caption" className="text-[15px] leading-[20px]" style={{ fontVariant: ["tabular-nums"] }}>
                      {s.minutes} min
                    </Text>
                  </View>
                  <Text className="font-medium" style={{ fontVariant: ["tabular-nums"] }}>
                    {money(s.price)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {stylist.photos.length > 0 ? (
          <>
            <View style={readable} className="mt-pause px-margin">
              <Text accessibilityRole="header" className="font-display text-[22px] leading-[28px]">
                Their work
              </Text>
            </View>
            <View className="mt-item">
              <Shelf
                data={stylist.photos}
                keyExtractor={(p) => p.id}
                itemWidth={176}
                accessibilityLabel={`Work by ${stylist.name}`}
                renderItem={(photo) => (
                  <Image
                    source={{ uri: photo.url }}
                    contentFit="cover"
                    transition={150}
                    accessibilityLabel={`Work by ${stylist.name}`}
                    style={{ height: 220, borderRadius: radius.card, borderWidth: hairline, borderColor: c.border }}
                    className="bg-card"
                  />
                )}
              />
            </View>
          </>
        ) : null}
      </ScrollView>

      {chosen.length > 0 ? (
        <View
          className="absolute bottom-0 left-0 right-0 border-t-hairline border-border bg-card px-margin"
          style={{ paddingTop: space.item, paddingBottom: insets.bottom + space.item }}
        >
          <View style={readable} className="flex-row items-center gap-item">
            <View className="flex-1">
              <Text className="font-medium" style={{ fontVariant: ["tabular-nums"] }}>
                {money(price)}
              </Text>
              <Text variant="caption" style={{ fontVariant: ["tabular-nums"] }}>
                {chosen.length === 1 ? "1 service" : `${chosen.length} services`}, {minutes} min
              </Text>
            </View>
            <Button onPress={() => router.push({ pathname: "/book", params: { stylist: stylist.id, services: picked.join(",") } })}>
              Choose a time
            </Button>
          </View>
        </View>
      ) : null}
    </View>
  );
}
