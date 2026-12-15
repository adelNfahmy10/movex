export interface SneakerTheme {
  bgA: string; bgB: string; bgDeep: string; glow: string; ink: string;
  sub: string; esp: string; gold: string; burnt: string; tip: string;
  pale: string; sh: string; disc: string; keyInk: string; hexS: string;
}

export interface Sneaker {
  id: number;
  colourway: string;
  name: string;
  isNew: boolean;
  source: 'sheet' | 'single';
  imageUrl: string;
  bbox: [number, number, number, number];
  theme: SneakerTheme;
  description: string;
  secondaryDescription: string;
}

export interface BagState {
  count: number;
  subtotal: number;
  freeShipping: boolean;
}
