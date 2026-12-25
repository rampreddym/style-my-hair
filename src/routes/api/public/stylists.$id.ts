import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers } from "@/lib/api-route";
import { StylistDetail } from "@/lib/api-schemas/mirra";
import { listedStylists, ownCustomer, toStylistSummary } from "@/lib/mirra-api.server";

export const Route = createFileRoute("/api/public/stylists/$id")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getStylist",
        input: z.object({ id: z.uuid() }),
        output: StylistDetail,
        handler: async ({ input, supabase, userId }) => {
          const [rows, customer] = await Promise.all([listedStylists(supabase, [input.id]), ownCustomer(supabase, userId)]);
          const row = rows[0];
          if (!row) throw apiError(404, "Stylist not found");
          const [services, photos, hours, busy] = await Promise.all([
            supabase.from("stylist_services").select("id, name, description, duration_minutes, price").eq("stylist_id", input.id).order("price").order("id"),
            supabase.from("stylist_portfolio").select("id, image_url").eq("stylist_id", input.id).order("created_at", { ascending: false }).limit(9),
            supabase.from("stylist_availability").select("day_of_week, start_time, end_time").eq("stylist_id", input.id).eq("is_available", true),
            supabase.rpc("get_stylist_busy_times", { _stylist_id: input.id }),
          ]);
          for (const result of [services, photos, hours, busy]) if (result.error) throw result.error;
          const prices = (services.data ?? []).map((s) => Number(s.price));
          return {
            ...toStylistSummary(row, prices.length > 0 ? Math.min(...prices) : null, customer),
            about: row.bio?.trim() || null,
            yearsExperience: row.years_experience,
            services: (services.data ?? []).map((s) => ({
              id: s.id,
              name: s.name,
              description: s.description?.trim() || null,
              minutes: s.duration_minutes,
              price: Number(s.price),
            })),
            photos: (photos.data ?? []).map((p) => ({ id: p.id, url: p.image_url })),
            hours: (hours.data ?? []).map((h) => ({ day: h.day_of_week, opens: h.start_time.slice(0, 5), closes: h.end_time.slice(0, 5) })),
            busy: (busy.data ?? []).map((b) => ({ startsAt: new Date(b.starts_at).toISOString(), minutes: b.duration_minutes })),
          };
        },
      }),
    ),
  },
});
