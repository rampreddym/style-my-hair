import { createFileRoute } from "@tanstack/react-router";
import StylistServices from "@/pages/stylist/StylistServices";

export const Route = createFileRoute("/stylist/services")({
  component: StylistServices,
});
