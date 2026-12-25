// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface BookVisitInput {
  stylistId: string;
  /**
   * @minItems 1
   * @maxItems 8
   */
  serviceIds: string[];
  startsAt: string;
  tip?: number;
  payNow: boolean;
}
export interface BookVisitOutput {
  id: string;
  startsAt: string;
  status: string;
  stylistId: string;
  stylistName: string;
  studio: string | null;
  address: string | null;
  services: string;
  minutes: number;
  price: number;
  tip: number;
  total: number;
  payment: "paid" | "processing" | "due" | "__unknown__";
  canPay: boolean;
  canCancel: boolean;
}
export function bookVisit(input: BookVisitInput): Promise<BookVisitOutput> {
  return api.post<BookVisitOutput>(`/api/public/visits`, input).then((data) => _knownEnums(data, {"props":{"payment":{"enum":["paid","processing","due"]}}}) as BookVisitOutput);
}

export interface CancelVisitInput {
  id: string;
}
export interface CancelVisitOutput {
  id: string;
  startsAt: string;
  status: string;
  stylistId: string;
  stylistName: string;
  studio: string | null;
  address: string | null;
  services: string;
  minutes: number;
  price: number;
  tip: number;
  total: number;
  payment: "paid" | "processing" | "due" | "__unknown__";
  canPay: boolean;
  canCancel: boolean;
}
export function cancelVisit(input: CancelVisitInput): Promise<CancelVisitOutput> {
  const { id, ...rest } = input;
  return api.post<CancelVisitOutput>(`/api/public/visits/${encodeURIComponent(String(id))}/cancel`, rest).then((data) => _knownEnums(data, {"props":{"payment":{"enum":["paid","processing","due"]}}}) as CancelVisitOutput);
}

export interface ConfirmVisitPaymentInput {
  id: string;
}
export interface ConfirmVisitPaymentOutput {
  paid: boolean;
}
export function confirmVisitPayment(input: ConfirmVisitPaymentInput): Promise<ConfirmVisitPaymentOutput> {
  const { id, ...rest } = input;
  return api.post<ConfirmVisitPaymentOutput>(`/api/public/visits/${encodeURIComponent(String(id))}/confirm-payment`, rest);
}

export interface DeleteAccountOutput {
  deleted: boolean;
}
export function deleteAccount(): Promise<DeleteAccountOutput> {
  return api.delete<DeleteAccountOutput>(`/api/public/me`);
}

export interface GetMeOutput {
  email: string | null;
  name: string | null;
  role: ("customer" | "stylist" | "__unknown__") | null;
  hasProfile: boolean;
}
export function getMe(): Promise<GetMeOutput> {
  return api.get<GetMeOutput>(`/api/public/me`).then((data) => _knownEnums(data, {"props":{"role":{"anyOf":{"string":{"enum":["customer","stylist"]}}}}}) as GetMeOutput);
}

export interface GetStylistInput {
  id: string;
}
export interface GetStylistOutput {
  id: string;
  name: string;
  studio: string | null;
  address: string | null;
  crafts: string[];
  photoUrl: string | null;
  rating: number | null;
  reviewCount: number;
  miles: number | null;
  fromPrice: number | null;
  about: string | null;
  yearsExperience: number | null;
  services: {
    id: string;
    name: string;
    description: string | null;
    minutes: number;
    price: number;
  }[];
  photos: {
    id: string;
    url: string;
  }[];
  hours: {
    day: number;
    opens: string;
    closes: string;
  }[];
  busy: {
    startsAt: string;
    minutes: number;
  }[];
}
export function getStylist(input: GetStylistInput): Promise<GetStylistOutput> {
  const { id, ...rest } = input;
  return api.get<GetStylistOutput>(`/api/public/stylists/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface ListStylistsOutput {
  stylists: {
    id: string;
    name: string;
    studio: string | null;
    address: string | null;
    crafts: string[];
    photoUrl: string | null;
    rating: number | null;
    reviewCount: number;
    miles: number | null;
    fromPrice: number | null;
  }[];
}
export function listStylists(): Promise<ListStylistsOutput> {
  return api.get<ListStylistsOutput>(`/api/public/stylists`);
}

export interface ListVisitsOutput {
  visits: {
    id: string;
    startsAt: string;
    status: string;
    stylistId: string;
    stylistName: string;
    studio: string | null;
    address: string | null;
    services: string;
    minutes: number;
    price: number;
    tip: number;
    total: number;
    payment: "paid" | "processing" | "due" | "__unknown__";
    canPay: boolean;
    canCancel: boolean;
  }[];
}
export function listVisits(): Promise<ListVisitsOutput> {
  return api.get<ListVisitsOutput>(`/api/public/visits`).then((data) => _knownEnums(data, {"props":{"visits":{"items":{"props":{"payment":{"enum":["paid","processing","due"]}}}}}}) as ListVisitsOutput);
}

export interface SetUpCustomerOutput {
  email: string | null;
  name: string | null;
  role: ("customer" | "stylist" | "__unknown__") | null;
  hasProfile: boolean;
}
export function setUpCustomer(): Promise<SetUpCustomerOutput> {
  return api.post<SetUpCustomerOutput>(`/api/public/me`).then((data) => _knownEnums(data, {"props":{"role":{"anyOf":{"string":{"enum":["customer","stylist"]}}}}}) as SetUpCustomerOutput);
}

export interface StartVisitPaymentInput {
  id: string;
}
export interface StartVisitPaymentOutput {
  url: string;
}
export function startVisitPayment(input: StartVisitPaymentInput): Promise<StartVisitPaymentOutput> {
  const { id, ...rest } = input;
  return api.post<StartVisitPaymentOutput>(`/api/public/visits/${encodeURIComponent(String(id))}/pay`, rest);
}
