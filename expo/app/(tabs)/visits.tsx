import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { FlatList, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { LoadProblem, RowsSkeleton, SignInPrompt, VisitCard, visitDay, type Visit } from "@/components/mirra/parts";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { cancelVisit, confirmVisitPayment, listVisits } from "@/lib/api.gen";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { canBook, retryAccount, useAccount } from "@/lib/mirra-account";
import { money } from "@/lib/mirra-data";
import { useLive } from "@/lib/mirra-live";
import { payForVisit } from "@/lib/mirra-pay";
import { space } from "@/lib/theme";

function paymentLine(visit: Visit): string {
  if (visit.payment === "paid") return `Paid, ${money(visit.total)}`;
  if (visit.payment === "processing") return `Payment not finished, ${money(visit.total)}`;
  return `Pay at the visit, ${money(visit.total)}`;
}

function UpcomingVisit({ visit, onChanged }: { visit: Visit; onChanged: () => void }) {
  const toast = useToast();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const soon = new Date(visit.startsAt).getTime() - Date.now() < 24 * 3_600_000;

  const pay = async () => {
    setBusy(true);
    try {
      const result = await payForVisit(visit.id);
      if (result === "paid") success();
      toast.show({ message: result === "paid" ? "Paid. Thank you." : "Payment not finished yet. It shows as paid here once it goes through." });
    } catch {
      toast.show({ message: "The payment page could not be opened. Try again." });
    } finally {
      setBusy(false);
      onChanged();
    }
  };

  const cancel = async () => {
    setBusy(true);
    try {
      await cancelVisit({ id: visit.id });
      toast.show({ message: "Visit cancelled" });
    } catch {
      toast.show({ message: "The visit could not be cancelled. Try again." });
    } finally {
      setBusy(false);
      setAsking(false);
      onChanged();
    }
  };

  return (
    <View className="gap-stack">
      <VisitCard visit={visit} />
      {asking ? (
        <View className="gap-stack">
          <Text className="text-muted-foreground">
            {soon ? "Cancel this visit? It starts in less than 24 hours." : "Cancel this visit?"}
          </Text>
          <View className="flex-row gap-stack">
            <Button variant="tinted" disabled={busy} onPress={() => setAsking(false)}>
              Keep it
            </Button>
            <Button variant="ghost" disabled={busy} onPress={cancel}>
              Cancel visit
            </Button>
          </View>
        </View>
      ) : (
        <View className="flex-row flex-wrap items-center gap-stack">
          <Text variant="caption" className="flex-1 text-[15px] leading-[20px]" style={{ fontVariant: ["tabular-nums"] }}>
            {paymentLine(visit)}
          </Text>
          {visit.canPay ? (
            <Button variant="tinted" disabled={busy} onPress={pay}>
              {busy ? "Opening" : "Pay now"}
            </Button>
          ) : null}
          {visit.canCancel ? (
            <Button variant="ghost" disabled={busy} onPress={() => setAsking(true)}>
              Cancel
            </Button>
          ) : null}
        </View>
      )}
    </View>
  );
}

export default function VisitsScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const router = useRouter();
  const account = useAccount();
  const booking = canBook(account);
  const live = useLive(booking ? "visits" : null, listVisits);
  const visits = live.data?.visits ?? [];
  const now = Date.now();
  const upcoming = visits
    .filter((v) => v.status !== "cancelled" && new Date(v.startsAt).getTime() > now)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const earlier = visits.filter((v) => !upcoming.includes(v));

  // A card payment started earlier may have gone through since: ask once per visit, then show the answer.
  const asked = useRef(new Set<string>());
  const { reload } = live;
  useEffect(() => {
    const pending = visits.filter((v) => v.payment === "processing" && v.status !== "cancelled" && !asked.current.has(v.id));
    if (pending.length === 0) return;
    pending.forEach((v) => asked.current.add(v.id));
    Promise.all(pending.map((v) => confirmVisitPayment({ id: v.id }).catch(() => ({ paid: false }))))
      .then((answers) => {
        if (answers.some((a) => a.paid)) reload();
      })
      .catch(() => {});
  }, [visits, reload]);

  const empty =
    account.status === "signedOut" ? (
      <SignInPrompt reason="Sign in to see the visits you booked and pay for them." />
    ) : account.me?.role === "stylist" ? (
      <Text className="pt-stack text-muted-foreground">This is a stylist account. Your appointments are on the Mirra website for now.</Text>
    ) : account.problem ? (
      <LoadProblem what="Your account" unavailable={account.problem === "unavailable"} onRetry={retryAccount} />
    ) : live.state === "failed" || live.state === "unavailable" ? (
      <LoadProblem what="Your visits" unavailable={live.state === "unavailable"} onRetry={live.reload} />
    ) : live.state === "ready" ? (
      visits.length === 0 ? (
        <View className="items-start gap-item pt-stack">
          <Text className="text-muted-foreground">Your booked and past visits will be kept here.</Text>
          <Button onPress={() => router.push("/stylists")}>Find a stylist</Button>
        </View>
      ) : undefined
    ) : (
      <RowsSkeleton />
    );

  return (
    <FlatList
      className="flex-1 bg-background"
      data={earlier}
      keyExtractor={(v) => v.id}
      contentContainerStyle={{
        ...readable,
        paddingTop: (Platform.OS === "ios" ? 0 : insets.top) + space.inset,
        paddingBottom: clearance + space.group,
        paddingHorizontal: space.margin,
      }}
      ListHeaderComponent={
        <View>
          <Text accessibilityRole="header" className="font-display text-[34px] leading-[41px]">
            Visits
          </Text>
          {upcoming.length > 0 ? (
            <View className="mt-inset gap-group">
              {upcoming.map((v) => (
                <UpcomingVisit key={v.id} visit={v} onChanged={live.reload} />
              ))}
            </View>
          ) : null}
          {earlier.length > 0 ? (
            <Text accessibilityRole="header" className="mt-pause font-display text-[22px] leading-[28px]">
              Before
            </Text>
          ) : null}
        </View>
      }
      ListEmptyComponent={upcoming.length > 0 ? undefined : empty}
      renderItem={({ item, index }) => (
        <View
          className={
            index === earlier.length - 1
              ? "min-h-[64px] flex-row items-center py-item"
              : "min-h-[64px] flex-row items-center border-b-hairline border-border py-item"
          }
        >
          <View className="flex-1 pr-item">
            <Text className="font-medium">{item.services}</Text>
            <Text variant="caption" className="text-[15px] leading-[20px]">
              {item.stylistName} on {visitDay(new Date(item.startsAt))}
            </Text>
          </View>
          <View className="items-end">
            <Text className="font-medium" style={{ fontVariant: ["tabular-nums"] }}>
              {money(item.total)}
            </Text>
            <Text variant="caption">
              {item.status === "cancelled" ? "Cancelled" : item.payment === "paid" ? "Paid" : item.status === "completed" ? "Done" : "Not paid"}
            </Text>
          </View>
        </View>
      )}
    />
  );
}
