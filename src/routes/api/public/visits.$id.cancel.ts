import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { Visit } from "@/lib/api-schemas/mirra";
import { oneVisit, requireCustomer } from "@/lib/mirra-api.server";

export const Route = createFileRoute("/api/public/visits/$id/cancel")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "cancelVisit",
        input: z.object({ id: z.uuid() }),
        output: Visit,
        handler: async ({ input, supabase, userId }) => {
          const customer = await requireCustomer(supabase, userId);
          const visit = await oneVisit(supabase, customer.id, input.id);
          if (!visit.canCancel) throw apiError(409, "This visit can no longer be cancelled");
          const { error } = await supabase.from("appointments").update({ status: "cancelled" }).eq("id", input.id).eq("customer_id", customer.id);
          if (error) throw error;
          return oneVisit(supabase, customer.id, input.id);
        },
      }),
    ),
  },
});
