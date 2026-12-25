import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { oneVisit, requireCustomer } from "@/lib/mirra-api.server";

export const Route = createFileRoute("/api/public/visits/$id/pay")({
  server: {
    handlers: apiHandlers(
      // Opens a card payment page for one visit. The amount is read from the visit on the server.
      apiPost({
        name: "startVisitPayment",
        input: z.object({ id: z.uuid() }),
        output: z.object({ url: z.string() }),
        handler: async ({ input, supabase, userId }) => {
          const customer = await requireCustomer(supabase, userId);
          const visit = await oneVisit(supabase, customer.id, input.id);
          if (!visit.canPay) throw apiError(409, "This visit does not need a payment");
          const { data, error } = await supabase.functions.invoke("create-payment", {
            body: { appointmentId: visit.id, serviceName: visit.services, stylistName: visit.stylistName, returnTo: "app" },
          });
          const url = (data as { url?: unknown } | null)?.url;
          if (error || typeof url !== "string") {
            console.error("[api] startVisitPayment: the payment page could not be created", error);
            throw apiError(502, "The payment page could not be opened");
          }
          return { url };
        },
      }),
    ),
  },
});
