export interface StopMeta {
  id: number;
  x: number;
  y: number;
  label: string;
  alt: number;
}

export const stops: StopMeta[] = [
  { id: 0, x: 14, y: 86, label: "Base camp", alt: 650 },
];

export const SUMMIT_ALT = 3405;
export const TOTAL_LABEL = "06";
