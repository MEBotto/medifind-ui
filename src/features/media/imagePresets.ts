export const IMAGE_PRESETS = {
  avatar: {
    width: 512,
    height: 512,
    maxBytes: 5 * 1024 * 1024,
    fit: "cover",
    shape: "round",
  },
  product: {
    width: 800,
    height: 800,
    maxBytes: 10 * 1024 * 1024,
    fit: "contain",
    shape: "rect",
  },
  "pharmacy-logo": {
    width: 512,
    height: 512,
    maxBytes: 5 * 1024 * 1024,
    fit: "contain",
    shape: "rect",
  },
  "pharmacy-cover": {
    width: 1280,
    height: 720,
    maxBytes: 10 * 1024 * 1024,
    fit: "cover",
    shape: "rect",
  },
} as const;
export type ImageCategory = keyof typeof IMAGE_PRESETS;
export type ImagePreset = (typeof IMAGE_PRESETS)[ImageCategory];
