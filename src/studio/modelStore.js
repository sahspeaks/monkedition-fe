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
  defineSet({
    id: "unisex-model-1",
    name: "Unisex Model 1 · studio pair",
    gender: "Unisex",
    shots: [
      { id: "front", label: "Front · him", src: photo("unisex-model-1", "front", "jpg") },
      { id: "back", label: "Back · him", src: photo("unisex-model-1", "back", "jpg") },
      { id: "full_length", label: "Full length", src: photo("unisex-model-1", "full-length", "jpg"), prints: { FR: 1, LP: 1 } },
      { id: "front_her", label: "Front · her", src: photo("unisex-model-1", "front-her", "jpg"), prints: { FR: 1, LP: 1 } },
      { id: "back_her", label: "Back · her", src: photo("unisex-model-1", "back-her", "jpg"), prints: { BK: 1 } },
      // couples: one facing front (pocket print), one facing back
      { id: "front_back", label: "His front + her back", src: photo("unisex-model-1", "front-back", "jpg"), prints: { LP: 1, BK: 1 } },
      { id: "front_back_2", label: "Her front + his back", src: photo("unisex-model-1", "front-back-2", "jpg"), prints: { LP: 1, BK: 1 } },
      { id: "seated", label: "Seated + her back", src: photo("unisex-model-1", "seated-front-back", "jpg"), prints: { LP: 1, BK: 1 } },
    ],
  }),
  defineSet({
    id: "unisex-model-2",
    name: "Unisex Model 2 · studio white",
    gender: "Unisex",
    shots: [
      { id: "front", label: "Front · her", src: photo("unisex-model-2", "front", "jpg") },
      { id: "front_2", label: "Front · her 2", src: photo("unisex-model-2", "front-2", "jpg"), prints: { FR: 1, LP: 1 } },
      { id: "full_length", label: "Full length · her", src: photo("unisex-model-2", "full-length", "jpg"), prints: { FR: 1, LP: 1 } },
      { id: "back", label: "Back · her", src: photo("unisex-model-2", "back", "jpg") },
      { id: "front_him", label: "Front · him", src: photo("unisex-model-2", "front-him", "jpg"), prints: { FR: 1, LP: 1 } },
      { id: "full_length_him", label: "Full length · him", src: photo("unisex-model-2", "full-length-him", "jpg"), prints: { FR: 1, LP: 1 } },
      { id: "front_back", label: "Her front + his back", src: photo("unisex-model-2", "front-back", "jpg"), prints: { LP: 1, BK: 1 } },
      { id: "front_back_2", label: "Her front + his back 2", src: photo("unisex-model-2", "front-back-2", "jpg"), prints: { LP: 1, BK: 1 } },
    ],
  }),
  defineSet({
    id: "unisex-model-3",
    name: "Unisex Model 3 · studio beige",
    gender: "Unisex",
    shots: [
      { id: "front", label: "Front · him", src: photo("unisex-model-3", "front", "jpg") },
      { id: "back", label: "Back · him", src: photo("unisex-model-3", "back", "jpg") },
      { id: "full_length", label: "Full length · him", src: photo("unisex-model-3", "full-length", "jpg"), prints: { FR: 1, LP: 1 } },
      { id: "front_her", label: "Front · her", src: photo("unisex-model-3", "front-her", "jpg"), prints: { FR: 1, LP: 1 } },
      { id: "front_her_2", label: "Front · her 2", src: photo("unisex-model-3", "front-her-2", "jpg"), prints: { FR: 1, LP: 1 } },
      { id: "back_her", label: "Back · her", src: photo("unisex-model-3", "back-her", "jpg"), prints: { BK: 1 } },
      { id: "front_back", label: "His front + her back", src: photo("unisex-model-3", "front-back", "jpg"), prints: { LP: 1, BK: 1 } },
      { id: "front_back_2", label: "Her front + his back", src: photo("unisex-model-3", "front-back-2", "jpg"), prints: { LP: 1, BK: 1 } },
      { id: "front_back_3", label: "His front + her back 2", src: photo("unisex-model-3", "front-back-3", "jpg"), prints: { LP: 1, BK: 1 } },
      { id: "seated", label: "Seated + her back", src: photo("unisex-model-3", "seated-front-back", "jpg"), prints: { LP: 1, BK: 1 } },
    ],
  }),
  defineSet({
    id: "unisex-model-4",
    name: "Unisex Model 4 · street pair",
    gender: "Unisex",
    shots: [
      { id: "front", label: "Front · him", src: photo("unisex-model-4", "front", "jpg") },
      { id: "full_length", label: "Full length · him", src: photo("unisex-model-4", "full-length", "jpg"), prints: { FR: 1, LP: 1 } },
      { id: "front_her", label: "Front · her", src: photo("unisex-model-4", "front-her", "jpg"), prints: { FR: 1, LP: 1 } },
      { id: "back", label: "Back · her", src: photo("unisex-model-4", "back-her", "jpg") },
      { id: "both_front", label: "Both front", src: photo("unisex-model-4", "both-front", "jpg"), prints: { LP: 2 } },
      { id: "both_front_2", label: "Both front, seated", src: photo("unisex-model-4", "both-front-2", "jpg"), prints: { LP: 2 } },
      { id: "seated", label: "Seated + her back", src: photo("unisex-model-4", "seated-front-back", "jpg"), prints: { LP: 1, BK: 1 } },
    ],
  }),
  defineSet({
    id: "unisex-model-5",
    name: "Unisex Model 5 · red backdrop",
    gender: "Unisex",
    shots: [
      { id: "front", label: "Front · him", src: photo("unisex-model-5", "front", "jpg") },
      { id: "front_crowd", label: "Front · him, crowd", src: photo("unisex-model-5", "front-crowd", "jpg"), prints: { FR: 1, LP: 1 } },
      { id: "front_her", label: "Front · her", src: photo("unisex-model-5", "front-her", "jpg"), prints: { FR: 1, LP: 1 } },
      { id: "back", label: "Back · her", src: photo("unisex-model-5", "back-her", "jpg") },
      { id: "back_crowd", label: "Back · him, crowd", src: photo("unisex-model-5", "back-crowd", "jpg"), prints: { BK: 1 } },
      { id: "back_close", label: "Back · him, close", src: photo("unisex-model-5", "back-close", "jpg"), prints: { BK: 1 } },
      { id: "both_front", label: "Both front", src: photo("unisex-model-5", "both-front", "jpg"), prints: { LP: 2 } },
      { id: "front_back", label: "Her front + his back", src: photo("unisex-model-5", "front-back", "jpg"), prints: { FR: 1, BK: 1 } },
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
