import * as WebBrowser from "expo-web-browser";

import { confirmVisitPayment, startVisitPayment } from "@/lib/api.gen";

/**
 * Opens the card payment page for a visit and, once the person is back, asks Mirra whether the charge went through.
 * "unfinished" covers a closed page and a payment still on its way: Visits checks again when it is opened.
 */
export async function payForVisit(id: string): Promise<"paid" | "unfinished"> {
  const { url } = await startVisitPayment({ id });
  await WebBrowser.openBrowserAsync(url);
  const { paid } = await confirmVisitPayment({ id });
  return paid ? "paid" : "unfinished";
}
