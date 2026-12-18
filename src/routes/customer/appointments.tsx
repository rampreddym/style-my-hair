import { createFileRoute } from "@tanstack/react-router";
import CustomerAppointments from "@/pages/customer/CustomerAppointments";

export const Route = createFileRoute("/customer/appointments")({
  component: CustomerAppointments,
});
