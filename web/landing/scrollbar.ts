import { $, $$ } from "../shared/dom";

/**
 * The page's own scrollbar: a round thumb with no track, so whatever is behind shows through.
 * The native one is hidden in base.css, only where there is a mouse.
 */
export function setUpScrollbar(): void {
  const root = document.documentElement;
  const bar = document.createElement("div");
  const thumb = document.createElement("i");
  bar.id = "scrollbar";
  bar.setAttribute("aria-hidden", "true");
  bar.append(thumb);
  document.body.append(bar);

  const faces = $("#faces");
  const areas = [...$$(".solid"), faces];
  /** How far the thumb can travel, and the page under it. */
  let room = 0;
  let distance = 0;

  const update = () => {
    distance = Math.max(1, root.scrollHeight - innerHeight);
    const size = Math.max(56, (innerHeight / root.scrollHeight) * bar.clientHeight);
    room = bar.clientHeight - size;
    const top = (scrollY / distance) * room;
    thumb.style.height = `${size}px`;
    thumb.style.translate = `0 ${top}px`;

    // The colour follows the section right behind the thumb, not the one at the top.
    const middle = bar.offsetTop + top + size / 2;
    const under = areas.find((area) => {
      const box = area.getBoundingClientRect();
      return box.top <= middle && box.bottom > middle;
    });
    if (under === faces) bar.dataset.on = faces.classList.contains("inside") ? "dark" : "";
    else if (under) bar.dataset.on = under.dataset.tone === "light" ? "dark" : "white";
    else bar.dataset.on = "";
  };

  let grab: { y: number; scroll: number } | null = null;
  thumb.onpointerdown = (event) => {
    grab = { y: event.clientY, scroll: scrollY };
    thumb.setPointerCapture(event.pointerId);
    event.preventDefault();
  };
  thumb.onpointermove = (event) => {
    if (!grab) return;
    const top = grab.scroll + ((event.clientY - grab.y) / Math.max(1, room)) * distance;
    scrollTo({ top, behavior: "instant" });
  };
  thumb.onlostpointercapture = () => {
    grab = null;
  };
  // A click above or below the thumb moves one screen.
  bar.onpointerdown = (event) => {
    if (event.target !== bar) return;
    const above = event.clientY < thumb.getBoundingClientRect().top;
    scrollBy({ top: (above ? -0.9 : 0.9) * innerHeight });
  };

  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  new ResizeObserver(update).observe(document.body);
}
