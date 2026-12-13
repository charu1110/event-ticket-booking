import { useEffect, useState } from "react";
import { categoryStyle } from "../categories";

// An event's photo with a tint in its category colour, so every photo looks like one brand.
// No image (or a broken link) → a block in the category colour with the category name.
// zoomOnHover: the photo zooms gently when the parent card (class "group") is hovered.
export default function EventImage({ event, className = "", zoomOnHover = false }) {
  const style = categoryStyle(event.category);
  const [broken, setBroken] = useState(false);

  // A new URL (e.g. typed in the admin form) gets a fresh chance to load.
  useEffect(() => setBroken(false), [event.imageUrl]);

  if (!event.imageUrl || broken) {
    return (
      <div className={`flex items-center justify-center ${style.solid} ${className}`} role="img" aria-label={`${style.name}: ${event.name}`}>
        <span className="border-y border-current/40 px-1 py-1 text-sm font-bold tracking-[0.25em] uppercase">{style.name}</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-paper-dark ${className}`}>
      <img
        src={event.imageUrl}
        alt={`Photo for ${event.name}`}
        loading="lazy"
        onError={() => setBroken(true)}
        className={`h-full w-full object-cover ${zoomOnHover ? "transition-transform duration-500 group-hover:scale-105" : ""}`}
      />
      {/* "color" blending keeps the photo's light and dark but gives it the category's colour */}
      <div
        className={`pointer-events-none absolute inset-0 opacity-45 mix-blend-color transition-opacity duration-500 ${style.tint} ${zoomOnHover ? "group-hover:opacity-25" : ""}`}
        aria-hidden="true"
      />
    </div>
  );
}
