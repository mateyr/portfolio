export interface StopMeta {
  id: number;
  x: number;
  y: number;
  label: string;
  alt: number;
}

export const stops: StopMeta[] = [
  { id: 0, x: 14, y: 86, label: "Base camp", alt: 650 },
  { id: 1, x: 38, y: 72, label: "Camp 2", alt: 1200 },
  { id: 2, x: 24, y: 52, label: "Summit push", alt: 2400 },
  { id: 3, x: 52, y: 44, label: "Expeditions", alt: 2800 },
  { id: 4, x: 44, y: 26, label: "The pack", alt: 3000 },
  { id: 5, x: 68, y: 20, label: "Trail log", alt: 3200 },
  { id: 6, x: 84, y: 8, label: "The summit", alt: 3405 },
];

export const SUMMIT_ALT = 3405;
export const TOTAL_LABEL = "07";
