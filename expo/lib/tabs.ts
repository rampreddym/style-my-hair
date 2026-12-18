import { palette } from "./theme";

// One list for the phone's native tab bar and Quick view's bar.
export const tabs = [
  { name: "index", title: "Today", sf: { default: "calendar", selected: "calendar" }, md: "calendar_today", web: "calendar_today" },
  { name: "looks", title: "Looks", sf: { default: "sparkles", selected: "sparkles" }, md: "auto_awesome", web: "auto_awesome" },
  { name: "stylists", title: "Stylists", sf: { default: "scissors", selected: "scissors" }, md: "content_cut", web: "content_cut" },
  { name: "visits", title: "Visits", sf: { default: "clock", selected: "clock.fill" }, md: "schedule", web: "schedule" },
] as const;

export const accent = palette.dark.primary;
export const accentTint = palette.dark.secondary;
