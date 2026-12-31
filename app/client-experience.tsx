"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { getViewerIndex, viewerGallery } from "../src/wedding-content";
import { isImmediateChapterJump } from "../src/interaction-state";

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
    const hashTarget = (hash: string) => {
      if (!hash || hash === "#") return null;
      try { return document.getElementById(decodeURIComponent(hash.slice(1))); }
      catch { return null; }
    };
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
        const target = hashTarget(initialHash);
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

    // All chapter prints use the same canonical viewer, including prints outside
    // the horizontal archive. Use a single, truthful keyboard/click interaction.
    document.querySelectorAll<HTMLElement>(
      ".hero .photo-stack .photo-printed[data-photo], .intro .photo-stack .photo-printed[data-photo], .chapter [data-photo], .people-section [data-photo]",
    ).forEach((frame) => {
      const key = frame.dataset.photo;
      if (!key) return;
      const index = getViewerIndex(key);
      if (index < 0) return;
      const item = viewerGallery[index];
      frame.tabIndex = 0;
      frame.setAttribute("role", "button");
      frame.setAttribute("aria-label", `View ${item.label} photograph`);
      frame.removeAttribute("aria-pressed");
      const open = () => window.dispatchEvent(new CustomEvent("archive:photo", { detail: { key, source: frame } }));
      frame.addEventListener("click", open, { signal });
      frame.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        open();
      }, { signal });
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
                  ".gallery-card, .photo-stack .photo-printed[role=button], .chapter [data-photo][role=button], .people-section [data-photo][role=button]",
                )
              : null;
          if (cursor) {
            cursor.textContent = "VIEW";
            cursor.classList.toggle(
              "is-active",
              !!target && !document.body.classList.contains("modal-open"),
            );
          }
        },
        { passive: true, signal },
      );
      const hideCursor = () => cursor?.classList.remove("is-active");
      document.addEventListener("pointerleave", hideCursor, { signal });
      window.addEventListener("scroll", hideCursor, { signal, passive: true });
      window.addEventListener("archive:open", hideCursor, { signal });
    }

    // Delegate so the chapter menu and later-rendered internal links share the
    // same behavior. Keep native modified clicks and reduced-motion navigation.
    document.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      const hash = anchor?.getAttribute("href");
      const target = hash ? hashTarget(hash) : null;
      if (!target || !hash) return;
      const top = Math.max(0, window.scrollY + target.getBoundingClientRect().top);
      const distance = Math.abs(top - window.scrollY);
      // Explicit long-distance navigation should arrive at its destination,
      // not force the visitor through the pinned archive and every intermediate
      // photograph. Ordinary short scrolling keeps its smooth cinematic feel.
      const immediate = isImmediateChapterJump(hash, distance, window.innerHeight, reducedMotion);
      if (!lenis && !immediate) return; // native touch scrolling for short jumps
      event.preventDefault();
      history.replaceState(null, "", hash);
      if (lenis) lenis.scrollTo(top, { immediate });
      else window.scrollTo({ top, behavior: "instant" });
      if (immediate) {
        ScrollTrigger.update();
        // Settle numeric scrub animations at the new position, so an explicit
        // jump never leaves a stale transformed rail momentarily in view.
        ScrollTrigger.getAll().forEach((trigger) => trigger.getTween()?.progress(1));
      }
    }, { signal });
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

