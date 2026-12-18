import { createFileRoute } from "@tanstack/react-router";
import CustomerStylistProfile from "@/pages/customer/StylistProfile";

export const Route = createFileRoute("/customer/stylist/$stylistId")({
  component: CustomerStylistProfile,
});
