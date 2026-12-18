import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Link, type Href } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import { Text } from "@/components/ui/Text";
import { ZoomLink } from "@/components/ui/ZoomLink";
import { initials, startingPrice, type Look, type Stylist, type Visit } from "@/lib/mirra-data";
import { hairline, radius, useThemeColors } from "@/lib/theme";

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

/** One stylist as a row: who, what they are known for, how far, and what a visit starts at. */
export function StylistRow({ stylist, last }: { stylist: Stylist; last?: boolean }) {
  return (
    <Link href={`/stylist/${stylist.id}` as Href} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`${stylist.name}, ${stylist.crafts.join(", ")}, ${stylist.miles} miles away, from $${startingPrice(stylist)}`}
        className="min-h-[76px] flex-row items-center gap-item active:opacity-70"
      >
        <Initials name={stylist.name} size={52} />
        <View className={last ? "flex-1 flex-row items-center py-item" : "flex-1 flex-row items-center border-b-hairline border-border py-item"}>
          <View className="flex-1 pr-item">
            <Text className="font-display text-[22px] leading-[28px]">{stylist.name}</Text>
            <Text variant="caption" className="text-[15px] leading-[20px]">
              {stylist.crafts[0]}
            </Text>
          </View>
          <View className="items-end">
            <Text className="font-medium" style={{ fontVariant: ["tabular-nums"] }}>
              from ${startingPrice(stylist)}
            </Text>
            <Text variant="caption" style={{ fontVariant: ["tabular-nums"] }}>
              {stylist.miles} mi
            </Text>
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

export function visitTime(at: Date): string {
  const h = at.getHours();
  const m = at.getMinutes();
  return `${h % 12 === 0 ? 12 : h % 12}:${m < 10 ? "0" : ""}${m} ${h < 12 ? "AM" : "PM"}`;
}

/** The salon's appointment card: the day number set large, the rest as the card would print it. */
export function VisitCard({ visit, stylist, look }: { visit: Visit; stylist: Stylist; look?: Look }) {
  const c = useThemeColors();
  return (
    <View
      style={{ borderRadius: radius.card, borderWidth: hairline, borderColor: "rgba(243,237,226,0.12)" }}
      className="flex-row gap-inset bg-card p-inset"
      accessible
      accessibilityLabel={`${visitDay(visit.at)} at ${visitTime(visit.at)}, ${visit.service} with ${stylist.name}, ${stylist.studio}`}
    >
      <View className="items-center justify-center pr-inset" style={{ borderRightWidth: hairline, borderRightColor: c.border, minWidth: 84 }}>
        <Text className="font-display text-foreground" style={{ fontSize: 56, lineHeight: 64, fontVariant: ["tabular-nums"] }}>
          {visit.at.getDate()}
        </Text>
        <Text variant="caption" className="font-medium uppercase" style={{ letterSpacing: 1.2 }}>
          {MONTH[visit.at.getMonth()]?.slice(0, 3)}
        </Text>
      </View>
      <View className="flex-1 justify-center gap-inline">
        <Text className="font-medium">
          {WEEKDAY[visit.at.getDay()]} at {visitTime(visit.at)}
        </Text>
        <Text className="font-display text-[22px] leading-[28px]">{stylist.name}</Text>
        <Text variant="caption" className="text-[15px] leading-[20px]">
          {look ? `${visit.service}, ${look.name.toLowerCase()}` : visit.service}
        </Text>
        <Text variant="caption">{stylist.studio}</Text>
      </View>
    </View>
  );
}
