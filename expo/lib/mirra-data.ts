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

export function findLook(id: string | undefined): Look | undefined {
  return looks.find((l) => l.id === id);
}

export function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function money(amount: number): string {
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
}

/** A distance as people say it: one decimal nearby, whole miles far away. */
export function miles(distance: number): string {
  return distance >= 100 ? String(Math.round(distance)) : String(distance);
}
