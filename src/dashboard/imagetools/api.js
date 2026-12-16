// Calls to the image services in monkedition-media (upscale, bg-remove, erase),
// through its gateway: the same address the Mockups tab uses. Staff only, so
// requests go through authFetch for the refresh-on-401 logic.
import { ApiError, authFetch } from "../../api/client";

const ROOT = (import.meta.env.VITE_MOCKUPS_API_URL ?? "").replace(/\/+$/, "");
const BASE = `${ROOT}/api/v1/images`;

const messageOf = async (response) => {
  const detail = (await response.json().catch(() => null))?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map(({ msg }) => msg).join("; ");
  return "Something went wrong. Please try again.";
};

/** POST a form; resolves to { blob, size: "WxH" }. */
const send = async (path, fields) => {
  if (!ROOT) throw new ApiError("Image tools are not set up: add VITE_MOCKUPS_API_URL to the frontend .env.");
  const form = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    if (Array.isArray(value)) form.append(key, value[0], value[1]);
    else form.append(key, value);
  });
  let response;
  try {
    response = await authFetch(`${BASE}${path}`, { method: "POST", body: form });
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError("Can't reach the image services. Check that monkedition-media is running.");
  }
  if (!response.ok) throw new ApiError(await messageOf(response), { status: response.status });
  return { blob: await response.blob(), size: response.headers.get("X-Size") || "" };
};

export const imageToolsApi = {
  /** @param o { scale, mode, denoise, format } */
  upscale: (file, o) => send("/upscale", { file, ...o }),
  /** @param o { model, bg, format } */
  removeBg: (file, o) => send("/remove-bg", { file, ...o }),
  /** @param o { model, bg, scale, mode, denoise, format } */
  removeBgUpscale: (file, o) => send("/remove-bg-upscale", { file, ...o }),
  erase: (file, mask, name) => send("/erase", { file: [file, name], mask: [mask, "mask.png"] }),
};

/** "photo.jpg" + ("-nobg", "png") -> "photo-nobg.png"; keeps the extension when ext is empty. */
export const outputName = (name, suffix, blob) => {
  const stem = name.replace(/\.[^.]+$/, "");
  const ext = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" }[blob?.type] || "png";
  return `${stem}${suffix}.${ext}`;
};
