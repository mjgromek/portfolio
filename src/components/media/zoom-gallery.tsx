"use client";

import Image from "next/image";
import { useRef, useState } from "react";

export type ZoomImage = { src: string; alt: string; width: number; height: number };

/**
 * Grid of thumbnails; click or Enter opens the full image in a native <dialog>
 * (focus trap, Escape and focus return come from the platform). Opens with a quick opacity fade only.
 */
export function ZoomGallery({ images, className = "", sizes = "(min-width: 768px) 50vw, 100vw" }: { images: ZoomImage[]; className?: string; sizes?: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<ZoomImage | null>(null);

  const open = (img: ZoomImage) => {
    setActive(img);
    dialogRef.current?.showModal(); // native: focus returns to the invoker on close
  };

  return (
    <>
      <ul className={`grid gap-4 md:grid-cols-2 ${className}`}>
        {images.map((img) => (
          <li key={img.src}>
            <button
              type="button"
              onClick={() => open(img)}
              aria-label={`Enlarge: ${img.alt}`}
              className="block w-full cursor-zoom-in overflow-hidden rounded-lg border border-white/10 transition-[border-color] duration-[var(--dur-fast,180ms)] hover:border-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Image src={img.src} alt={img.alt} width={img.width} height={img.height} sizes={sizes} className="h-auto w-full" />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialogRef}
        onClose={() => setActive(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
        aria-label={active?.alt ?? "Enlarged image"}
        className="m-auto max-h-[92vh] max-w-[min(96vw,1600px)] bg-transparent p-0 backdrop:bg-black/80 open:animate-[zoom-fade_var(--dur-base,240ms)_ease-out] motion-reduce:open:animate-none"
      >
        {active && (
          <div className="relative">
            <Image src={active.src} alt={active.alt} width={active.width} height={active.height} sizes="96vw" className="h-auto max-h-[92vh] w-auto rounded-lg object-contain" />
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="absolute right-3 top-3 rounded-md border border-white/15 bg-black/70 px-3 py-1.5 text-sm text-white focus-visible:outline-2 focus-visible:outline-white"
            >
              Close
            </button>
          </div>
        )}
      </dialog>
      <style>{`@keyframes zoom-fade{from{opacity:0}to{opacity:1}}`}</style>
    </>
  );
}
