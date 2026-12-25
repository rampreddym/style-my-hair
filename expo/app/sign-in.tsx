import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SvgXml } from "react-native-svg";

import { ScreenHeader } from "@/components/mirra/header";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { lovable, NativeSignInError } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { readable } from "@/lib/layout";
import { useAccount } from "@/lib/mirra-account";
import { signIn, signUp } from "@/lib/supabase-auth";
import { space, useThemeColors } from "@/lib/theme";

const GOOGLE_G = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>`;

export default function SignInScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const c = useThemeColors();
  const account = useAccount();
  const [creating, setCreating] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  // Once signed in there is nothing left to do here.
  const signedIn = account.status === "signedIn";
  useEffect(() => {
    if (!signedIn) return;
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }, [signedIn, router]);

  const submit = async () => {
    if (!email.trim() || !password) {
      setProblem("Enter your email and password.");
      return;
    }
    setBusy(true);
    setProblem(null);
    setNote(null);
    try {
      if (creating) {
        await signUp(email.trim(), password);
        const { data } = await supabase.auth.getSession();
        if (!data.session) {
          setNote("Almost there. Open the link we emailed you, then sign in here.");
          setCreating(false);
        }
      } else {
        await signIn(email.trim(), password);
      }
    } catch {
      setProblem(
        creating
          ? "The account could not be created. Use a valid email and a longer, less common password."
          : "That email and password do not match a Mirra account.",
      );
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setProblem(null);
    const result = await lovable.auth.signInWithOAuth("google");
    if (!result.error) return;
    if (result.error instanceof NativeSignInError && result.error.code === "cancelled") return;
    setProblem("Google sign-in did not finish. Try again.");
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScreenHeader />
      <ScrollView
        className="flex-1 bg-background"
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingTop: space.stack, paddingBottom: insets.bottom + space.group, paddingHorizontal: space.margin }}
      >
        <View style={readable}>
          <Text accessibilityRole="header" className="font-display text-[34px] leading-[41px]">
            {creating ? "Create your account" : "Sign in to Mirra"}
          </Text>
          <Text className="mt-stack text-muted-foreground">
            The same account as on the Mirra website: your visits and payments come with you.
          </Text>

          <Pressable
            accessibilityRole="button"
            onPress={google}
            className="mt-group min-h-[48px] flex-row items-center justify-center rounded-full border border-[#8E918F] bg-[#131314] px-4 active:opacity-80"
          >
            <SvgXml xml={GOOGLE_G} width={18} height={18} accessible={false} />
            <Text className="ml-3 font-medium text-[14px] leading-[20px] text-[#E3E3E3]">Continue with Google</Text>
          </Pressable>

          <View className="mt-group gap-item">
            <Input
              accessibilityLabel="Email"
              placeholder="Email"
              placeholderTextColor={c.mutedForeground}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              textContentType="emailAddress"
              value={email}
              onChangeText={setEmail}
            />
            <Input
              accessibilityLabel="Password"
              placeholder="Password"
              placeholderTextColor={c.mutedForeground}
              secureTextEntry
              autoComplete={creating ? "new-password" : "current-password"}
              textContentType={creating ? "newPassword" : "password"}
              value={password}
              onChangeText={setPassword}
              onSubmitEditing={submit}
            />
            {problem ? (
              <Text accessibilityLiveRegion="polite" className="text-destructive">
                {problem}
              </Text>
            ) : null}
            {note ? <Text accessibilityLiveRegion="polite">{note}</Text> : null}
            <Button disabled={busy} onPress={submit}>
              {busy ? "One moment" : creating ? "Create account" : "Sign in"}
            </Button>
            <Button
              variant="ghost"
              onPress={() => {
                setCreating(!creating);
                setProblem(null);
              }}
            >
              {creating ? "I already have an account" : "Create an account"}
            </Button>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
