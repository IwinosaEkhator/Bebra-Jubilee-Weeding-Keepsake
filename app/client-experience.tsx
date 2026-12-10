"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { gallery, photos } from "../src/wedding-content";
import { loadPhoto } from "../src/photo-utils";

export default function ClientExperience() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reducedMotion = matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const abort = new AbortController();
    const { signal } = abort;
    const loader = document.querySelector<HTMLElement>("#loader")!;
    const bar = document.querySelector<HTMLElement>("#loader-bar")!;
    const count = document.querySelector<HTMLElement>("#loader-count")!;
    const triggers: ScrollTrigger[] = [];
    const chapterTweens: gsap.core.Tween[] = [];
    let removal: gsap.core.Tween | undefined;

    const lenis = reducedMotion
      ? null
      : new Lenis({ duration: 1.15, smoothWheel: true });
    if (lenis) {
      lenis.stop();
      lenis.on("scroll", ScrollTrigger.update);
    }
    const tick = (time: number) => lenis?.raf(time * 1000);
    if (lenis) {
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const setProgress = (value: number) => {
      bar.style.width = `${value}%`;
      count.textContent = String(value).padStart(2, "0");
    };
    const revealPage = () => {
      setProgress(100);
      document.body.classList.remove("is-loading");
      loader.classList.add("is-finished");
      document.body.classList.add("is-ready");
      lenis?.start();
      removal = gsap.delayedCall(reducedMotion ? 0 : 0.8, () =>
        loader.remove(),
      );
      ScrollTrigger.refresh();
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
          1.2,
        )
        .call(
          () => {
            loader.classList.add("is-handoff");
            document.body.classList.add("is-art-ready");
            setProgress(75);
          },
          undefined,
          1.9,
        )
        .call(
          () => {
            document.body.classList.add("is-ready");
            setProgress(100);
          },
          undefined,
          2.7,
        )
        .call(revealPage, undefined, 3.2);
      opening.play();
    }

    document
      .querySelectorAll<HTMLElement>("[data-photo]")
      .forEach((el) => loadPhoto(el, photos[el.dataset.photo ?? ""] ?? null));

    const pauseGallery = () => lenis?.stop();
    const resumeGallery = () => lenis?.start();
    window.addEventListener("archive:open", pauseGallery, { signal });
    window.addEventListener("archive:close", resumeGallery, { signal });

    document
      .querySelectorAll<HTMLElement>(
        ".reveal, .motion-reveal, .motion-photo, .chapter, .scripture-reveal",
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

    if (!reducedMotion)
      document
        .querySelectorAll<HTMLElement>(".chapter-before [data-parallax]")
        .forEach((el) => {
          const distance = Number(el.dataset.parallax) || 0;
          gsap.to(el, {
            y: distance,
            ease: "none",
            scrollTrigger: {
              trigger: ".chapter-before",
              start: "top bottom",
              end: "bottom top",
              scrub: 0.8,
            },
          });
        });

    if (!reducedMotion) {
      document.querySelectorAll<HTMLElement>(".chapter-joy .joy-photo, .chapter-joy .joy-sequence-photo, .chapter-between .between-image").forEach((el, index) => {
        const energetic = el.closest(".chapter-joy") !== null;
        chapterTweens.push(gsap.fromTo(el,
          { yPercent: energetic ? (index % 2 ? 9 : -9) : (index % 2 ? 3 : -3) },
          { yPercent: energetic ? (index % 2 ? -9 : 9) : (index % 2 ? -3 : 3), ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: energetic ? 0.65 : 1.5 } },
        ));
      });
    }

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
          if (key && ["before", "covenant", "togetherOne", "joyOne", "between"].includes(key))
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
      if (!gallery.some((item) => item.key === key)) return;
      frame.tabIndex = 0;
      frame.setAttribute("role", "button");
      frame.setAttribute("aria-label", `View ${gallery.find((item) => item.key === key)?.label} photograph`);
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
      opening.kill();
      removal?.kill();
      triggers.forEach((trigger) => trigger.kill());
      chapterTweens.forEach((tween) => { tween.scrollTrigger?.kill(); tween.kill(); });
      ScrollTrigger.getAll()
        .filter((trigger) => trigger.vars.trigger === ".chapter-before")
        .forEach((trigger) => trigger.kill());
      gsap.ticker.remove(tick);
      lenis?.destroy();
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

