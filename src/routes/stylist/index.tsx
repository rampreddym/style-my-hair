import { createFileRoute } from "@tanstack/react-router";
import StylistHome from "@/pages/stylist/StylistHome";

export const Route = createFileRoute("/stylist/")({
  component: StylistHome,
});
