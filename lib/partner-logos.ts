// Logos drawn with white lettering for dark backgrounds. Shown on a dark
// tile wherever partner logos appear, so the lettering stays visible.
export const DARK_LOGOS = new Set([
  "/partners/color/reproduction-specialty-group.png",
  "/partners/color/lpres.png",
]);

export const needsDarkTile = (src: string) => DARK_LOGOS.has(src);
