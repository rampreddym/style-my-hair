import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ScreenHeader } from "@/components/mirra/header";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { space } from "@/lib/theme";

const SECTIONS: { title: string; body: string }[] = [
  {
    title: "What Mirra keeps",
    body: "Your email address and name, the visits you book, and what you choose to add on the Mirra website: your phone number, photos of your hair and the style try-ons made from them.",
  },
  {
    title: "Who sees it",
    body: "A stylist you book with sees your name, your visit and, if you allow it in your profile, the style you picked. Other customers never see your details.",
  },
  {
    title: "Payments",
    body: "Card payments are taken on a payment page run by Stripe. Mirra receives whether a payment went through, not your card number.",
  },
  {
    title: "On this phone",
    body: "The app keeps you signed in and remembers the looks you saved. Saved looks stay on this phone only.",
  },
  {
    title: "Deleting your account",
    body: "Account, then Delete account removes your profile, photos, try-ons and visits for good.",
  },
];

export default function PrivacyScreen() {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingTop: space.stack, paddingBottom: insets.bottom + space.group, paddingHorizontal: space.margin }}
    >
      <ScreenHeader />
      <View style={readable}>
        <Text accessibilityRole="header" className="font-display text-[34px] leading-[41px]">
          Privacy
        </Text>
        {SECTIONS.map((section) => (
          <View key={section.title} className="mt-group">
            <Text accessibilityRole="header" className="font-display text-[22px] leading-[28px]">
              {section.title}
            </Text>
            <Text className="mt-stack text-muted-foreground">{section.body}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
