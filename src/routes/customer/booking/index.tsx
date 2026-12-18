import { createFileRoute } from "@tanstack/react-router";
import CustomerBooking from "@/pages/customer/CustomerBooking";

export const Route = createFileRoute("/customer/booking/")({
  component: CustomerBooking,
});
