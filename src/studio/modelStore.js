// The model library = the sets that ship with Studio (BUILTIN_SETS, photos in
// public/) + the sets staff saved, stored in the backend's database
// (GET/POST/DELETE /api/v2/admin/studio/model-sets) with photos on Cloudinary.
import { admin, uploadImage } from "../dashboard/api";

/**
 * @typedef {object} ModelSet
 * @property {string} id
 * @property {string} name
 * @property {"Men"|"Women"} gender
 * @property {"Generated"|"Uploaded"} source
 * @property {string[]} angles   the set's photo ids, in order (see shots.js)
 * @property {Record<string,string>} photos  photo id → image URL
 * @property {Record<string,string>} [labels]  names for photos that aren't a standard view
 * @property {Record<string,Record<string,number>>} [prints]  photo id → boxes per slot ({ FR: 2, BK: 1 })
 * @property {string[]} boxes    angles whose print box is already saved
 * @property {boolean} [builtin] ships with Studio; can't be deleted
 */

/**
 * Pre-loaded model sets: photos in public/studio/models/<set id>/ (1200×1500,
 * 4:5). To add one, drop its photos in a new folder and add an entry here.
 *
 * Each shot is one photo:
 *   id      a standard view ("front", "front_45", "side", "back", "rear_45",
 *           "closeup") or a name of your own ("collage")
 *   label   what Studio calls it; defaults to the standard view's name
 *   prints  how many print boxes of each slot it takes, e.g. { FR: 2, BK: 1 };
 *           defaults to the standard view's (front: FR + LP, back: BK, side: none)
 */
const photo = (id, file, ext = "webp") => `/studio/models/${id}/${file}.${ext}`;

/** A built-in set from its list of shots. */
const defineSet = ({ shots, ...set }) => ({
  source: "Generated",
  builtin: true,
  boxes: [],
  ...set,
  angles: shots.map((s) => s.id),
  photos: Object.fromEntries(shots.map((s) => [s.id, s.src])),
  labels: Object.fromEntries(shots.filter((s) => s.label).map((s) => [s.id, s.label])),
  prints: Object.fromEntries(shots.filter((s) => s.prints).map((s) => [s.id, s.prints])),
});

export const BUILTIN_SETS = [
  defineSet({
    id: "men-01",
    name: "Men 01 · studio grey",
    gender: "Men",
    // no straight front shot yet: drop front.webp in the folder and add it here
    shots: [
      { id: "front_45", src: photo("men-01", "front-45") },
      { id: "side", src: photo("men-01", "side") },
      { id: "back", src: photo("men-01", "back") },
      { id: "rear_45", src: photo("men-01", "rear-45") },
      { id: "closeup", src: photo("men-01", "closeup") },
    ],
  }),
  defineSet({
    id: "men-02",
    name: "Men 02 · oversized",
    gender: "Men",
    shots: [
      { id: "front", src: photo("men-02", "front", "jpg") },
      { id: "front_45", label: "Seated", src: photo("men-02", "front-45", "jpg") },
      { id: "back", src: photo("men-02", "back", "jpg") },
      { id: "front_back", label: "Front + back", src: photo("men-02", "front-back", "jpg"), prints: { FR: 1, BK: 1 } },
      // the model and the flat lay both show the front print
      { id: "collage", label: "Collage", src: photo("men-02", "collage", "jpg"), prints: { FR: 2, BK: 2 } },
    ],
  }),
  defineSet({
    id: "unisex-01",
    name: "Unisex 01 · green oversized",
    gender: "Unisex",
    shots: [
      { id: "front", src: photo("unisex-01", "front", "jpg") },
      { id: "full_length", label: "Full length", src: photo("unisex-01", "full-length", "jpg"), prints: { FR: 1, LP: 1 } },
      { id: "front_2", label: "Front · him", src: photo("unisex-01", "front-2", "jpg"), prints: { FR: 1, LP: 1 } },
      { id: "back", src: photo("unisex-01", "back", "jpg") },
      { id: "back_2", label: "Back · him", src: photo("unisex-01", "back-2", "jpg"), prints: { BK: 1 } },
      // her front and his back
      { id: "front_back", label: "Front + back", src: photo("unisex-01", "front-back", "jpg"), prints: { LP: 1, BK: 1 } },
      { id: "front_back_2", label: "Front + back 2", src: photo("unisex-01", "front-back-2", "jpg"), prints: { LP: 1, BK: 1 } },
    ],
  }),
];

export const fetchModelSets = async () => (await admin.get("/studio/model-sets")).items ?? [];
export const deleteModelSet = (id) => admin.delete(`/studio/model-sets/${id}`);

/** Every photo the library shows is 1200×1500 (4:5), cropped to the centre. */
const W = 1200;
const H = 1500;
export const toLibraryPhoto = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.max(W / img.width, H / img.height);
      const sw = W / scale;
      const sh = H / scale;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      canvas.getContext("2d").drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 0, 0, W, H);
      URL.revokeObjectURL(url);
      canvas.toBlob(
        (blob) => {
          if (!blob) return reject(new Error(`${file.name}: could not be prepared`));
          // browsers without a WebP encoder hand back PNG; name the file to match
          const ext = blob.type === "image/png" ? "png" : "webp";
          resolve(new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.${ext}`, { type: blob.type || "image/webp" }));
        },
        "image/webp",
        0.86,
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`${file.name}: not an image Studio can read`));
    };
    img.src = url;
  });

/**
 * Uploads each photo to Cloudinary, then saves the set.
 * @param {{ name: string, gender: string, source: string, photos: Array<{ angle: string, file: File, label?: string, prints?: Record<string, number> }> }} set
 *   `angle` is the photo's id; `label` and `prints` as in BUILTIN_SETS
 * @param {(done: number, total: number) => void} [onProgress]
 */
export const createModelSet = async ({ name, gender, source, photos }, onProgress = () => {}) => {
  const urls = {};
  const labels = {};
  const prints = {};
  let done = 0;
  onProgress(0, photos.length);
  for (const { angle, file, label, prints: counts } of photos) {
    urls[angle] = await uploadImage(await toLibraryPhoto(file), { scope: "studio-model", name });
    if (label) labels[angle] = label;
    if (counts) prints[angle] = counts;
    onProgress(++done, photos.length);
  }
  return admin.post("/studio/model-sets", { name, gender, source, angles: Object.keys(urls), photos: urls, labels, prints });
};
