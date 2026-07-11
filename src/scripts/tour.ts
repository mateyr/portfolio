import type { StopMeta } from "../data/stops";

interface TourData {
  stops: StopMeta[];
  summitAlt: number;
  totalLabel: string;
}

export function initTour({ stops, summitAlt, totalLabel }: TourData) {
  const MAX_SEL = stops.length - 1;
  const CURRENT_ACCENT = "#c25a2b";

  const root = document.getElementById("app-root");
  const panelIntro = document.getElementById("panel-intro");
  const counter = document.getElementById("stop-counter");
  const elevBar = document.getElementById("elev-bar");
  const elevText = document.getElementById("elev-text");
  const trailBase = document.getElementById(
    "trail-base",
  ) as SVGPathElement | null;
  const trailProgressEls = document.querySelectorAll<SVGPathElement>(
    "#trail-progress, #trail-progress-mobile",
  );

  const mapOverlay = document.getElementById("map-overlay");
  const langEn = document.getElementById("lang-en") as HTMLAnchorElement | null;
  const langEs = document.getElementById("lang-es") as HTMLAnchorElement | null;

  const DONE_COLOR = "#2f6b5e";

  const stopPanels: HTMLElement[] = [];
  // Waypoints render more than once (desktop map, mobile top bar, mobile
  // overlay) so every collection below is many-elements-per-stop-index, kept
  // in a parallel `*Index` array rather than one-dot-per-stop.
  const dots: HTMLElement[] = [];
  const dotGlyphs: string[] = [];
  const dotIndex: number[] = [];
  const labels: HTMLElement[] = [];
  const labelIndex: number[] = [];
  // -1 is the mobile bar's "back to Managua" dot; it has no panel or label,
  // only a dot, so it rides the same collection loop as the real stops.
  for (let i = -1; i <= MAX_SEL; i++) {
    if (i >= 0) {
      const panel = document.getElementById(`panel-stop-${i}`);
      if (panel) stopPanels.push(panel as HTMLElement);
    }
    document.querySelectorAll(`[data-dot="${i}"]`).forEach((dot) => {
      dots.push(dot as HTMLElement);
      dotGlyphs.push(dot.textContent?.trim() ?? "");
      dotIndex.push(i);
    });
    if (i >= 0) {
      document.querySelectorAll(`[data-label="${i}"]`).forEach((label) => {
        labels.push(label as HTMLElement);
        labelIndex.push(i);
      });
    }
  }

  const ALTS = stops.map((s) => s.alt);

  // Trail fraction for each waypoint: nearest point on the path to its (x, y).
  const COORDS = stops.map((s) => ({ x: s.x, y: s.y }));
  let fracs: number[] | null = null;
  let trailLen = 0;
  if (trailBase) {
    trailLen = trailBase.getTotalLength();
    fracs = COORDS.map((c) => {
      let best = 0;
      let bd = Infinity;
      for (let i = 0; i <= 300; i++) {
        const s = i / 300;
        const pt = trailBase.getPointAtLength(s * trailLen);
        const d = (pt.x - c.x) ** 2 + (pt.y - c.y) ** 2;
        if (d < bd) {
          bd = d;
          best = s;
        }
      }
      return best;
    });
  }

  const stopParam = new URLSearchParams(location.search).get("stop");
  let sel =
    stopParam !== null && Number.isInteger(Number(stopParam))
      ? Math.max(-1, Math.min(MAX_SEL, Number(stopParam)))
      : -1;

  function pad2(n: number) {
    return n < 9 ? "0" + (n + 1) : "" + (n + 1);
  }

  function render() {
    if (panelIntro) panelIntro.classList.toggle("hidden", sel !== -1);
    stopPanels.forEach((p, i) => p.classList.toggle("hidden", sel !== i));

    if (counter) {
      counter.textContent =
        sel < 0 ? `— / ${totalLabel}` : `${pad2(sel)} / ${totalLabel}`;
    }

    const alt = sel < 0 ? 0 : ALTS[sel];
    if (elevText) elevText.textContent = `${alt.toLocaleString("en-US")} m`;
    if (elevBar)
      elevBar.style.height = `${sel < 0 ? 1.5 : (alt / summitAlt) * 100}%`;

    dots.forEach((dot, idx) => {
      const i = dotIndex[idx];
      const isCur = i === sel;
      const done = i >= 0 && sel >= 0 && i < sel;
      dot.textContent = done ? "✓" : dotGlyphs[idx];
      dot.style.background = isCur
        ? CURRENT_ACCENT
        : done
          ? DONE_COLOR
          : "#faf7f0";
      dot.style.color = isCur || done ? "#faf7f0" : "#6f6960";
      dot.style.borderColor = isCur
        ? CURRENT_ACCENT
        : done
          ? DONE_COLOR
          : "#c7bda9";
      dot.style.animation =
        isCur && !dot.classList.contains("mobile-bar-dot")
          ? "waypulse 2s ease-out infinite"
          : "none";
    });
    labels.forEach((label, idx) => {
      const i = labelIndex[idx];
      const isCur = i === sel;
      label.style.color = isCur ? "#23201b" : "#8a8378";
      label.style.fontWeight = isCur ? "700" : "600";
    });

    if (fracs) {
      const frac = sel < 0 ? 0.015 : fracs[sel];
      trailProgressEls.forEach((p) => {
        p.style.strokeDasharray = String(trailLen);
        p.style.strokeDashoffset = String(trailLen * (1 - frac));
      });
    }

    const q = sel >= 0 ? `?stop=${sel}` : "";
    if (langEn) langEn.href = `/${q}`;
    if (langEs) langEs.href = `/es/${q}`;
    history.replaceState(null, "", location.pathname + q);
  }

  function go(next: number) {
    sel = Math.max(-1, Math.min(MAX_SEL, next));
    render();
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") go(sel + 1);
    else if (e.key === "ArrowLeft") go(sel - 1);
  });

  document.getElementById("btn-begin")?.addEventListener("click", () => go(0));
  document.getElementById("wp-start")?.addEventListener("click", () => go(-1));
  document
    .getElementById("map-overlay-start")
    ?.addEventListener("click", () => go(-1));
  document.querySelectorAll("[data-index]").forEach((el) => {
    const i = Number(el.getAttribute("data-index"));
    if (i <= MAX_SEL) el.addEventListener("click", () => go(i));
  });
  document
    .querySelectorAll(".btn-prev-stop")
    .forEach((el) => el.addEventListener("click", () => go(sel - 1)));
  document
    .querySelectorAll(".btn-next-stop")
    .forEach((el) => el.addEventListener("click", () => go(sel + 1)));

  function openMapOverlay() {
    mapOverlay?.classList.remove("hidden");
    mapOverlay?.classList.add("flex");
  }
  function closeMapOverlay() {
    mapOverlay?.classList.add("hidden");
    mapOverlay?.classList.remove("flex");
  }
  document
    .getElementById("btn-open-map")
    ?.addEventListener("click", openMapOverlay);
  document
    .getElementById("map-overlay-close")
    ?.addEventListener("click", closeMapOverlay);
  document
    .querySelectorAll(".map-overlay-wp")
    .forEach((el) => el.addEventListener("click", closeMapOverlay));

  const isMobileQuery = window.matchMedia("(max-width: 767px)");

  let wheelAcc = 0;
  let wheelLock = 0;
  root?.addEventListener(
    "wheel",
    (e) => {
      if (isMobileQuery.matches) return;
      let el = e.target as HTMLElement | null;
      while (el && el !== root) {
        const overflowY = getComputedStyle(el).overflowY;
        if (
          (overflowY === "auto" || overflowY === "scroll") &&
          el.scrollHeight > el.clientHeight + 2
        ) {
          const down = e.deltaY > 0;
          if (
            (down && el.scrollTop + el.clientHeight < el.scrollHeight - 1) ||
            (!down && el.scrollTop > 0)
          )
            return;
        }
        el = el.parentElement;
      }
      e.preventDefault();
      const now = Date.now();
      if (now < wheelLock) return;
      wheelAcc += e.deltaY;
      if (Math.abs(wheelAcc) > 90) {
        go(sel + (wheelAcc > 0 ? -1 : 1));
        wheelAcc = 0;
        wheelLock = now + 400;
      }
    },
    { passive: false },
  );

  render();
  // The Layout's inline <head> script sets this so CSS can show the right
  // panel before this script runs; from here on render() owns visibility.
  delete document.documentElement.dataset.stop;
}
