// Duração de cada cena em frames (30 fps)
export const FPS = 30;
export const DURS = {
  city: 180,
  silence: 120,
  boy: 150,
  shout: 120,
  bell: 105,
  gift: 210,
  angry: 150,
  jail: 255,
} as const;
export const TOTAL = Object.values(DURS).reduce((a, b) => a + b, 0);
