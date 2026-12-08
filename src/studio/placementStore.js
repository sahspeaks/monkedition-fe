// Saved print boxes: one per model set × photo × slot × spot, shared by every
// product that uses the set (GET/PUT /api/v2/admin/studio/placements). Boxes
// are fractions of the photo: (TL, TR, BR, BL), each [x, y] in 0..1. Spot
// numbers a photo's boxes of one slot (a collage takes FR 1 and FR 2); spot 1
// keeps the key it had before spots existed.
import { admin } from "../dashboard/api";
import { mockupsApi } from "../dashboard/mockups/api";

export const placementKey = (setId, angle, slot, spot = 1) => `${setId}:${angle}:${slot}${spot > 1 ? `:${spot}` : ""}`;

export const DEFAULT_PARAMS = { fold: 0.9, shadow: 1.1, opacity: 0.95, mask: 1 };

export const fetchPlacements = async (setIds) => {
  if (!setIds.length) return [];
  const { items } = await admin.get(`/studio/placements?sets=${encodeURIComponent(setIds.join(","))}`);
  return items ?? [];
};

export const savePlacement = (placement) => admin.put("/studio/placements", placement);

// ---- design files for the live preview ---------------------------------------
// The mockups service composites a design it holds in memory; uploads expire
// after a while, so an id is re-uploaded when the service no longer knows it.
const designIds = new Map(); // file id + content -> mockups design id

const fileFromDataUrl = async (dataUrl, name) => {
  const blob = await (await fetch(dataUrl)).blob();
  return new File([blob], name.replace(/\.[^.]+$/, "") + (blob.type === "image/png" ? ".png" : ".webp"), { type: blob.type });
};

export const designIdFor = async (file, { fresh = false } = {}) => {
  const key = `${file.id}:${file.thumb.length}`;
  if (!fresh && designIds.has(key)) return designIds.get(key);
  const [uploaded] = await mockupsApi.uploadDesigns([await fileFromDataUrl(file.thumb, file.name)]);
  if (!uploaded?.id) throw new Error(uploaded?.error ?? `${file.name}: the preview service couldn't read it`);
  designIds.set(key, uploaded.id);
  return uploaded.id;
};

const designRef = async (file, fresh) => (file.url ? { design_url: file.url } : { design_id: await designIdFor(file, { fresh }) });

/**
 * Renders, re-uploading designs once if the preview service has forgotten them.
 * `others` ([{ file, quad, fit, anchor, params }]) are the photo's other boxes,
 * printed too so the preview shows the whole photo.
 */
export const renderPreview = async ({ file, others = [], ...body }) => {
  const send = async (fresh) => {
    if (!others.length) return mockupsApi.studioRender({ ...body, ...(await designRef(file, fresh)) });
    const { quad, fit, anchor, params, ...photo } = body;
    const all = [{ file, quad, fit, anchor, params }, ...others];
    const prints = await Promise.all(all.map(async ({ file: f, ...p }) => ({ ...p, ...(await designRef(f, fresh)) })));
    return mockupsApi.studioRender({ ...photo, prints });
  };
  try {
    return await send(false);
  } catch (err) {
    if (err?.status !== 404) throw err;
    return send(true);
  }
};
