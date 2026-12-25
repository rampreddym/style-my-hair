import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { Me } from "@/lib/api-schemas/mirra";
import { bearer, ownCustomer } from "@/lib/mirra-api.server";

type Ctx = Parameters<Parameters<typeof apiGet>[0]["handler"]>[0];

async function readMe({ supabase, userId, request }: Pick<Ctx, "supabase" | "request"> & { userId: string }) {
  const [{ data: auth }, { data: roles, error }, customer] = await Promise.all([
    supabase.auth.getUser(bearer(request)),
    supabase.from("user_roles").select("role").eq("user_id", userId),
    ownCustomer(supabase, userId),
  ]);
  if (error) throw error;
  const role = roles.some((r) => r.role === "stylist") ? "stylist" : roles.some((r) => r.role === "customer") ? "customer" : null;
  const meta = (auth.user?.user_metadata ?? {}) as Record<string, unknown>;
  const metaName = typeof meta["full_name"] === "string" ? meta["full_name"] : typeof meta["name"] === "string" ? meta["name"] : null;
  return {
    me: { email: auth.user?.email ?? customer?.email ?? null, name: customer?.name ?? metaName, role, hasProfile: customer !== null } as const,
    suggestedName: metaName,
  };
}

export const Route = createFileRoute("/api/public/me")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getMe",
        output: Me,
        handler: async (ctx) => (await readMe(ctx)).me,
      }),
      // Gives a new account what booking needs: the customer role and a customer profile.
      apiPost({
        name: "setUpCustomer",
        output: Me,
        handler: async (ctx) => {
          const { supabase, userId } = ctx;
          const { me, suggestedName } = await readMe(ctx);
          if (me.role === "stylist") throw apiError(409, "This is a stylist account");
          if (!me.email) throw apiError(409, "This account has no email address");
          if (me.role === null) {
            const { error } = await supabase.from("user_roles").insert({ user_id: userId, role: "customer" });
            if (error && error.code !== "23505") throw error;
          }
          if (!me.hasProfile) {
            const name = (suggestedName ?? me.email.split("@")[0] ?? "Guest").slice(0, 80);
            // Gender picks which lookbook the website shows first; the person changes it in their profile there.
            const { error } = await supabase.from("customers").insert({ user_id: userId, email: me.email, name, gender: "other" });
            if (error?.code === "23505") throw apiError(409, "An older Mirra profile already uses this email");
            if (error) throw error;
          }
          return (await readMe(ctx)).me;
        },
      }),
      apiDelete({
        name: "deleteAccount",
        output: z.object({ deleted: z.boolean() }),
        handler: async ({ supabase, userId }) => {
          // A stylist's account holds other people's visits, so it is not removed from the phone.
          const { data: stylist, error } = await supabase.from("stylists").select("id").eq("user_id", userId).maybeSingle();
          if (error) throw error;
          if (stylist) throw apiError(409, "Stylist accounts cannot be deleted from the phone app");
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          // Photos live under the person's own folder; the rows that point at them go with the account.
          const bucket = supabaseAdmin.storage.from("user-photos");
          const { data: folders } = await bucket.list(userId, { limit: 100 });
          for (const folder of folders ?? []) {
            const { data: files } = await bucket.list(`${userId}/${folder.name}`, { limit: 1000 });
            const paths = (files ?? []).map((file) => `${userId}/${folder.name}/${file.name}`);
            if (paths.length > 0) await bucket.remove(paths);
          }
          await bucket.remove((folders ?? []).map((file) => `${userId}/${file.name}`));
          const { error: failed } = await supabaseAdmin.auth.admin.deleteUser(userId);
          if (failed) throw failed;
          return { deleted: true };
        },
      }),
    ),
  },
});
