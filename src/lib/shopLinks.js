// Links into the shop page for the header, menu and footer. The shop page
// reads everything from the URL (utils/collectionFilters.js), so "all of
// Men" is the first Men fandom route with every Men fandom selected.
import { slugOf } from "../utils/collectionFilters";

const fandomKeys = (gender, items) => items.map((item) => `${slugOf(gender)}:${slugOf(item.name)}`);

const pathFor = (genders, fandoms) => {
  const [gender, fandom] = fandoms[0].split(":");
  const query = new URLSearchParams({ genders: genders.join(","), fandoms: fandoms.join(",") });
  return `/collection/${gender}/${fandom}?${query.toString().replace(/%2C/g, ",").replace(/%3A/g, ":")}`;
};

/** One fandom, e.g. Men › Anime Verse. */
export const fandomPath = (gender, item) => `/collection/${slugOf(gender)}/${slugOf(item.name)}`;

/** Every fandom under one gender, or null while categories load. */
export const genderPath = (collections, gender) => {
  const items = collections?.[gender] ?? [];
  return items.length ? pathFor([slugOf(gender)], fandomKeys(gender, items)) : null;
};

/** The whole shop, or null while categories load. */
export const shopAllPath = (collections) => {
  const genders = Object.keys(collections ?? {}).filter((gender) => collections[gender]?.length);
  if (!genders.length) return null;
  return pathFor(
    genders.map(slugOf),
    genders.flatMap((gender) => fandomKeys(gender, collections[gender])),
  );
};
