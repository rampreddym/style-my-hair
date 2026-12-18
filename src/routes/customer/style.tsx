import { createFileRoute } from "@tanstack/react-router";
import CustomerStyle from "@/pages/customer/CustomerStyle";

export const Route = createFileRoute("/customer/style")({
  component: CustomerStyle,
});
