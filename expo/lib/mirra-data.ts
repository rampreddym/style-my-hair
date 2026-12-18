

export type Look = { id: string; name: string; length: string; note: string; upkeep: string; image: number };

export const looks: Look[] = [
  { id: "lob", name: "Lob", length: "Shoulder", note: "A long bob that sits on the collarbone and moves when you do.", upkeep: "Trim every 8 weeks", image: require("../assets/looks/lob.jpg") },
  { id: "layers", name: "Long layers", length: "Long", note: "Weight comes off the ends so the length swings instead of hanging.", upkeep: "Trim every 10 weeks", image: require("../assets/looks/layers.jpg") },
  { id: "shag", name: "Shag", length: "Mid", note: "Choppy layers and a fringe that looks better a little undone.", upkeep: "Trim every 6 weeks", image: require("../assets/looks/shag.jpg") },
  { id: "bob", name: "Bob", length: "Chin", note: "One clean line at the jaw. Sharp when straight, soft when waved.", upkeep: "Trim every 6 weeks", image: require("../assets/looks/bob.jpg") },
  { id: "pixie-cut", name: "Pixie", length: "Short", note: "Cropped close at the neck with length left on top to play with.", upkeep: "Trim every 4 weeks", image: require("../assets/looks/pixie-cut.jpg") },
  { id: "fade", name: "Fade", length: "Short", note: "Skin at the neckline blending up into length on top.", upkeep: "Touch up every 2 weeks", image: require("../assets/looks/fade.jpg") },
  { id: "taper", name: "Taper", length: "Short", note: "Tidy around the ears and neck, natural everywhere else.", upkeep: "Touch up every 3 weeks", image: require("../assets/looks/taper.jpg") },
  { id: "textured-crop", name: "Textured crop", length: "Short", note: "A short fringe pushed forward with plenty of texture cut in.", upkeep: "Trim every 4 weeks", image: require("../assets/looks/textured-crop.jpg") },
];

export type Service = { name: string; minutes: number; price: number };
export type Stylist = {
  id: string;
  name: string;
  studio: string;
  crafts: string[];
  miles: number;
  about: string;
  looks: string[];
  services: Service[];
};

// Example stylists, shown until the person clears them.
export const exampleStylists: Stylist[] = [
  {
    id: "noor",
    name: "Noor Haddad",
    studio: "Suite 14, Kerrytown",
    crafts: ["Precision bobs", "Lived-in colour"],
    miles: 0.8,
    about: "Twelve years behind the chair. Cuts dry so the line is the one you will wear.",
    looks: ["bob", "lob", "pixie-cut"],
    services: [
      { name: "Cut and finish", minutes: 60, price: 85 },
      { name: "Fringe trim", minutes: 15, price: 20 },
      { name: "Gloss", minutes: 45, price: 70 },
    ],
  },
  {
    id: "delia",
    name: "Delia Okafor",
    studio: "Liberty Street Studio",
    crafts: ["Curls and coils", "Long layers"],
    miles: 1.4,
    about: "Shapes curls where they fall. Brings the diffuser and the patience.",
    looks: ["layers", "shag", "lob"],
    services: [
      { name: "Curl cut", minutes: 75, price: 110 },
      { name: "Wash and set", minutes: 50, price: 60 },
    ],
  },
  {
    id: "marcus",
    name: "Marcus Bell",
    studio: "Packard Barber Room",
    crafts: ["Fades", "Beard work"],
    miles: 2.1,
    about: "Clean fades and straight lines. Walks you through upkeep before you leave.",
    looks: ["fade", "taper", "textured-crop"],
    services: [
      { name: "Fade", minutes: 40, price: 45 },
      { name: "Cut and beard", minutes: 55, price: 60 },
    ],
  },
];

export type Visit = { id: string; stylistId: string; service: string; price: number; at: Date; lookId?: string };

function daysFromNow(days: number, hour: number, minute: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d;
}

export function exampleVisits(): Visit[] {
  return [
    { id: "v-next", stylistId: "noor", service: "Cut and finish", price: 85, at: daysFromNow(4, 10, 30), lookId: "lob" },
    { id: "v-1", stylistId: "noor", service: "Cut and finish", price: 85, at: daysFromNow(-52, 14, 0), lookId: "layers" },
    { id: "v-2", stylistId: "delia", service: "Wash and set", price: 60, at: daysFromNow(-118, 11, 15) },
  ];
}

export function findLook(id: string | undefined): Look | undefined {
  return looks.find((l) => l.id === id);
}

export function findStylist(id: string | undefined): Stylist | undefined {
  return exampleStylists.find((s) => s.id === id);
}

export function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function startingPrice(stylist: Stylist): number {
  // The first service is the stylist's main one; a fringe trim is not what a visit starts at.
  return stylist.services[0]?.price ?? 0;
}
