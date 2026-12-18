import { createFileRoute } from "@tanstack/react-router";
import StylistOnboarding from "@/pages/stylist/StylistOnboarding";

export const Route = createFileRoute("/stylist/onboarding")({
  component: StylistOnboarding,
});
