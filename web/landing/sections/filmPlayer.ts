import { clamp } from "../../../robot/geometry/shapes3d";
import { $, calm, createButton } from "../../shared/dom";
import { name, onLanguage, t } from "../../shared/i18n";
import { CHAPTERS } from "../data/scenes";

/** The film of the robot being built, with chapters. It plays while on screen. */
export function setUpFilm(): void {
  const film = $<HTMLVideoElement>("#film");
  const toggle = $("#play");
  const chapters = $("#chapters");
  let paused = calm;

  const play = () => {
    paused = false;
    void film.play();
  };

  for (const chapter of CHAPTERS) {
    const button = createButton();
    button.onclick = () => {
      film.currentTime = chapter.at;
      play();
    };
    chapters.append(button);
  }

  const markProgress = () => {
    const time = film.currentTime;
    const current = CHAPTERS.reduce(
      (found, chapter, i) => (time >= chapter.at - 0.05 ? i : found),
      0,
    );
    [...chapters.children].forEach((button, i) => {
      if (i === current) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
      const end = CHAPTERS[i + 1]?.at ?? film.duration;
      const ratio = clamp((time - CHAPTERS[i].at) / (end - CHAPTERS[i].at));
      const done = i < current ? "1" : i > current ? "0" : String(ratio);
      (button as HTMLElement).style.setProperty("--done", done);
    });
  };
  const label = () => {
    toggle.classList.toggle("playing", !film.paused);
    toggle.setAttribute("aria-label", t(film.paused ? "playFilm" : "pauseFilm"));
  };

  film.ontimeupdate = film.onseeked = markProgress;
  film.onplay = film.onpause = label;
  toggle.onclick = () => {
    if (film.paused) {
      play();
    } else {
      paused = true;
      film.pause();
    }
  };
  onLanguage(() => {
    [...chapters.children].forEach((button, i) => (button.textContent = name(CHAPTERS[i].name)));
    label();
  });
  markProgress();

  new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting && !paused) {
        void film.play().catch(() => {
          // The browser may ask for a click first.
        });
      } else {
        film.pause();
      }
    },
    { threshold: 0.35 },
  ).observe(film);
}
