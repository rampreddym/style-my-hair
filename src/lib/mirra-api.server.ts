// Shared pieces of the phone app's operations. Every query here runs as the caller, so row-level security applies.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { z } from "zod/v4";

import type { Database } from "@/integrations/supabase/types";

import { apiError } from "./api-route";
import type { StylistSummary, Visit } from "./api-schemas/mirra";

type Db = SupabaseClient<Database>;

const STYLIST_COLUMNS =
  "id, name, business_name, bio, specialties, photo_url, years_experience, rating, total_reviews, latitude, longitude, address";

export type StylistRow = {
  id: string | null;
  name: string | null;
  business_name: string | null;
  bio: string | null;
  specialties: string[] | null;
  photo_url: string | null;
  years_experience: number | null;
  rating: number | null;
  total_reviews: number | null;
  latitude: number | null;
  longitude: number | null;
  address: string | null;
};

export function bearer(request: Request): string {
  return (request.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
}

export async function ownCustomer(supabase: Db, userId: string) {
  const { data, error } = await supabase
    .from("customers")
    .select("id, name, email, latitude, longitude")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function requireCustomer(supabase: Db, userId: string) {
  const customer = await ownCustomer(supabase, userId);
  if (!customer) throw apiError(409, "Finish setting up your Mirra profile first");
  return customer;
}

export async function listedStylists(supabase: Db, ids?: string[]): Promise<StylistRow[]> {
  let query = supabase.from("stylists_public").select(STYLIST_COLUMNS).eq("onboarding_completed", true);
  if (ids) query = query.in("id", ids);
  const { data, error } = await query.order("name").limit(300);
  if (error) throw error;
  return data as StylistRow[];
}

function milesBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.sqrt(h));
}

export function toStylistSummary(
  row: StylistRow,
  fromPrice: number | null,
  from: { latitude: number | null; longitude: number | null } | null,
): z.input<typeof StylistSummary> {
  const miles =
    from?.latitude != null && from.longitude != null && row.latitude != null && row.longitude != null
      ? Math.round(milesBetween({ lat: from.latitude, lng: from.longitude }, { lat: row.latitude, lng: row.longitude }) * 10) / 10
      : null;
  return {
    id: row.id ?? "",
    name: row.name ?? "Stylist",
    studio: row.business_name?.trim() || null,
    address: row.address?.trim() || null,
    crafts: (row.specialties ?? []).filter((craft) => craft.trim().length > 0 && craft.length <= 40),
    photoUrl: row.photo_url,
    rating: row.total_reviews && row.rating != null ? Number(row.rating) : null,
    reviewCount: row.total_reviews ?? 0,
    miles,
    fromPrice,
  };
}

const VISIT_COLUMNS =
  "id, appointment_date, status, price, tip_amount, payment_status, stylist_notes, stylist_id, service:stylist_services(name, duration_minutes)";

type VisitRow = {
  id: string;
  appointment_date: string;
  status: string;
  price: number;
  tip_amount: number | null;
  payment_status: string | null;
  stylist_notes: string | null;
  stylist_id: string;
  service: { name: string; duration_minutes: number } | null;
};

function toVisit(row: VisitRow, stylist: StylistRow | undefined): z.input<typeof Visit> {
  const price = Number(row.price) || 0;
  const tip = Number(row.tip_amount) || 0;
  const payment = row.payment_status === "paid" ? "paid" : row.payment_status === "processing" ? "processing" : "due";
  const open = row.status === "pending" || row.status === "confirmed";
  const several = row.stylist_notes?.startsWith("Services: ") ? row.stylist_notes.slice("Services: ".length) : null;
  return {
    id: row.id,
    startsAt: new Date(row.appointment_date).toISOString(),
    status: row.status,
    stylistId: row.stylist_id,
    stylistName: stylist?.name ?? "Your stylist",
    studio: stylist?.business_name?.trim() || null,
    address: stylist?.address?.trim() || null,
    services: several ?? row.service?.name ?? "Visit",
    minutes: row.service?.duration_minutes ?? 30,
    price,
    tip,
    total: Math.round((price + tip) * 100) / 100,
    payment,
    canPay: row.status !== "cancelled" && payment !== "paid",
    canCancel: open && new Date(row.appointment_date).getTime() > Date.now(),
  };
}

export async function visitsFor(supabase: Db, customerId: string, id?: string): Promise<z.input<typeof Visit>[]> {
  let query = supabase.from("appointments").select(VISIT_COLUMNS).eq("customer_id", customerId);
  if (id) query = query.eq("id", id);
  const { data, error } = await query.order("appointment_date", { ascending: false }).order("id").limit(200);
  if (error) throw error;
  const rows = data as unknown as VisitRow[];
  const ids = [...new Set(rows.map((row) => row.stylist_id))];
  const stylists = ids.length > 0 ? await stylistsById(supabase, ids) : new Map<string, StylistRow>();
  return rows.map((row) => toVisit(row, stylists.get(row.stylist_id)));
}

// A past visit keeps its stylist's name even after the stylist stops taking bookings.
async function stylistsById(supabase: Db, ids: string[]): Promise<Map<string, StylistRow>> {
  const { data, error } = await supabase.from("stylists_public").select(STYLIST_COLUMNS).in("id", ids);
  if (error) throw error;
  return new Map((data as StylistRow[]).map((row) => [row.id ?? "", row]));
}

export async function oneVisit(supabase: Db, customerId: string, id: string): Promise<z.input<typeof Visit>> {
  const [visit] = await visitsFor(supabase, customerId, id);
  if (!visit) throw apiError(404, "Visit not found");
  return visit;
}
