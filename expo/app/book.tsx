import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ScreenHeader } from "@/components/mirra/header";
import { Chip, LoadProblem, RowsSkeleton, shortDay, SignInPrompt, visitDay, visitTime } from "@/components/mirra/parts";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { ApiError, bookVisit, getStylist } from "@/lib/api.gen";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { canBook, useAccount } from "@/lib/mirra-account";
import { money } from "@/lib/mirra-data";
import { useLive } from "@/lib/mirra-live";
import { payForVisit } from "@/lib/mirra-pay";
import { nextDays, openSlots, tipFor } from "@/lib/slots";
import { space } from "@/lib/theme";

const TIPS = [0, 15, 20, 25];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="mt-group">
      <Text accessibilityRole="header" className="font-display text-[22px] leading-[28px]">
        {title}
      </Text>
      <View className="mt-item">{children}</View>
    </View>
  );
}

export default function BookScreen() {
  const params = useLocalSearchParams<{ stylist: string; services: string }>();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const toast = useToast();
  const account = useAccount();
  const booking = canBook(account);
  const live = useLive(booking && params.stylist ? `stylist:${params.stylist}` : null, () => getStylist({ id: params.stylist }));
  const stylist = live.data;
  const ids = useMemo(() => (params.services ?? "").split(",").filter(Boolean), [params.services]);
  const chosen = ids.map((id) => stylist?.services.find((s) => s.id === id)).filter((s) => s !== undefined);
  const price = chosen.reduce((sum, s) => sum + s.price, 0);
  const minutes = chosen.reduce((sum, s) => sum + s.minutes, 0);

  const days = useMemo(() => nextDays(new Date(), 14), []);
  const slotsByDay = useMemo(
    () => (stylist ? days.map((d) => openSlots(d, stylist.hours, stylist.busy, minutes, new Date())) : []),
    [days, stylist, minutes],
  );
  const [dayIndex, setDayIndex] = useState<number | null>(null);
  const [slot, setSlot] = useState<number | null>(null);
  const [tipPercent, setTipPercent] = useState(0);
  const [payNow, setPayNow] = useState(true);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  // Open on the first day that still has a free time.
  const firstOpen = slotsByDay.findIndex((s) => s.length > 0);
  useEffect(() => {
    if (dayIndex === null && firstOpen >= 0) setDayIndex(firstOpen);
  }, [dayIndex, firstOpen]);

  const slots = dayIndex !== null ? (slotsByDay[dayIndex] ?? []) : [];
  // A time that was taken while the screen was open is no longer a choice.
  const picked = slot !== null && slots.some((s) => s.getTime() === slot) ? slot : null;
  const tip = tipFor(price, tipPercent);
  const total = Math.round((price + tip) * 100) / 100;

  if (!stylist || chosen.length === 0) {
    return (
      <View className="flex-1 bg-background px-margin" style={{ paddingTop: space.stack }}>
        <ScreenHeader title="Book" />
        <View style={readable}>
          {account.status === "signedOut" ? (
            <SignInPrompt reason="Sign in to book a visit." />
          ) : stylist ? (
            <Text className="pt-stack text-muted-foreground">Go back and choose a service first.</Text>
          ) : live.state === "failed" || live.state === "unavailable" ? (
            <LoadProblem what="This stylist's times" unavailable={live.state === "unavailable"} onRetry={live.reload} />
          ) : (
            <RowsSkeleton />
          )}
        </View>
      </View>
    );
  }

  const book = async () => {
    if (picked === null) return;
    setBusy(true);
    setProblem(null);
    try {
      const visit = await bookVisit({ stylistId: stylist.id, serviceIds: ids, startsAt: new Date(picked).toISOString(), tip, payNow });
      success();
      let message = `Booked with ${stylist.name} for ${visitDay(new Date(visit.startsAt))}`;
      if (payNow) {
        try {
          const result = await payForVisit(visit.id);
          message = result === "paid" ? "Booked and paid. Thank you." : "Booked. Payment is not finished yet: you can pay from Visits.";
        } catch {
          message = "Booked. The payment page could not be opened: you can pay from Visits.";
        }
      }
      toast.show({ message });
      if (router.canDismiss()) router.dismissAll();
      router.navigate("/visits");
    } catch (error) {
      setProblem(
        error instanceof ApiError && error.status === 409
          ? "That time was just taken. Choose another one."
          : "The visit could not be booked. Check your connection and try again.",
      );
      live.reload();
    } finally {
      setBusy(false);
    }
  };

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader title="Book" />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingTop: space.stack, paddingBottom: insets.bottom + space.group }}
      >
        <View style={readable} className="px-margin">
          <Text accessibilityRole="header" className="font-display text-[34px] leading-[41px]">
            {stylist.name}
          </Text>
          <Text variant="caption" className="mt-inline text-[15px] leading-[20px]" style={{ fontVariant: ["tabular-nums"] }}>
            {chosen.map((s) => s.name).join(", ")}. {minutes} min.
          </Text>
        </View>

        <View style={readable} className="px-margin">
          <Section title="Day">
            {firstOpen < 0 ? (
              <Text className="text-muted-foreground">{stylist.name} has no free times in the next two weeks.</Text>
            ) : null}
          </Section>
        </View>
        {firstOpen >= 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.stack }}
          >
            {days.map((d, i) => {
              const day = shortDay(d);
              const free = (slotsByDay[i] ?? []).length > 0;
              return (
                <Chip
                  key={d.toISOString()}
                  label={day.weekday}
                  detail={`${day.month} ${day.date}`}
                  accessibilityLabel={`${visitDay(d)}${free ? "" : ", no free times"}`}
                  selected={dayIndex === i}
                  disabled={!free}
                  onPress={() => {
                    setDayIndex(i);
                    setSlot(null);
                  }}
                />
              );
            })}
          </ScrollView>
        ) : null}

        <View style={readable} className="px-margin">
          {firstOpen >= 0 ? (
            <Section title="Time">
              <View className="flex-row flex-wrap gap-stack">
                {slots.map((s) => (
                  <Chip key={s.getTime()} label={visitTime(s)} selected={picked === s.getTime()} onPress={() => setSlot(s.getTime())} />
                ))}
              </View>
            </Section>
          ) : null}

          <Section title="Tip">
            <View className="flex-row flex-wrap gap-stack">
              {TIPS.map((percent) => (
                <Chip
                  key={percent}
                  label={percent === 0 ? "No tip" : `${percent}%`}
                  detail={percent === 0 ? undefined : money(tipFor(price, percent))}
                  selected={tipPercent === percent}
                  onPress={() => setTipPercent(percent)}
                />
              ))}
            </View>
          </Section>

          <Section title="Payment">
            <View className="flex-row flex-wrap gap-stack">
              <Chip label="Pay now by card" selected={payNow} onPress={() => setPayNow(true)} />
              <Chip label="Pay after the visit" selected={!payNow} onPress={() => setPayNow(false)} />
            </View>
          </Section>

          <View className="mt-group gap-stack border-t-hairline border-border pt-inset">
            <View className="flex-row">
              <Text className="flex-1 text-muted-foreground">Services</Text>
              <Text style={{ fontVariant: ["tabular-nums"] }}>{money(price)}</Text>
            </View>
            {tip > 0 ? (
              <View className="flex-row">
                <Text className="flex-1 text-muted-foreground">Tip</Text>
                <Text style={{ fontVariant: ["tabular-nums"] }}>{money(tip)}</Text>
              </View>
            ) : null}
            <View className="flex-row">
              <Text className="flex-1 font-medium">Total</Text>
              <Text className="font-medium" style={{ fontVariant: ["tabular-nums"] }}>
                {money(total)}
              </Text>
            </View>
          </View>

          {problem ? (
            <Text accessibilityLiveRegion="polite" className="mt-inset text-destructive">
              {problem}
            </Text>
          ) : null}
          <Button className="mt-inset" disabled={picked === null || busy} onPress={book} accessibilityState={{ disabled: picked === null || busy }}>
            {busy ? "Booking" : picked === null ? "Choose a time" : payNow ? `Book and pay ${money(total)}` : "Book visit"}
          </Button>
        </View>
      </ScrollView>
    </View>
  );
}
