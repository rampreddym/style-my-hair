import { Link, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { LoadProblem, LookCard, RowsSkeleton, SignInPrompt, StylistRow, VisitCard, visitDay } from "@/components/mirra/parts";
import { Button } from "@/components/ui/Button";
import { Shelf } from "@/components/ui/Shelf";
import { Text } from "@/components/ui/Text";
import { listStylists, listVisits } from "@/lib/api.gen";
import { canBook, retryAccount, useAccount } from "@/lib/mirra-account";
import { looks } from "@/lib/mirra-data";
import { useLive } from "@/lib/mirra-live";
import { useMirra } from "@/lib/mirra-store";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { readable, space } from "@/lib/theme-layout";

export default function TodayScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const router = useRouter();
  const c = useThemeColors();
  const account = useAccount();
  const booking = canBook(account);
  const { saved } = useMirra();
  const visits = useLive(booking ? "visits" : null, listVisits);
  const stylists = useLive(booking ? "stylists" : null, listStylists);
  const now = new Date();
  const next = (visits.data?.visits ?? [])
    .filter((v) => v.status !== "cancelled" && new Date(v.startsAt) > now)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0];
  const near = (stylists.data?.stylists ?? []).slice(0, 3);
  // Saved looks lead the shelf, so what the person chose is the first thing under their thumb.
  const shelf = [...looks.filter((l) => saved.includes(l.id)), ...looks.filter((l) => !saved.includes(l.id))];
  const signedOut = account.status === "signedOut";
  const waiting = account.status === "loading" || (booking && visits.state === "loading");

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{
        paddingTop: (Platform.OS === "ios" ? 0 : insets.top) + space.inset,
        paddingBottom: clearance + space.group,
      }}
    >
      <View style={readable} className="px-margin">
        <View className="flex-row items-center">
          <Text variant="caption" className="flex-1 text-[15px] leading-[20px]">
            {visitDay(now)}
          </Text>
          <Link href="/account" asChild>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Account"
              className="min-h-[44px] min-w-[44px] items-end justify-center active:opacity-60"
            >
              <SymbolView {...symbolProps("person.crop.circle", { android: "account_circle" })} size={28} tintColor={c.foreground} />
            </Pressable>
          </Link>
        </View>
        <Text accessibilityRole="header" className="font-display text-[34px] leading-[41px]">
          {next ? "Your next visit" : waiting ? "Today" : "Nothing booked"}
        </Text>
        <View className="mt-inset">
          {next ? (
            <Link href="/visits" asChild>
              <Pressable accessibilityRole="link" className="active:opacity-80">
                <VisitCard visit={next} />
              </Pressable>
            </Link>
          ) : waiting ? (
            <View accessibilityLabel="Loading" className="h-[120px] rounded-card bg-muted" />
          ) : account.me?.role === "stylist" ? (
            <Text className="text-muted-foreground">
              This is a stylist account. Your bookings and services are on the Mirra website for now.
            </Text>
          ) : account.problem ? (
            <LoadProblem what="Your account" unavailable={account.problem === "unavailable"} onRetry={retryAccount} />
          ) : (
            <View className="items-start gap-item">
              <Text className="text-muted-foreground">Pick a look, then book the stylist who cuts it.</Text>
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

      {account.me?.role === "stylist" ? null : (
        <View style={readable} className="mt-pause px-margin">
          <Text accessibilityRole="header" className="font-display text-[22px] leading-[28px]">
            Stylists
          </Text>
          {signedOut ? (
            <SignInPrompt reason="Sign in to see Mirra's stylists, book a visit and pay for it." />
          ) : near.length > 0 ? (
            <View className="mt-stack">
              {near.map((s, i) => (
                <StylistRow key={s.id} stylist={s} last={i === near.length - 1} />
              ))}
            </View>
          ) : stylists.state === "failed" || stylists.state === "unavailable" ? (
            <LoadProblem what="Stylists" unavailable={stylists.state === "unavailable"} onRetry={stylists.reload} />
          ) : stylists.state === "ready" ? (
            <Text className="mt-stack text-muted-foreground">Stylists will be listed here as they join Mirra.</Text>
          ) : (
            <RowsSkeleton />
          )}
        </View>
      )}
    </ScrollView>
  );
}
