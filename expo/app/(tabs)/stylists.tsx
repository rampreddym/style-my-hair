import { FlatList, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { LoadProblem, RowsSkeleton, SignInPrompt, StylistRow } from "@/components/mirra/parts";
import { Text } from "@/components/ui/Text";
import { listStylists } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { canBook, retryAccount, useAccount } from "@/lib/mirra-account";
import { useLive } from "@/lib/mirra-live";
import { space } from "@/lib/theme";

export default function StylistsScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const account = useAccount();
  const booking = canBook(account);
  const live = useLive(booking ? "stylists" : null, listStylists);
  const data = live.data?.stylists ?? [];
  const byDistance = data.some((s) => s.miles !== null);

  const empty =
    account.status === "signedOut" ? (
      <SignInPrompt reason="Sign in to see Mirra's stylists and book a visit." />
    ) : account.me?.role === "stylist" ? (
      <Text className="pt-stack text-muted-foreground">This is a stylist account. Booking is for customer accounts.</Text>
    ) : account.problem ? (
      <LoadProblem what="Your account" unavailable={account.problem === "unavailable"} onRetry={retryAccount} />
    ) : live.state === "failed" || live.state === "unavailable" ? (
      <LoadProblem what="Stylists" unavailable={live.state === "unavailable"} onRetry={live.reload} />
    ) : live.state === "ready" ? (
      <Text className="pt-stack text-muted-foreground">Stylists will be listed here as they join Mirra.</Text>
    ) : (
      <RowsSkeleton rows={5} />
    );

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
          {data.length > 0 ? (
            <Text variant="caption" className="mt-inline text-[15px] leading-[20px]">
              {byDistance ? "Nearest first" : "By name"}
            </Text>
          ) : null}
        </View>
      }
      ListEmptyComponent={empty}
      renderItem={({ item, index }) => <StylistRow stylist={item} last={index === data.length - 1} />}
    />
  );
}
