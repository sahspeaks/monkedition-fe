import { useEffect, useState } from "react";
import { getFeaturedProducts } from "../api/catalog";

// One of the shop's own product photos, for page backdrops (log in, about,
// contact). Loaded once per visit; null until it arrives or if it fails.
let request = null;
const load = (index) => {
  request ??= getFeaturedProducts().catch(() => []);
  return request.then((items) => {
    const photos = items.map((item) => item.image).filter(Boolean);
    return photos.length ? photos[index % photos.length] : null;
  });
};

export default function useBrandPhoto(index = 0) {
  const [photo, setPhoto] = useState(null);
  useEffect(() => {
    let live = true;
    load(index).then((src) => live && setPhoto(src));
    return () => {
      live = false;
    };
  }, [index]);
  return photo;
}
