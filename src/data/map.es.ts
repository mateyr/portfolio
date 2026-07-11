export const TRAIL_D =
  "M 6 94 C 9 93, 11 90, 14 86 C 22 82, 32 80, 38 72 C 42 63, 32 57, 24 52 C 18 49, 38 49, 52 44 C 62 40, 50 33, 44 26 C 40 21, 56 23, 68 20 C 76 18, 80 14, 84 8";

export interface Waypoint {
  x: number;
  y: number;
  glyph: string;
  label: string;
}

export const waypoints: Waypoint[] = [
  { x: 14, y: 86, glyph: "01", label: "Campo base" },
  { x: 38, y: 72, glyph: "02", label: "Campo 2" },
  { x: 24, y: 52, glyph: "03", label: "Ataque a cumbre" },
  { x: 52, y: 44, glyph: "04", label: "Expediciones" },
  { x: 44, y: 26, glyph: "05", label: "La mochila" },
  { x: 68, y: 20, glyph: "06", label: "Bitácora" },
  { x: 84, y: 8, glyph: "▲", label: "La cumbre" },
];
