// The shop's colours (dashboard/colours.js, mirroring the backend) with what
// Studio needs on top: a FABRIC colour to recolour with, and a group.
//
// The shop's hex is a screen swatch (Black #000000); real dyed cotton is never
// that pure, so recolouring uses `fabric`. These are first estimates: match
// them to photos of the real Qikink blanks (the oversized tee's are Qikink's own,
// below). Melange colours are recoloured as
// a flat shade; their speckle can't be simulated.
import { COLOURS } from "../dashboard/colours";

const FABRIC = {
  Bk: "#18181A", Wh: "#F1F0EC", Yl: "#E8C23A", BB: "#AED0DC", SG: "#8E959C", Sb: "#6FB4DE",
  Rb: "#2E375D", Rd: "#872A22", Pu: "#3C2C47", pb: "#2B4146", Ph: "#F2C9A8", or: "#E2672A",
  OG: "#3E3E28", NYI: "#E3E35A", Nb: "#1C252F", MYI: "#A88B3D", Mh: "#8A6F5C", Mnt: "#B3DCD5",
  Mn: "#3C1C1F", LBp: "#DBC4CF", Lv: "#C9C2DA", Jd: "#2E9E7E", Gm: "#B4B6BA", GYI: "#D6A242",
  Fgn: "#2E7D45", Cor: "#A2625D", Cop: "#B8692F", bn: "#4A3326", Cm: "#45474B", BRd: "#9C3329",
  Gn: "#2C4A33", Be: "#D9C9A8", Fl: "#E36B9A",
};

/** Relative luminance 0..1 (sRGB). */
export const luminance = (hex) => {
  const n = parseInt(hex.replace("#", ""), 16);
  const lin = (c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
};

/** Dark garments use the design's dark-tee version by default. */
export const isDarkFabric = (hex) => luminance(hex) < 0.12;

// The oversized tee's colours, in Qikink's order, with Qikink's hex for the
// blank. These lead the palette as their own group.
const OVERSIZED = [
  ["Bk", "#000000"], ["Nb", "#1C252F"], ["Gm", "#B4B6BA"], ["Gn", "#2C4A33"], ["Rb", "#2E375D"],
  ["Rd", "#872A22"], ["Mn", "#3C1C1F"], ["Pu", "#3C2C47"], ["GYI", "#D6A242"], ["pb", "#2B4146"],
  ["OG", "#3E3E28"], ["MYI", "#A88B3D"], ["LBp", "#DBC4CF"], ["Lv", "#C9C2DA"], ["Cor", "#A2625D"],
  ["Mnt", "#B3DCD5"], ["BB", "#AED0DC"], ["OFw", "#E9E8DD"],
];
const OVERSIZED_GROUP = "Oversized T-shirt";
const oversizedHex = new Map(OVERSIZED);
const oversizedRank = (code) => {
  const i = OVERSIZED.findIndex(([c]) => c === code);
  return i < 0 ? OVERSIZED.length : i;
};

const groupOf = (hex) => {
  const l = luminance(hex);
  if (l < 0.12) return "Darks";
  if (l > 0.55) return "Lights";
  return "Mids";
};

// Heathered yarn: the recolour adds a fine speckle a flat colour can't show.
// Grey Melange's fabric (#B4B6BA) sits below its look (#C2C4C7, the shop
// swatch) because studio light on the model photos lifts the lit cloth.
const MELANGE = new Set(["Gm", "Cm"]);

export const PALETTE = COLOURS.map((c) => {
  const oversized = oversizedHex.get(c.code);
  const fabric = oversized ?? FABRIC[c.code] ?? c.hex;
  const texture = MELANGE.has(c.code) ? "melange" : null;
  return { ...c, fabric, texture, group: oversized ? OVERSIZED_GROUP : groupOf(fabric) };
}).sort((a, b) => oversizedRank(a.code) - oversizedRank(b.code));
export const GROUPS = [OVERSIZED_GROUP, "Darks", "Mids", "Lights"];
export const colourOf = (code) => PALETTE.find((c) => c.code === code) ?? null;
/** The recolour texture for a fabric colour ("melange" or null). */
export const textureOfFabric = (hex) => PALETTE.find((c) => c.fabric.toLowerCase() === String(hex).toLowerCase())?.texture ?? null;
