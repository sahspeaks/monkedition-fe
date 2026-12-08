import { useEffect, useState } from "react";

const QUERY = "(hover: hover) and (pointer: fine)";

/** True on devices with a real mouse; false on touch screens. */
export default function useCanHover() {
  const [canHover, setCanHover] = useState(
    () => typeof window !== "undefined" && window.matchMedia(QUERY).matches,
  );
  useEffect(() => {
    const media = window.matchMedia(QUERY);
    const update = () => setCanHover(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return canHover;
}
