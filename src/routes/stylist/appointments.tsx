import { createFileRoute } from "@tanstack/react-router";
import StylistAppointments from "@/pages/stylist/StylistAppointments";

export const Route = createFileRoute("/stylist/appointments")({
  component: StylistAppointments,
});
