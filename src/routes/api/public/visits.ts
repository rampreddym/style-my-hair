import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { BookVisitInput, Visit } from "@/lib/api-schemas/mirra";
import { listedStylists, oneVisit, ownCustomer, requireCustomer, visitsFor } from "@/lib/mirra-api.server";

export const Route = createFileRoute("/api/public/visits")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listVisits",
        output: z.object({ visits: z.array(Visit) }),
        handler: async ({ supabase, userId }) => {
          const customer = await ownCustomer(supabase, userId);
          return { visits: customer ? await visitsFor(supabase, customer.id) : [] };
        },
      }),
      apiPost({
        name: "bookVisit",
        input: BookVisitInput,
        output: Visit,
        handler: async ({ input, supabase, userId }) => {
          const customer = await requireCustomer(supabase, userId);
          const [stylist] = await listedStylists(supabase, [input.stylistId]);
          if (!stylist) throw apiError(404, "Stylist not found");

          const serviceIds = [...new Set(input.serviceIds)];
          const { data: services, error } = await supabase
            .from("stylist_services")
            .select("id, name, duration_minutes, price")
            .eq("stylist_id", input.stylistId)
            .in("id", serviceIds);
          if (error) throw error;
          if (services.length !== serviceIds.length) throw apiError(400, "A chosen service is no longer offered");
          // Keep the order the person chose them in: the first one is the visit's main service.
          const chosen = serviceIds.map((id) => services.find((s) => s.id === id)).filter((s) => s !== undefined);
          const first = chosen[0];
          if (!first) throw apiError(400, "Choose a service");

          // The price comes from the stylist's own list, never from the phone.
          const price = chosen.reduce((sum, s) => sum + Number(s.price), 0);
          const minutes = chosen.reduce((sum, s) => sum + s.duration_minutes, 0);
          const start = new Date(input.startsAt).getTime();
          if (start <= Date.now()) throw apiError(400, "Choose a time in the future");
          const tip = Math.round((input.tip ?? 0) * 100) / 100;
          if (tip > price * 2) throw apiError(400, "That tip is more than twice the price");

          const { data: busy, error: busyError } = await supabase.rpc("get_stylist_busy_times", { _stylist_id: input.stylistId });
          if (busyError) throw busyError;
          const end = start + minutes * 60_000;
          const taken = busy.some((b) => {
            const from = new Date(b.starts_at).getTime();
            return start < from + b.duration_minutes * 60_000 && end > from;
          });
          if (taken) throw apiError(409, "That time was just taken");

          const { data: created, error: failed } = await supabase
            .from("appointments")
            .insert({
              customer_id: customer.id,
              stylist_id: input.stylistId,
              service_id: first.id,
              appointment_date: new Date(start).toISOString(),
              price,
              tip_amount: tip,
              status: "pending",
              payment_status: input.payNow ? "pending" : "pay_later",
              stylist_notes: chosen.length > 1 ? `Services: ${chosen.map((s) => s.name).join(", ")}` : null,
            })
            .select("id")
            .single();
          if (failed) throw failed;

          // The booking text is a courtesy: the visit stands even when it cannot be sent.
          await supabase.functions.invoke("send-booking-sms", { body: { appointmentId: created.id } }).catch(() => undefined);
          return oneVisit(supabase, customer.id, created.id);
        },
      }),
    ),
  },
});
