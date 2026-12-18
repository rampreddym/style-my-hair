import { createFileRoute } from "@tanstack/react-router";
import StylistProfile from "@/pages/stylist/StylistProfile";

export const Route = createFileRoute("/stylist/profile")({
  component: StylistProfile,
});
