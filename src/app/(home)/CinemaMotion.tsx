"use client";

import { useEffect, useRef } from "react";

const sceneSelector = "[data-cinema-scene]";
const deckSelector = "[data-cinema-deck]";

/** Decorative motion only: no scroll listeners, forced snapping, or hidden content. */
export function CinemaMotion() {
  const lamp = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const light = lamp.current;
    const frame = light?.closest<HTMLElement>(".mast-frame");
    const deck = frame?.closest<HTMLElement>(deckSelector);
    if (!light || !frame || !deck) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const precision = window.matchMedia("(hover: hover) and (pointer: fine)");
    const scenes = Array.from(deck.querySelectorAll<HTMLElement>(sceneSelector));
    let observer: IntersectionObserver | undefined;
    let request: number | undefined;
    let point: { x: number; y: number } | undefined;

    function clearLamp() {
      point = undefined;
      if (request !== undefined) {
        window.cancelAnimationFrame(request);
        request = undefined;
      }
      light?.removeAttribute("data-tracking");
    }

    function placeLamp() {
      request = undefined;
      if (!point || !frame || !light) return;
      const box = frame.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const localX = Math.max(0, Math.min(box.width, point.x - box.left));
      const localY = Math.max(0, Math.min(box.height, point.y - box.top));
      const fromX = box.width * .87;
      const fromY = -6;
      const dx = localX - fromX;
      const dy = localY - fromY;
      light.style.setProperty("--lamp-x", `${localX / box.width * 100}%`);
      light.style.setProperty("--lamp-y", `${localY / box.height * 100}%`);
      light.style.setProperty("--ray-angle", `${Math.atan2(dy, dx)}rad`);
      light.style.setProperty("--ray-length", `${Math.hypot(dx, dy) + 65}px`);
      light.setAttribute("data-tracking", "");
    }

    function track(event: PointerEvent) {
      if (reduced.matches || !precision.matches || event.pointerType === "touch") return;
      point = { x: event.clientX, y: event.clientY };
      if (request === undefined) request = window.requestAnimationFrame(placeLamp);
    }

    function arrive(scene: HTMLElement) {
      if (scene.dataset.cinemaEntered !== undefined) return;
      observer?.unobserve(scene);
      scene.dataset.cinemaEntered = "";
    }

    function handleFocus(event: FocusEvent) {
      const scene = event.target instanceof Element ? event.target.closest<HTMLElement>(sceneSelector) : null;
      if (scene && !reduced.matches) arrive(scene);
    }

    function configureScenes() {
      observer?.disconnect();
      observer = undefined;
      clearLamp();
      if (reduced.matches) {
        for (const scene of scenes) delete scene.dataset.cinemaEntered;
      } else if ("IntersectionObserver" in window) {
        observer = new IntersectionObserver((entries) => {
          for (const entry of entries) if (entry.isIntersecting) arrive(entry.target as HTMLElement);
        }, { rootMargin: "0px 0px -10% 0px", threshold: 0 });
        for (const scene of scenes) if (scene.dataset.cinemaEntered === undefined) observer.observe(scene);
      }
    }

    frame.addEventListener("pointermove", track, { passive: true });
    frame.addEventListener("pointerleave", clearLamp);
    deck.addEventListener("focusin", handleFocus);
    reduced.addEventListener("change", configureScenes);
    precision.addEventListener("change", clearLamp);
    configureScenes();

    return () => {
      observer?.disconnect();
      clearLamp();
      frame.removeEventListener("pointermove", track);
      frame.removeEventListener("pointerleave", clearLamp);
      deck.removeEventListener("focusin", handleFocus);
      reduced.removeEventListener("change", configureScenes);
      precision.removeEventListener("change", clearLamp);
    };
  }, []);

  return <div className="cinema-light" ref={lamp} aria-hidden="true"><i /></div>;
}
