// A model set's photos and the print boxes each one takes.
//
// A set lists its photo ids in `angles` with their images in `photos`. An id is
// a standard view ("front", "back"…) or a name of the set's own ("collage").
// `labels` names the set's own photos; `prints` says how many boxes of each
// slot a photo takes ({ FR: 2, BK: 1 }). A photo without `prints` takes what its
// standard view takes, one box per slot, so older sets need no changes.
import { ANGLES, angleLabel } from "./data/sample";

export const SLOT_ORDER = ["FR", "LP", "BK"];
export const SLOT_NAMES = { FR: "Front print", BK: "Back print", LP: "Pocket print" };
export const MAX_SPOTS = 4;

/** The print counts of a standard view. @param {string} angle */
export const standardPrints = (angle) => Object.fromEntries((ANGLES.find((a) => a.key === angle)?.takes ?? []).map((slot) => [slot, 1]));

export const shotLabel = (set, id) => set?.labels?.[id] ?? angleLabel(id);
export const printsOf = (set, id) => set?.prints?.[id] ?? standardPrints(id);

/** Slots the photo takes at all. */
export const slotsOfShot = (set, id) => SLOT_ORDER.filter((slot) => (printsOf(set, id)[slot] ?? 0) > 0);

/**
 * The boxes a photo takes, for the slots the design has (all slots when omitted).
 * @returns {{ slot: string, spot: number }[]}
 */
export const spotsOf = (set, id, slots) =>
  SLOT_ORDER.filter((slot) => !slots || slots.has(slot)).flatMap((slot) =>
    Array.from({ length: printsOf(set, id)[slot] ?? 0 }, (_, i) => ({ slot, spot: i + 1 })),
  );

/** "FR", or "FR 2" for a photo's second front box. */
export const spotName = (slot, spot, count = 1) => (count > 1 ? `${slot} ${spot}` : slot);

// The sets Studio knows, so the step checks (which see only the draft) can
// read each photo's boxes. StudioApp keeps this up to date.
const known = new Map();
let complete = false; // false until the saved sets have loaded
export const rememberSets = (sets, loaded = true) => {
  known.clear();
  sets.forEach((set) => known.set(set.id, set));
  complete = loaded;
};
export const knownSet = (id) => known.get(id);
/** A set a draft chose that has since been removed (only known once the library has loaded). */
export const isGoneSet = (id) => complete && !known.has(id);
