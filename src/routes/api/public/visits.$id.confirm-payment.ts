import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { requireCustomer } from "@/lib/mirra-api.server";

export const Route = createFileRoute("/api/public/visits/$id/confirm-payment")({
  server: {
    handlers: apiHandlers(
      // Asks the payment service whether the charge went through; only then is the visit marked paid.
      apiPost({
        name: "confirmVisitPayment",
        input: z.object({ id: z.uuid() }),
        output: z.object({ paid: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          await requireCustomer(supabase, userId);
          const { data, error } = await supabase.functions.invoke("confirm-payment", { body: { appointmentId: input.id } });
          if (error) {
            console.error("[api] confirmVisitPayment: the payment could not be checked", error);
            throw apiError(502, "The payment could not be checked");
          }
          return { paid: (data as { paid?: unknown } | null)?.paid === true };
        },
      }),
    ),
  },
});
