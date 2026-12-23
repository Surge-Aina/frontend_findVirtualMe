import { blockImageSlot } from "./blockImageSrc";

export function BlockImage({ src, alt = "", className }) {
  const slot = blockImageSlot(src);
  if (!slot.show) return null;
  return <img src={slot.src} alt={alt} className={className} />;
}