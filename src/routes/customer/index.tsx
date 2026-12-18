import { createFileRoute } from "@tanstack/react-router";
import CustomerHome from "@/pages/customer/CustomerHome";

export const Route = createFileRoute("/customer/")({
  component: CustomerHome,
});
