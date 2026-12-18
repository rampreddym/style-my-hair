import { createFileRoute } from "@tanstack/react-router";
import CustomerBookingDetails from "@/pages/customer/CustomerBookingDetails";

export const Route = createFileRoute("/customer/booking/$stylistId")({
  component: CustomerBookingDetails,
});
