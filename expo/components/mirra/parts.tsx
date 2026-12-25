import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Link, useRouter, type Href } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { ZoomLink } from "@/components/ui/ZoomLink";
import type { ListStylistsOutput, ListVisitsOutput } from "@/lib/api.gen";
import { initials, miles, money, type Look } from "@/lib/mirra-data";
import { hairline, radius, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

export type Stylist = ListStylistsOutput["stylists"][number];
export type Visit = ListVisitsOutput["visits"][number];

/** A look as its photograph, its name set on the picture's own shadow. */
export function LookCard({ look, height }: { look: Look; height: number }) {
  const c = useThemeColors();
  return (
    <ZoomLink href={`/look/${look.id}` as Href} accessibilityLabel={`${look.name}, ${look.length}`}>
      <View
        style={{ height, borderRadius: radius.card, borderWidth: hairline, borderColor: c.border, overflow: "hidden" }}
        className="bg-card"
      >
        <Image source={look.image} contentFit="cover" transition={200} style={StyleSheet.absoluteFill} />
        <LinearGradient
          colors={["rgba(27,19,14,0)", "rgba(27,19,14,0.86)"]}
          style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 96 }}
        />
        <View className="absolute bottom-0 left-0 right-0 p-inset">
          <Text className="font-display text-[22px] leading-[28px] text-foreground">{look.name}</Text>
          <Text variant="caption">{look.length}</Text>
        </View>
      </View>
    </ZoomLink>
  );
}

export function Initials({ name, size }: { name: string; size: number }) {
  return (
    <View
      style={{ width: size, height: size, borderRadius: size / 2 }}
      className="items-center justify-center bg-secondary"
      accessibilityElementsHidden
    >
      <Text className="font-display text-foreground" style={{ fontSize: size * 0.38, lineHeight: size * 0.5 }}>
        {initials(name)}
      </Text>
    </View>
  );
}

/** The stylist's own photo, or their initials until they add one. */
export function Portrait({ name, photoUrl, size }: { name: string; photoUrl: string | null; size: number }) {
  if (!photoUrl) return <Initials name={name} size={size} />;
  return (
    <Image
      source={{ uri: photoUrl }}
      contentFit="cover"
      transition={150}
      accessible={false}
      style={{ width: size, height: size, borderRadius: size / 2 }}
      className="bg-secondary"
    />
  );
}

export function stylistLine(stylist: Stylist): string {
  return stylist.crafts[0] ?? stylist.studio ?? "Stylist";
}

/** One stylist as a row: who, what they are known for, how far, and what a visit starts at. */
export function StylistRow({ stylist, last }: { stylist: Stylist; last?: boolean }) {
  const label = [
    stylist.name,
    stylistLine(stylist),
    stylist.miles !== null ? `${miles(stylist.miles)} miles away` : null,
    stylist.fromPrice !== null ? `from ${money(stylist.fromPrice)}` : null,
  ]
    .filter(Boolean)
    .join(", ");
  return (
    <Link href={`/stylist/${stylist.id}` as Href} asChild>
      <Pressable accessibilityRole="link" accessibilityLabel={label} className="min-h-[76px] flex-row items-center gap-item active:opacity-70">
        <Portrait name={stylist.name} photoUrl={stylist.photoUrl} size={52} />
        <View className={last ? "flex-1 flex-row items-center py-item" : "flex-1 flex-row items-center border-b-hairline border-border py-item"}>
          <View className="flex-1 pr-item">
            <Text className="font-display text-[22px] leading-[28px]" numberOfLines={1}>
              {stylist.name}
            </Text>
            <Text variant="caption" className="text-[15px] leading-[20px]" numberOfLines={1}>
              {stylistLine(stylist)}
            </Text>
          </View>
          <View className="items-end">
            {stylist.fromPrice !== null ? (
              <Text className="font-medium" style={{ fontVariant: ["tabular-nums"] }}>
                from {money(stylist.fromPrice)}
              </Text>
            ) : null}
            {stylist.miles !== null ? (
              <Text variant="caption" style={{ fontVariant: ["tabular-nums"] }}>
                {miles(stylist.miles)} mi
              </Text>
            ) : null}
          </View>
        </View>
      </Pressable>
    </Link>
  );
}

const WEEKDAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function visitDay(at: Date): string {
  return `${WEEKDAY[at.getDay()]}, ${MONTH[at.getMonth()]} ${at.getDate()}`;
}

export function shortDay(at: Date): { weekday: string; date: number; month: string } {
  return { weekday: (WEEKDAY[at.getDay()] ?? "").slice(0, 3), date: at.getDate(), month: (MONTH[at.getMonth()] ?? "").slice(0, 3) };
}

export function visitTime(at: Date): string {
  const h = at.getHours();
  const m = at.getMinutes();
  return `${h % 12 === 0 ? 12 : h % 12}:${m < 10 ? "0" : ""}${m} ${h < 12 ? "AM" : "PM"}`;
}

/** The salon's appointment card: the day number set large, the rest as the card would print it. */
export function VisitCard({ visit }: { visit: Visit }) {
  const c = useThemeColors();
  const at = new Date(visit.startsAt);
  const place = visit.studio ?? visit.address;
  return (
    <View
      style={{ borderRadius: radius.card, borderWidth: hairline, borderColor: "rgba(243,237,226,0.12)" }}
      className="flex-row gap-inset bg-card p-inset"
      accessible
      accessibilityLabel={`${visitDay(at)} at ${visitTime(at)}, ${visit.services} with ${visit.stylistName}${place ? `, ${place}` : ""}`}
    >
      <View className="items-center justify-center pr-inset" style={{ borderRightWidth: hairline, borderRightColor: c.border, minWidth: 84 }}>
        <Text className="font-display text-foreground" style={{ fontSize: 56, lineHeight: 64, fontVariant: ["tabular-nums"] }}>
          {at.getDate()}
        </Text>
        <Text variant="caption" className="font-medium uppercase" style={{ letterSpacing: 1.2 }}>
          {MONTH[at.getMonth()]?.slice(0, 3)}
        </Text>
      </View>
      <View className="flex-1 justify-center gap-inline">
        <Text className="font-medium">
          {WEEKDAY[at.getDay()]} at {visitTime(at)}
        </Text>
        <Text className="font-display text-[22px] leading-[28px]">{visit.stylistName}</Text>
        <Text variant="caption" className="text-[15px] leading-[20px]">
          {visit.services}
        </Text>
        {place ? <Text variant="caption">{place}</Text> : null}
      </View>
    </View>
  );
}

/** A choice among a few: a day, a time, a tip. */
export function Chip({
  label,
  detail,
  selected,
  disabled,
  onPress,
  accessibilityLabel,
}: {
  label: string;
  detail?: string;
  selected: boolean;
  disabled?: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? (detail ? `${label} ${detail}` : label)}
      accessibilityState={{ selected, disabled: disabled === true }}
      disabled={disabled}
      onPress={onPress}
      className={cn(
        "min-h-[44px] min-w-[64px] items-center justify-center rounded-full px-inset py-stack",
        selected ? "bg-primary" : "bg-secondary active:bg-muted",
        disabled ? "opacity-40" : "",
      )}
    >
      <Text className={cn("font-medium text-[15px] leading-[20px]", selected ? "text-primary-foreground" : "text-foreground")} style={{ fontVariant: ["tabular-nums"] }}>
        {label}
      </Text>
      {detail ? (
        <Text className={cn("text-[12px] leading-[16px]", selected ? "text-primary-foreground" : "text-muted-foreground")}>{detail}</Text>
      ) : null}
    </Pressable>
  );
}

/** Rows standing in for a list while it loads. */
export function RowsSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <View accessibilityLabel="Loading" className="gap-item pt-stack">
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} className="min-h-[76px] flex-row items-center gap-item">
          <View className="h-[52px] w-[52px] rounded-full bg-muted" />
          <View className="flex-1 gap-stack">
            <View className="h-[18px] w-3/5 rounded-full bg-muted" />
            <View className="h-[12px] w-2/5 rounded-full bg-muted" />
          </View>
        </View>
      ))}
    </View>
  );
}

/** What a list shows when it could not be loaded. */
export function LoadProblem({ what, unavailable, onRetry }: { what: string; unavailable?: boolean; onRetry: () => void }) {
  return (
    <View className="items-start gap-item pt-stack">
      <Text className="text-muted-foreground">
        {unavailable ? "Mirra's backend is not available in this preview." : `${what} could not be loaded. Check your connection and try again.`}
      </Text>
      {unavailable ? null : (
        <Button variant="tinted" onPress={onRetry}>
          Try again
        </Button>
      )}
    </View>
  );
}

/** Where a signed-out person is asked to sign in, with what signing in gives them. */
export function SignInPrompt({ reason }: { reason: string }) {
  const router = useRouter();
  return (
    <View className="items-start gap-item pt-stack">
      <Text className="text-muted-foreground">{reason}</Text>
      <Button onPress={() => router.push("/sign-in")}>Sign in</Button>
    </View>
  );
}
