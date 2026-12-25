import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ScreenHeader } from "@/components/mirra/header";
import { LoadProblem, SignInPrompt } from "@/components/mirra/parts";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { ApiError, deleteAccount } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { retryAccount, useAccount } from "@/lib/mirra-account";
import { signOut } from "@/lib/supabase-auth";
import { space } from "@/lib/theme";

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const toast = useToast();
  const account = useAccount();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const stylist = account.me?.role === "stylist";

  const leave = async () => {
    await signOut();
    toast.show({ message: "Signed out" });
    router.replace("/");
  };

  const remove = async () => {
    setBusy(true);
    setProblem(null);
    try {
      await deleteAccount();
      await signOut();
      toast.show({ message: "Your Mirra account was deleted" });
      router.replace("/");
    } catch (error) {
      setProblem(
        error instanceof ApiError && error.status === 409
          ? "Stylist accounts cannot be deleted from the app yet."
          : "The account could not be deleted. Check your connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingTop: space.stack, paddingBottom: insets.bottom + space.group, paddingHorizontal: space.margin }}
    >
      <ScreenHeader />
      <View style={readable}>
        <Text accessibilityRole="header" className="font-display text-[34px] leading-[41px]">
          Account
        </Text>

        {account.status === "signedOut" ? (
          <SignInPrompt reason="Sign in to book visits, pay for them and see them here and on the website." />
        ) : account.status === "loading" ? (
          <View accessibilityLabel="Loading" className="mt-inset h-[64px] rounded-card bg-muted" />
        ) : (
          <View>
            {account.me ? (
              <View className="mt-inset">
                {account.me.name ? <Text className="font-display text-[22px] leading-[28px]">{account.me.name}</Text> : null}
                {account.me.email ? <Text className="text-muted-foreground">{account.me.email}</Text> : null}
                <Text variant="caption" className="mt-stack text-[15px] leading-[20px]">
                  {stylist
                    ? "Stylist account. Your bookings and services are on the Mirra website for now."
                    : "Your photos and style try-ons are on the Mirra website."}
                </Text>
              </View>
            ) : (
              <LoadProblem what="Your account" unavailable={account.problem === "unavailable"} onRetry={retryAccount} />
            )}
            <View className="mt-group items-start gap-stack">
              <Button variant="tinted" onPress={leave}>
                Sign out
              </Button>
            </View>
          </View>
        )}

        <View className="mt-pause items-start">
          <Button variant="ghost" onPress={() => router.push("/privacy")}>
            Privacy
          </Button>
        </View>

        {account.status === "signedIn" && !stylist ? (
          <View className="mt-stack items-start gap-stack">
            {asking ? (
              <>
                <Text className="text-muted-foreground">
                  Delete your account? Your profile, photos, try-ons and every visit, upcoming ones included, are removed for good. This
                  cannot be undone.
                </Text>
                <View className="flex-row flex-wrap gap-stack">
                  <Button variant="tinted" disabled={busy} onPress={() => setAsking(false)}>
                    Keep my account
                  </Button>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ disabled: busy }}
                    disabled={busy}
                    onPress={remove}
                    className="min-h-[44px] items-center justify-center rounded-full px-5 py-3 active:bg-secondary"
                  >
                    <Text className="font-medium text-destructive">{busy ? "Deleting" : "Delete for good"}</Text>
                  </Pressable>
                </View>
              </>
            ) : (
              <Pressable
                accessibilityRole="button"
                onPress={() => setAsking(true)}
                className="min-h-[44px] items-center justify-center rounded-full px-5 py-3 active:bg-secondary"
              >
                <Text className="font-medium text-destructive">Delete account</Text>
              </Pressable>
            )}
            {problem ? (
              <Text accessibilityLiveRegion="polite" className="text-destructive">
                {problem}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}
