// What the phone app sends and receives. Installed builds depend on these shapes: add fields, never rename them.
import { z } from "zod/v4";

const When = z.iso.datetime({ offset: true });

export const Me = z.object({
  email: z.string().nullable(),
  name: z.string().nullable(),
  role: z.enum(["customer", "stylist"]).nullable(),
  // True once the account has the customer profile that visits are booked under.
  hasProfile: z.boolean(),
});

export const Service = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  minutes: z.number(),
  price: z.number(),
});

export const StylistSummary = z.object({
  id: z.string(),
  name: z.string(),
  studio: z.string().nullable(),
  address: z.string().nullable(),
  crafts: z.array(z.string()),
  photoUrl: z.string().nullable(),
  rating: z.number().nullable(),
  reviewCount: z.number(),
  miles: z.number().nullable(),
  fromPrice: z.number().nullable(),
});

export const StylistDetail = StylistSummary.extend({
  about: z.string().nullable(),
  yearsExperience: z.number().nullable(),
  services: z.array(Service),
  photos: z.array(z.object({ id: z.string(), url: z.string() })),
  // Opening hours on the stylist's wall clock: day 0 is Sunday, times are "HH:MM".
  hours: z.array(z.object({ day: z.number(), opens: z.string(), closes: z.string() })),
  // Times already taken, without who took them.
  busy: z.array(z.object({ startsAt: When, minutes: z.number() })),
});

export const Visit = z.object({
  id: z.string(),
  startsAt: When,
  status: z.string(),
  stylistId: z.string(),
  stylistName: z.string(),
  studio: z.string().nullable(),
  address: z.string().nullable(),
  services: z.string(),
  minutes: z.number(),
  price: z.number(),
  tip: z.number(),
  total: z.number(),
  payment: z.enum(["paid", "processing", "due"]),
  canPay: z.boolean(),
  canCancel: z.boolean(),
});

export const BookVisitInput = z.object({
  stylistId: z.uuid(),
  serviceIds: z.array(z.uuid()).min(1).max(8),
  startsAt: When,
  tip: z.number().min(0).max(2000).optional(),
  payNow: z.boolean(),
});
