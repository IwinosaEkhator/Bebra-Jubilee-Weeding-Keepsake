"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { gallery, photos } from "../src/wedding-content";

export default function ClientExperience() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reducedMotion = matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const abort = new AbortController();
    const { signal } = abort;
    const loader = document.querySelector<HTMLElement>("#loader")!;
    const initialHash = window.location.hash;
    const bar = document.querySelector<HTMLElement>("#loader-bar")!;
    const count = document.querySelector<HTMLElement>("#loader-count")!;
    const pageSurfaces = document.querySelectorAll<HTMLElement>("header, main, footer");
    pageSurfaces.forEach((surface) => { surface.inert = true; });
    const triggers: ScrollTrigger[] = [];
    const chapterTweens: gsap.core.Tween[] = [];
    document.body.style.overflow = "hidden";

    // Native touch momentum feels better than interpolating every finger gesture.
    const smoothWheel = !reducedMotion && matchMedia("(hover: hover) and (pointer: fine)").matches;
    const lenis = smoothWheel
      ? new Lenis({ duration: 0.95, smoothWheel: true })
      : null;
    if (lenis) {
      lenis.stop();
      lenis.on("scroll", ScrollTrigger.update);
    }
    const tick = (time: number) => lenis?.raf(time * 1000);
    if (lenis) {
      gsap.ticker.add(tick);
    }

    const setProgress = (value: number) => {
      bar.style.width = `${value}%`;
      count.textContent = String(value).padStart(2, "0");
    };
    const revealPage = () => {
      setProgress(100);
      document.body.classList.remove("is-loading");
      pageSurfaces.forEach((surface) => { surface.inert = false; });
      if (!document.body.classList.contains("modal-open")) document.body.style.overflow = "";
      loader.classList.add("is-finished");
      document.body.classList.add("is-ready");
      lenis?.start();
      ScrollTrigger.refresh();
      // Pinning the gallery changes document offsets after the browser's initial hash jump.
      if (initialHash) requestAnimationFrame(() => {
        const target = document.getElementById(decodeURIComponent(initialHash.slice(1)));
        if (!target) return;
        const top = window.scrollY + target.getBoundingClientRect().top;
        if (lenis) lenis.scrollTo(top, { immediate: true });
        else window.scrollTo({ top, behavior: "instant" });
        ScrollTrigger.update();
      });
    };
    document.body.classList.add("is-loading");
    const opening = gsap.timeline({ paused: true });
    if (reducedMotion) revealPage();
    else {
      opening
        .call(() => loader.classList.add("is-entering"), undefined, 0.03)
        .call(
          () => {
            loader.classList.add("is-stacked");
            setProgress(40);
          },
          undefined,
          1.15,
        )
        .call(
          () => {
            document.body.classList.add("is-art-ready");
            setProgress(75);
          },
          undefined,
          2.1,
        )
        .call(
          () => {
            loader.classList.add("is-handoff");
            document.body.classList.add("is-ready");
            setProgress(100);
          },
          undefined,
          2.45,
        )
        .call(revealPage, undefined, 3.1);
      opening.play();
    }

    // Keep ScrollTrigger informed about a Lenis-driven jump or gallery drag.
    const scrollGallery = (event: Event) => {
      const { top, smooth } = (event as CustomEvent<{ top: number; smooth?: boolean }>).detail;
      if (lenis) lenis.scrollTo(top, { immediate: !smooth });
      else window.scrollTo({ top, behavior: smooth ? "smooth" : "instant" });
      ScrollTrigger.update();
    };
    window.addEventListener("archive:scroll", scrollGallery, { signal });

    const pauseGallery = () => lenis?.stop();
    const resumeGallery = () => lenis?.start();
    window.addEventListener("archive:open", pauseGallery, { signal });
    window.addEventListener("archive:close", resumeGallery, { signal });

    document
      .querySelectorAll<HTMLElement>(
        ".reveal, .motion-reveal, .motion-photo, .chapter, .scripture-reveal, .people-section, .ceremony-afterword",
      )
      .forEach((el) => {
        if (reducedMotion) el.classList.add("visible", "is-visible");
        else
          triggers.push(
            ScrollTrigger.create({
              trigger: el,
              start: "top 92%",
              once: true,
              onEnter: () => el.classList.add("visible", "is-visible"),
            }),
          );
      });

    if (smoothWheel)
      document
        .querySelectorAll<HTMLElement>(".chapter-before [data-parallax]")
        .forEach((el) => {
          const distance = Number(el.dataset.parallax) || 0;
          chapterTweens.push(gsap.to(el, {
            y: distance,
            ease: "none",
            scrollTrigger: {
              trigger: ".chapter-before",
              start: "top bottom",
              end: "bottom top",
              scrub: 0.8,
            },
          }));
        });

    if (smoothWheel) {
      document.querySelectorAll<HTMLElement>(".chapter-joy .joy-photo, .chapter-joy .joy-sequence-photo, .chapter-between .between-image").forEach((el, index) => {
        const energetic = el.closest(".chapter-joy") !== null;
        chapterTweens.push(gsap.fromTo(el,
          { yPercent: energetic ? (index % 2 ? 5 : -5) : (index % 2 ? 2 : -2) },
          { yPercent: energetic ? (index % 2 ? -5 : 5) : (index % 2 ? -2 : 2), ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: energetic ? 0.55 : 0.9 } },
        ));
      });
      const portrait = document.querySelector<HTMLElement>(".final-portrait");
      if (portrait) chapterTweens.push(gsap.fromTo(portrait,
        { scale: .86 },
        { scale: 1, ease: "none", scrollTrigger: { trigger: ".final-closing", start: "top bottom", end: "center center", scrub: 1.2 } },
      ));
    }

    const marquee = document.querySelector<HTMLElement>(".joy-ribbon");
    const marqueeObserver = marquee && "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => marquee.classList.toggle("is-active", entry.isIntersecting), { rootMargin: "100px" })
      : null;
    if (marquee && marqueeObserver) marqueeObserver.observe(marquee);
    else marquee?.classList.add("is-active");

    document
      .querySelectorAll<HTMLElement>(
        ".intro .photo-stack .photo-printed, .chapter-joy .photo-stack .photo-printed, .chapter-together .photo-stack .photo-printed",
      )
      .forEach((frame, index) => {
        frame.tabIndex = 0;
        frame.setAttribute("role", "button");
        frame.setAttribute(
          "aria-label",
          `Bring photograph ${index + 1} forward`,
        );
        frame.setAttribute("aria-pressed", "false");
        const select = () => {
          const wasSelected = frame.classList.contains("is-selected");
          frame
            .closest(".photo-stack")
            ?.querySelectorAll<HTMLElement>(".photo-printed")
            .forEach((item) => {
              item.classList.remove("is-selected");
              item.setAttribute("aria-pressed", "false");
            });
          if (!wasSelected) {
            frame.classList.add("is-selected");
            frame.setAttribute("aria-pressed", "true");
          }
        };
        const openSharedViewer = () => {
          const key = frame.dataset.photo;
          if (key && photos[key])
            window.dispatchEvent(new CustomEvent("archive:photo", { detail: { key, source: frame } }));
          else select();
        };
        frame.addEventListener("click", openSharedViewer, { signal });
        frame.addEventListener(
          "keydown",
          (event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              openSharedViewer();
            }
          },
          { signal },
        );
      });

    document.querySelectorAll<HTMLElement>(".chapter [data-photo]:not(.photo-stack .photo-printed)").forEach((frame) => {
      const key = frame.dataset.photo;
      if (!key || !photos[key] || !gallery.some((item) => item.src === photos[key])) return;
      frame.tabIndex = 0;
      frame.setAttribute("role", "button");
      frame.setAttribute("aria-label", `View ${gallery.find((item) => item.src === photos[key])?.label} photograph`);
      const open = () => window.dispatchEvent(new CustomEvent("archive:photo", { detail: { key, source: frame } }));
      frame.addEventListener("click", open, { signal });
      frame.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); open(); } }, { signal });
    });

    let cursor: HTMLElement | undefined;
    if (
      !reducedMotion &&
      matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      cursor = document.createElement("div");
      cursor.className = "photo-cursor";
      cursor.setAttribute("aria-hidden", "true");
      document.body.append(cursor);
      let x = 0,
        y = 0,
        pending = false;
      document.addEventListener(
        "pointermove",
        (event) => {
          x = event.clientX;
          y = event.clientY;
          if (!pending) {
            pending = true;
            requestAnimationFrame(() => {
              if (cursor)
                cursor.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
              pending = false;
            });
          }
          const target =
            event.target instanceof Element
              ? event.target.closest(
                  ".gallery-card, .photo-stack .photo-printed",
                )
              : null;
          if (cursor) {
            cursor.textContent = target?.classList.contains("gallery-card")
              ? "VIEW"
              : "EXPLORE";
            cursor.classList.toggle(
              "is-active",
              !!target && !document.body.classList.contains("modal-open"),
            );
          }
        },
        { passive: true, signal },
      );
      document.addEventListener(
        "pointerleave",
        () => cursor?.classList.remove("is-active"),
        { signal },
      );
    }

    document
      .querySelectorAll<HTMLAnchorElement>('a[href^="#"]')
      .forEach((anchor) => {
        anchor.addEventListener(
          "click",
          (event) => {
            const target = document.querySelector<HTMLElement>(
              anchor.getAttribute("href")!,
            );
            if (!target || !lenis) return;
            event.preventDefault();
            history.replaceState(null, "", anchor.getAttribute("href"));
            lenis.scrollTo(target);
          },
          { signal },
        );
      });
    ScrollTrigger.refresh();

    return () => {
      abort.abort();
      pageSurfaces.forEach((surface) => { surface.inert = false; });
      marqueeObserver?.disconnect();
      opening.kill();
      triggers.forEach((trigger) => trigger.kill());
      chapterTweens.forEach((tween) => { tween.scrollTrigger?.kill(); tween.kill(); });
      ScrollTrigger.getAll()
        .filter((trigger) => trigger.vars.trigger === ".chapter-before")
        .forEach((trigger) => trigger.kill());
      gsap.ticker.remove(tick);
      lenis?.destroy();
      if (!document.body.classList.contains("modal-open")) document.body.style.overflow = "";
      cursor?.remove();
      document.body.classList.remove(
        "is-loading",
        "modal-open",
        "is-art-ready",
        "is-ready",
      );
    };
  }, []);

  return null;
}

