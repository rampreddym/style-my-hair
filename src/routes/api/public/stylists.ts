import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { StylistSummary } from "@/lib/api-schemas/mirra";
import { listedStylists, ownCustomer, toStylistSummary } from "@/lib/mirra-api.server";

export const Route = createFileRoute("/api/public/stylists")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listStylists",
        output: z.object({ stylists: z.array(StylistSummary) }),
        handler: async ({ supabase, userId }) => {
          const [rows, customer] = await Promise.all([listedStylists(supabase), ownCustomer(supabase, userId)]);
          const ids = rows.map((row) => row.id).filter((id): id is string => id !== null);
          const lowest = new Map<string, number>();
          if (ids.length > 0) {
            const { data, error } = await supabase.from("stylist_services").select("stylist_id, price").in("stylist_id", ids).limit(1000);
            if (error) throw error;
            for (const service of data) {
              const price = Number(service.price);
              const known = lowest.get(service.stylist_id);
              if (known === undefined || price < known) lowest.set(service.stylist_id, price);
            }
          }
          const stylists = rows
            .filter((row) => row.id !== null)
            .map((row) => toStylistSummary(row, lowest.get(row.id ?? "") ?? null, customer));
          // Nearest first; stylists without a known distance follow by name.
          stylists.sort((a, b) => (a.miles ?? Infinity) - (b.miles ?? Infinity) || a.name.localeCompare(b.name));
          return { stylists };
        },
      }),
    ),
  },
});
