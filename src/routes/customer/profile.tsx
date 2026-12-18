import { createFileRoute } from "@tanstack/react-router";
import CustomerProfile from "@/pages/customer/CustomerProfile";

export const Route = createFileRoute("/customer/profile")({
  component: CustomerProfile,
});
