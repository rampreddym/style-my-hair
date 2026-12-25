import { useSyncExternalStore } from "react";

import { supabase } from "@/integrations/supabase/client";
import { ApiError, getMe, setUpCustomer, type GetMeOutput } from "@/lib/api.gen";
import { BackendUnavailableError } from "@/lib/lovable-api";

import { clearLive } from "./mirra-live";

// Who is signed in on this phone, and whether their Mirra account can book.
export type Account = {
  status: "loading" | "signedOut" | "signedIn";
  me: GetMeOutput | null;
  // Why a signed-in account cannot be used yet, when it cannot.
  problem: "unavailable" | "failed" | "profile" | null;
};

let account: Account = { status: "loading", me: null, problem: null };
let userId: string | null | undefined;
const listeners = new Set<() => void>();

function set(next: Account) {
  account = next;
  listeners.forEach((l) => l());
}

async function load(forUser: string) {
  try {
    let me = await getMe();
    // A new account, or one made on the website without a profile, gets what booking needs.
    if (me.role !== "stylist" && (me.role === null || !me.hasProfile)) me = await setUpCustomer();
    if (userId === forUser) set({ status: "signedIn", me, problem: null });
  } catch (error) {
    if (userId !== forUser) return;
    const problem =
      error instanceof BackendUnavailableError ? "unavailable" : error instanceof ApiError && error.status === 409 ? "profile" : "failed";
    set({ status: "signedIn", me: null, problem });
  }
}

function onSession(next: string | null) {
  if (next === userId) return;
  userId = next;
  clearLive();
  if (!next) {
    set({ status: "signedOut", me: null, problem: null });
    return;
  }
  set({ status: "loading", me: null, problem: null });
  void load(next);
}

supabase.auth
  .getSession()
  .then(({ data }) => onSession(data.session?.user.id ?? null))
  .catch(() => onSession(null));
// Deferred: the auth client must not be called back from inside its own change event.
supabase.auth.onAuthStateChange((_event, session) => {
  setTimeout(() => onSession(session?.user.id ?? null), 0);
});

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useAccount(): Account {
  return useSyncExternalStore(subscribe, () => account, () => account);
}

export function retryAccount() {
  if (!userId) return;
  set({ status: "loading", me: null, problem: null });
  void load(userId);
}

/** True when this account can see stylists and book: signed in as a customer. */
export function canBook(a: Account): boolean {
  return a.status === "signedIn" && a.me !== null && a.me.role !== "stylist";
}
