import { createFileRoute } from "@tanstack/react-router";
import StylistPayments from "@/pages/stylist/StylistPayments";

export const Route = createFileRoute("/stylist/payments")({
  component: StylistPayments,
});
