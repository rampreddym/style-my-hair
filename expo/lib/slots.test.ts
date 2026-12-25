import { describe, expect, test } from "bun:test";

import { openSlots, tipFor, type Hours } from "./slots";

const weekdays: Hours[] = [1, 2, 3, 4, 5].map((day) => ({ day, opens: "09:00", closes: "18:00" }));
// Monday 4 January 2027, on the machine's own clock.
const monday = new Date(2027, 0, 4, 0, 0, 0);
const longBefore = new Date(2027, 0, 1, 8, 0, 0);
const clock = (d: Date) => `${d.getHours()}:${d.getMinutes() < 10 ? "0" : ""}${d.getMinutes()}`;

describe("openSlots", () => {
  test("offers every half hour from opening that still ends by closing", () => {
    const slots = openSlots(monday, weekdays, [], 60, longBefore).map(clock);
    expect(slots[0]).toBe("9:00");
    expect(slots[1]).toBe("9:30");
    expect(slots.at(-1)).toBe("17:00");
    expect(slots).toHaveLength(17);
  });

  test("a longer visit loses the late starts that would run past closing", () => {
    expect(openSlots(monday, weekdays, [], 150, longBefore).map(clock).at(-1)).toBe("15:30");
  });

  test("leaves out starts that overlap a visit already booked", () => {
    const busy = [{ startsAt: new Date(2027, 0, 4, 10, 0).toISOString(), minutes: 60 }];
    const slots = openSlots(monday, weekdays, busy, 60, longBefore).map(clock);
    expect(slots).not.toContain("9:30");
    expect(slots).not.toContain("10:00");
    expect(slots).not.toContain("10:30");
    expect(slots).toContain("9:00");
    expect(slots).toContain("11:00");
  });

  test("offers nothing on a day the stylist is closed", () => {
    expect(openSlots(new Date(2027, 0, 3), weekdays, [], 60, longBefore)).toHaveLength(0);
  });

  test("today starts at the next full hour", () => {
    const now = new Date(2027, 0, 4, 13, 20);
    expect(openSlots(monday, weekdays, [], 60, now).map(clock)[0]).toBe("14:00");
  });

  test("offers nothing once today's hours are over", () => {
    expect(openSlots(monday, weekdays, [], 60, new Date(2027, 0, 4, 18, 5))).toHaveLength(0);
  });
});

describe("tipFor", () => {
  test("15, 20 and 25 percent of the price", () => {
    expect(tipFor(80, 15)).toBe(12);
    expect(tipFor(80, 20)).toBe(16);
    expect(tipFor(35, 25)).toBe(8.75);
  });
});
