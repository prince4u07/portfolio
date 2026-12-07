import { emblemPath, emblemViewBox } from "../lib/emblem";

export default function EmblemMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox={emblemViewBox} className={className} aria-hidden="true">
      <path d={emblemPath} fill="currentColor" />
    </svg>
  );
}
