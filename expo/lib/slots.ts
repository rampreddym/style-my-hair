// Which start times a stylist can still take on one day. Pure dates in, dates out, so it can be tested.

export type Hours = { day: number; opens: string; closes: string };
export type Busy = { startsAt: string; minutes: number };

const STEP_MINUTES = 30;

function at(day: Date, clock: string): Date {
  const [hour = 0, minute = 0] = clock.split(":").map(Number);
  const d = new Date(day);
  d.setHours(hour, minute, 0, 0);
  return d;
}

/**
 * Start times on `day` (any time that day, on the phone's clock) for a visit of `minutes`:
 * every half hour from opening, ending by closing, clear of visits already booked, and today
 * never before the next full hour.
 */
export function openSlots(day: Date, hours: Hours[], busy: Busy[], minutes: number, now: Date): Date[] {
  const open = hours.find((h) => h.day === day.getDay());
  if (!open || minutes <= 0) return [];
  let start = at(day, open.opens);
  const close = at(day, open.closes);
  if (start.toDateString() === now.toDateString() && start < now) {
    start = new Date(now);
    start.setHours(now.getHours() + 1, 0, 0, 0);
  }
  if (close <= now) return [];

  const taken = busy.map((b) => {
    const from = new Date(b.startsAt).getTime();
    return { from, to: from + b.minutes * 60_000 };
  });
  const slots: Date[] = [];
  for (let t = start.getTime(); t + minutes * 60_000 <= close.getTime(); t += STEP_MINUTES * 60_000) {
    const end = t + minutes * 60_000;
    if (!taken.some((b) => t < b.to && end > b.from)) slots.push(new Date(t));
  }
  return slots;
}

/** The next `count` days starting today, each at local midnight. */
export function nextDays(now: Date, count: number): Date[] {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + i);
    return d;
  });
}

/** A tip as a share of the price, in whole cents. */
export function tipFor(price: number, percent: number): number {
  return Math.round(price * percent) / 100;
}
