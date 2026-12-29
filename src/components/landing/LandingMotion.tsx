"use client";

import { useEffect, useRef } from "react";

type Card = {
  el: HTMLElement;
  /** Resting tilt, and how far the card drifts as you scroll away: x, y and extra tilt. */
  tilt: number;
  drift: number[];
  /** How far it has been dragged, and how fast it's moving. */
  x: number;
  y: number;
  vx: number;
  vy: number;
  held: boolean;
};

/** 0 when a tall section reaches the top of the screen, 1 when its last screenful does. */
function progress(el: Element) {
  const r = el.getBoundingClientRect();
  return Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
}

/**
 * Moves the landing page. The markup comes from the server; this finds the parts marked with
 * data attributes and updates them directly, so scrolling never makes React re-render.
 */
export default function LandingMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const all = (selector: string) => [...el.querySelectorAll<HTMLElement>(selector)];
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const stop = new AbortController();
    const { signal } = stop;

    const words = all("[data-word]");
    const wordBox = words[0]?.parentElement;
    // Scenes: tall sections whose contents stay put while a step number changes with scrolling.
    const scenes = all("[data-scene]").map((scene) => ({
      scene,
      steps: Number(scene.dataset.scene),
      parts: [...scene.querySelectorAll<HTMLElement>("[data-step]")],
      timed: [...scene.querySelectorAll<HTMLElement>("[data-at]")],
    }));
    const cards: Card[] = all("[data-card]").map((card) => ({
      el: card,
      tilt: Number(card.dataset.tilt),
      drift: (card.dataset.drift ?? "0,0,0").split(",").map(Number),
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      held: false,
    }));

    let frame = 0;
    let last = 0;
    let top = cards.length;
    // Where the mouse is over the page, from -1 to 1, and the smoothed value the cards follow.
    const mouse = { x: 0, y: 0, sx: 0, sy: 0 };

    const toggle = (e: HTMLElement, on: boolean) => e.toggleAttribute("data-on", on);

    function draw(now: number) {
      frame = 0;
      const dt = Math.min(0.032, last ? (now - last) / 1000 : 0.016);
      last = now;
      const still = calm.matches;
      let moving = false;

      const scrolled = still ? 0 : Math.min(1, scrollY / innerHeight);
      const follow = 1 - Math.exp(-dt * 8);
      mouse.sx += (mouse.x - mouse.sx) * follow;
      mouse.sy += (mouse.y - mouse.sy) * follow;
      if (Math.abs(mouse.x - mouse.sx) + Math.abs(mouse.y - mouse.sy) > 0.002) moving = true;

      cards.forEach((c, i) => {
        if (!c.held && (c.x || c.y || c.vx || c.vy)) {
          if (still) c.x = c.y = c.vx = c.vy = 0;
          else {
            // A spring pulls a dropped card back to its place.
            c.vx += (-190 * c.x - 17 * c.vx) * dt;
            c.vy += (-190 * c.y - 17 * c.vy) * dt;
            c.x += c.vx * dt;
            c.y += c.vy * dt;
            if (Math.hypot(c.x, c.y) < 0.3 && Math.hypot(c.vx, c.vy) < 4) c.x = c.y = c.vx = c.vy = 0;
            else moving = true;
          }
        }
        const depth = still ? 0 : 6 + i * 5;
        const [dx, dy, turn] = c.drift;
        const x = c.x + dx * scrolled + mouse.sx * depth;
        const y = c.y + dy * scrolled + mouse.sy * depth;
        const angle = c.tilt + turn * scrolled + (still ? 0 : Math.max(-14, Math.min(14, c.x * 0.05)));
        c.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${angle.toFixed(2)}deg)`;
      });

      if (wordBox) {
        const r = wordBox.getBoundingClientRect();
        const read = (innerHeight * 0.82 - r.top) / (r.height + innerHeight * 0.3);
        words.forEach((w, i) => toggle(w, still || read > i / words.length));
      }

      for (const { scene, steps, parts, timed } of scenes) {
        const p = progress(scene);
        const step = Math.min(steps - 1, Math.floor(p * steps));
        for (const part of parts) {
          const mine = Number(part.dataset.step);
          toggle(part, mine === step);
          part.toggleAttribute("data-past", mine < step);
        }
        for (const t of timed) toggle(t, p >= Number(t.dataset.at));
      }

      if (moving) queue();
      else last = 0;
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    addEventListener("scroll", queue, { passive: true, signal });
    addEventListener("resize", queue, { signal });
    calm.addEventListener("change", queue, { signal });
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
      addEventListener(
        "pointermove",
        (e) => {
          if (calm.matches || scrollY > innerHeight) return;
          mouse.x = (e.clientX / innerWidth) * 2 - 1;
          mouse.y = (e.clientY / innerHeight) * 2 - 1;
          queue();
        },
        { passive: true, signal },
      );
    }

    // Drag a card and let go: it springs back.
    for (const c of cards) {
      let px = 0;
      let py = 0;
      let time = 0;
      c.el.addEventListener(
        "pointerdown",
        (e) => {
          if (e.button !== 0) return;
          c.el.setPointerCapture(e.pointerId);
          c.held = true;
          c.vx = c.vy = 0;
          px = e.clientX;
          py = e.clientY;
          time = e.timeStamp;
          c.el.style.zIndex = String(++top);
          toggle(c.el, true);
        },
        { signal },
      );
      c.el.addEventListener(
        "pointermove",
        (e) => {
          if (!c.held) return;
          const dt = Math.max(1, e.timeStamp - time) / 1000;
          c.vx = c.vx * 0.6 + ((e.clientX - px) / dt) * 0.4;
          c.vy = c.vy * 0.6 + ((e.clientY - py) / dt) * 0.4;
          c.x += e.clientX - px;
          c.y += e.clientY - py;
          px = e.clientX;
          py = e.clientY;
          time = e.timeStamp;
          queue();
        },
        { signal },
      );
      const drop = (e: PointerEvent) => {
        if (!c.held) return;
        c.held = false;
        // If it was held still before letting go, don't throw it.
        if (e.timeStamp - time > 80) c.vx = c.vy = 0;
        toggle(c.el, false);
        queue();
      };
      c.el.addEventListener("pointerup", drop, { signal });
      c.el.addEventListener("pointercancel", drop, { signal });
    }

    queue();
    return () => {
      stop.abort();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={root} className="flex flex-1 flex-col">
      {children}
    </div>
  );
}
