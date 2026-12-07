"use client";

import { useEffect, useRef } from "react";

type ParallaxBackgroundProps = {
  imageUrl: string;
};

export function ParallaxBackground({ imageUrl }: ParallaxBackgroundProps) {
  const layerRef = useRef<HTMLDivElement>(null);
  const atmosphereRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const atmosphere = atmosphereRef.current;
    if (!layer || !atmosphere || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const update = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const top = layer.parentElement?.parentElement?.getBoundingClientRect().top ?? 0;
        const mobile = window.matchMedia("(max-width: 640px)").matches;
        const limit = mobile ? 24 : 56;
        const offset = Math.max(-limit, Math.min(limit, -top * (mobile ? 0.08 : 0.1)));
        layer.style.transform = `translate3d(0, ${offset}px, 0) scale(1.12)`;
        atmosphere.style.transform = `translate3d(0, ${-offset * 0.45}px, 0)`;
      });
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <>
      <div
        ref={layerRef}
        aria-hidden="true"
        className="absolute -inset-y-12 inset-x-0 will-change-transform"
        style={{
          backgroundImage: `url("${imageUrl}")`,
          backgroundPosition: "center 55%",
          backgroundRepeat: "no-repeat",
          backgroundSize: "cover",
          transform: "translate3d(0, 0, 0) scale(1.12)",
        }}
      />
      <div
        ref={atmosphereRef}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-y-8 inset-x-0 will-change-transform"
        style={{
          backgroundImage: "radial-gradient(ellipse at 74% 40%, rgba(166,198,161,.14), transparent 36%), radial-gradient(ellipse at 90% 78%, rgba(111,159,114,.12), transparent 28%)",
          transform: "translate3d(0, 0, 0)",
        }}
      />
    </>
  );
}
