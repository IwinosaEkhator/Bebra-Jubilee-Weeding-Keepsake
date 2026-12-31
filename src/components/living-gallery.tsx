"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { gallery, viewerGallery, getViewerIndex, type GalleryItem } from "../wedding-content";

type Archive = { items: GalleryItem[]; viewerItems: GalleryItem[]; open: (index: number, source?: HTMLElement) => void };
const GalleryContext = createContext<Archive | null>(null);
function useArchive() { const value = useContext(GalleryContext); if (!value) throw new Error("GalleryProvider required"); return value; }
const number = (index: number) => String(index + 1).padStart(2, "0");

function GalleryPhoto({ item, index, className = "" }: { item: GalleryItem; index: number; className?: string }) {
  const { open } = useArchive();
  return <button type="button" className={`archive-photo archive-photo-${index + 1} ${className}`} onClick={(event) => open(index, event.currentTarget.querySelector<HTMLElement>(".archive-photo-art") ?? event.currentTarget)} aria-label={`Open ${item.label} photograph`}>
    <span className={`archive-photo-art photo-frame ${item.src ? "has-photo" : ""}`} data-placeholder={item.label} aria-hidden="true">{item.src && <Image src={item.src} alt="" fill sizes="(max-width: 860px) 72vw, 38vw" quality={80} className="optimized-photo" />}</span>
    <span className="archive-photo-caption">{number(index)} / {item.label}</span>
    {index === 0 || index === 3 ? <span className="archive-photo-note">28 November 2026</span> : null}
  </button>;
}

function GalleryProgress({ progress }: { progress: number }) {
  return <div className="archive-progress" aria-label={`Gallery position ${Math.round(progress * 100)} percent`} role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}><span style={{ transform: `scaleX(${progress})` }} /></div>;
}

function HorizontalGallery() {
  const { items, open } = useArchive();
  const region = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<ScrollTrigger | null>(null);
  const [progress, setProgress] = useState(0);
  const [current, setCurrent] = useState(0);
  const getTrackWindow = () => region.current?.querySelector<HTMLElement>(".archive-track-window");
  const getTravel = () => Math.max(0, (track.current?.scrollWidth ?? 0) - (getTrackWindow()?.clientWidth ?? 0));
  const getStops = () => {
    const rail = track.current;
    const windowElement = getTrackWindow();
    if (!rail || !windowElement) return [];
    const travel = getTravel();
    return [...rail.querySelectorAll<HTMLElement>(".archive-photo")].map((card) =>
      Math.max(0, Math.min(travel, card.offsetLeft + card.offsetWidth / 2 - windowElement.clientWidth / 2)));
  };
  const readPosition = (left: number) => {
    const travel = getTravel();
    const next = travel ? Math.max(0, Math.min(1, left / travel)) : 0;
    setProgress((value) => Math.round(value * 100) === Math.round(next * 100) ? value : next);
    const stops = getStops();
    const nearest = next >= .999 ? items.length - 1 : next <= .001 ? 0 : stops.reduce((best, stop, index) =>
      Math.abs(stop - left) < Math.abs(stops[best] - left) ? index : best, 0);
    setCurrent(nearest);
  };
  const goTo = (left: number, smooth = true) => {
    const travel = getTravel();
    const target = Math.min(travel, Math.max(0, left));
    const trigger = pin.current;
    const motion = smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (trigger && travel > 0) {
      window.dispatchEvent(new CustomEvent("archive:scroll", {
        detail: { top: trigger.start + (trigger.end - trigger.start) * target / travel, smooth: motion },
      }));
    } else {
      getTrackWindow()?.scrollTo({ left: target, behavior: motion ? "smooth" : "instant" });
    }
  };
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const viewport = region.current;
    const rail = track.current;
    const trackWindow = getTrackWindow();
    if (!viewport || !rail || !trackWindow) return;
    const desktop = matchMedia("(min-width: 861px) and (min-height: 680px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const updateMobile = () => { if (!pin.current) readPosition(trackWindow.scrollLeft); };
    let drag: { x: number; left: number; moved: boolean } | null = null;
    let suppressClick = false;
    let resetClickTimer = 0;
    const pointerDown = (event: PointerEvent) => {
      if (!desktop.matches || event.pointerType !== "mouse" || event.button !== 0 ||
        !(event.target instanceof Element) || !event.target.closest(".archive-track-window")) return;
      drag = { x: event.clientX, left: (pin.current?.progress ?? 0) * getTravel(), moved: false };
    };
    const pointerMove = (event: PointerEvent) => {
      if (!drag) return;
      const distance = event.clientX - drag.x;
      if (Math.abs(distance) > 7) drag.moved = true;
      if (drag.moved) goTo(drag.left - distance, false);
    };
    const releaseDrag = () => {
      suppressClick = !!drag?.moved;
      drag = null;
      window.clearTimeout(resetClickTimer);
      resetClickTimer = window.setTimeout(() => { suppressClick = false; }, 0);
    };
    const clickCapture = (event: MouseEvent) => {
      if (suppressClick) { event.preventDefault(); event.stopPropagation(); suppressClick = false; }
    };
    const setup = () => {
      let tween: gsap.core.Tween | undefined;
      if (desktop.matches) {
        trackWindow.removeAttribute("data-lenis-prevent");
        trackWindow.scrollLeft = 0;
        // Limit how long vertical scrolling is held by the 25-print horizontal story.
        // Rail travel and scroll distance are deliberately independent.
        tween = gsap.to(rail, {
          x: () => -getTravel(), ease: "none",
          scrollTrigger: {
            trigger: viewport, start: "top top",
            end: () => `+=${Math.max(1, Math.min(getTravel(), window.innerHeight * 4))}`,
            pin: true, scrub: .45, invalidateOnRefresh: true,
            onUpdate: (self) => readPosition(self.progress * getTravel()),
            onRefresh: (self) => readPosition(self.progress * getTravel()),
          },
        });
        pin.current = tween.scrollTrigger ?? null;
      } else {
        trackWindow.setAttribute("data-lenis-prevent", "");
        gsap.set(rail, { clearProps: "transform" });
        updateMobile();
      }
      ScrollTrigger.refresh();
      return () => {
        pin.current = null;
        tween?.scrollTrigger?.kill();
        tween?.kill();
        gsap.set(rail, { clearProps: "transform" });
      };
    };
    let dispose = setup();
    const modeChange = () => { releaseDrag(); dispose(); dispose = setup(); };
    let resizeFrame = 0;
    const resize = () => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => { ScrollTrigger.refresh(); updateMobile(); });
    };
    const focusCard = (event: FocusEvent) => {
      const card = event.target instanceof HTMLElement ? event.target.closest<HTMLElement>(".archive-photo") : null;
      if (!card?.matches(":focus-visible") || !pin.current) return;
      // A keyboard user can bring every transformed print into the viewport.
      const cardIndex = [...rail.querySelectorAll(".archive-photo")].indexOf(card);
      const stop = getStops()[cardIndex];
      if (stop !== undefined) goTo(stop, false);
    };
    desktop.addEventListener("change", modeChange);
    window.addEventListener("resize", resize);
    trackWindow.addEventListener("scroll", updateMobile, { passive: true });
    viewport.addEventListener("pointerdown", pointerDown);
    window.addEventListener("pointermove", pointerMove);
    window.addEventListener("pointerup", releaseDrag);
    window.addEventListener("pointercancel", releaseDrag);
    window.addEventListener("blur", releaseDrag);
    viewport.addEventListener("click", clickCapture, true);
    trackWindow.addEventListener("focusin", focusCard);
    return () => {
      cancelAnimationFrame(resizeFrame);
      window.clearTimeout(resetClickTimer);
      desktop.removeEventListener("change", modeChange);
      window.removeEventListener("resize", resize);
      trackWindow.removeEventListener("scroll", updateMobile);
      viewport.removeEventListener("pointerdown", pointerDown);
      window.removeEventListener("pointermove", pointerMove);
      window.removeEventListener("pointerup", releaseDrag);
      window.removeEventListener("pointercancel", releaseDrag);
      window.removeEventListener("blur", releaseDrag);
      viewport.removeEventListener("click", clickCapture, true);
      trackWindow.removeEventListener("focusin", focusCard);
      dispose();
    };
  }, []);
  const move = (direction: number) => {
    const stops = getStops();
    const left = pin.current ? pin.current.progress * getTravel() : (getTrackWindow()?.scrollLeft ?? 0);
    const target = direction > 0 ? stops.find((stop) => stop > left + 3) : [...stops].reverse().find((stop) => stop < left - 3);
    if (target !== undefined) goTo(target);
  };
  return <div className="archive-horizontal" ref={region}>
    <div className="archive-track-heading"><span>THE COLLECTION</span><a href="#archive-after">Continue the story <span aria-hidden="true">↓</span></a></div>
    <div className="archive-track-window"><div className="archive-track" ref={track} aria-label="Wedding photographs; swipe or scroll to explore">{items.map((item, index) => <GalleryPhoto key={item.key} item={item} index={index} />)}</div></div>
    <div className="archive-track-footer">
      <span className="archive-position" aria-label={`Photograph ${current + 1} of ${items.length}`}>{number(current)} / {number(items.length - 1)}</span>
      <GalleryProgress progress={progress} />
      <div className="archive-controls"><button type="button" onClick={() => move(-1)} disabled={progress <= .005} aria-label="Previous gallery photographs">&larr;</button><button type="button" onClick={() => move(1)} disabled={progress >= .995} aria-label="Next gallery photographs">&rarr;</button></div>
      <button className="archive-view-all" type="button" onClick={() => open(current)}>View all photographs <span aria-hidden="true">↗</span></button>
    </div>
  </div>;
}

function PhotoStack() {
  const { items, open } = useArchive();
  const [selected, setSelected] = useState(2);
  return <div className="archive-stack-section" id="archive-after"><p className="eyebrow">LITTLE PIECES OF FOREVER</p><h3 className="display">Every frame <em>tells a story.</em></h3><div className="archive-stack" aria-label="Interactive photograph stack">
    {items.slice(0, 4).map((item, index) => <div className={`archive-stack-print archive-stack-print-${index + 1} ${selected === index ? "is-selected" : ""}`} key={item.key}>
      <button className="archive-stack-select" type="button" onClick={() => setSelected(index)} aria-label={`Bring ${item.label} photograph forward`} aria-pressed={selected === index}><span className={`photo-frame ${item.src ? "has-photo" : ""}`} data-placeholder={item.label}>{item.src && <Image src={item.src} alt="" fill sizes="(max-width: 560px) 54vw, 35vw" quality={80} className="optimized-photo" />}</span></button>
      <button className="archive-stack-open" type="button" onClick={(event) => open(index, event.currentTarget.parentElement?.querySelector(".archive-stack-select span") as HTMLElement)} aria-label={`View ${item.label} full screen`}>OPEN &#8599;</button>
    </div>)}
  </div><p className="archive-stack-hint">Choose a print, then open it to take a closer look.</p></div>;
}

function GalleryThumbnails({ active, select }: { active: number; select: (index: number) => void }) {
  const { viewerItems: items } = useArchive();
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = strip.current;
    const selected = container?.querySelector<HTMLElement>(".is-current");
    if (!container || !selected) return;
    const outer = container.getBoundingClientRect();
    const inner = selected.getBoundingClientRect();
    container.scrollTo({ left: container.scrollLeft + inner.left - outer.left - (outer.width - inner.width) / 2, behavior: "instant" });
  }, [active]);
  return <div className="archive-thumbnails" ref={strip} aria-label="Choose a photograph">{items.map((item, index) => <button key={item.key} type="button" className={index === active ? "is-current" : ""} onClick={() => select(index)} aria-label={`Photograph ${number(index)}: ${item.label}`} aria-current={index === active ? "true" : undefined}><span className={`photo-frame ${item.src ? "has-photo" : ""}`} data-placeholder={number(index)}>{item.src && <Image src={item.src} alt="" fill sizes="80px" quality={70} className="optimized-photo" />}</span></button>)}</div>;
}

function GalleryViewer({ active, setActive, close, origin, reducedMotion }: { active: number | null; setActive: (index: number) => void; close: () => void; origin: HTMLElement | null; reducedMotion: boolean }) {
  const { viewerItems: items } = useArchive();
  const dialog = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const priorFocus = useRef<HTMLElement | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const openedIndex = useRef<number | null>(null);
  const previousBodyOverflow = useRef("");
  const inertSurfaces = useRef<Array<{ element: HTMLElement; prior: boolean }>>([]);
  const dismissing = useRef(false);
  const motion = useRef<gsap.core.Tween | null>(null);
  const releasePage = () => {
    document.body.style.overflow = previousBodyOverflow.current;
    document.body.classList.remove("modal-open");
    inertSurfaces.current.forEach(({ element, prior }) => { element.inert = prior; });
    inertSurfaces.current = [];
    window.dispatchEvent(new Event("archive:close"));
  };
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [failedKey, setFailedKey] = useState<string | null>(null);
  useEffect(() => {
    if (active === null) return;
    if (openedIndex.current === null) {
      openedIndex.current = active;
      dismissing.current = false;
      const focused = document.activeElement;
      priorFocus.current = focused instanceof HTMLElement && focused !== document.body
        ? focused : origin?.closest<HTMLElement>("button, [role=button]") ?? null;
      previousBodyOverflow.current = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      document.body.classList.add("modal-open");
      inertSurfaces.current = [...document.querySelectorAll<HTMLElement>("header, main, footer")].map((element) => {
        const prior = element.inert;
        element.inert = true;
        return { element, prior };
      });
      window.dispatchEvent(new Event("archive:open"));
      requestAnimationFrame(() => closeButton.current?.focus({ preventScroll: true }));
      if (!reducedMotion && origin && image.current) {
        const from = origin.getBoundingClientRect();
        const to = image.current.getBoundingClientRect();
        motion.current = gsap.fromTo(image.current, { x: from.left - to.left, y: from.top - to.top, width: from.width, height: from.height, opacity: .85 }, { x: 0, y: 0, width: to.width, height: to.height, opacity: 1, duration: .65, ease: "power3.out", clearProps: "transform,width,height,opacity" });
      }
    }
  }, [active, origin, reducedMotion]);
  useEffect(() => {
    if (active === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); closeButton.current?.click(); }
      if (dismissing.current) return;
      if (event.key === "ArrowLeft") { event.preventDefault(); setActive((active - 1 + items.length) % items.length); }
      if (event.key === "ArrowRight") { event.preventDefault(); setActive((active + 1) % items.length); }
      if (event.key === "Tab") {
        const buttons = [...(dialog.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
        const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
        const next = buttons[current < 0 ? (event.shiftKey ? buttons.length - 1 : 0) : (current + (event.shiftKey ? buttons.length - 1 : 1)) % buttons.length];
        if (next) { event.preventDefault(); next.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active, close, items.length, setActive]);
  useEffect(() => () => { motion.current?.kill(); if (openedIndex.current !== null) { releasePage(); openedIndex.current = null; } }, []);
  const dismiss = () => {
    if (active === null || dismissing.current) return;
    dismissing.current = true;
    motion.current?.kill();
    const finish = () => {
      openedIndex.current = null; releasePage(); close();
      priorFocus.current?.focus({ preventScroll: true });
    };
    if (!reducedMotion && active === openedIndex.current && origin?.isConnected && image.current) {
      const from = origin.getBoundingClientRect(); const to = image.current.getBoundingClientRect();
      motion.current = gsap.to(image.current, { x: from.left - to.left, y: from.top - to.top, width: from.width, height: from.height, opacity: 0, duration: .42, ease: "power2.in", onComplete: finish });
    } else finish();
  };
  if (active === null) return null;
  const item = items[active];
  return createPortal(<div className="archive-viewer" ref={dialog} role="dialog" aria-modal="true" aria-label="Wedding photograph viewer" onClick={(event) => { if (event.target === dialog.current) dismiss(); }}>
    <div className="archive-viewer-top"><span>B&J — THE WEDDING ARCHIVE</span><span aria-live="polite">{number(active)} / {number(items.length - 1)}</span><button ref={closeButton} type="button" onClick={dismiss} aria-label="Close photograph viewer">CLOSE ×</button></div>
    <div className="archive-viewer-stage" onPointerDown={(event) => { if (event.pointerType === "touch" && !(event.target as Element).closest("button")) start.current = { x: event.clientX, y: event.clientY }; }} onPointerCancel={() => { start.current = null; }} onPointerUp={(event) => { if (!start.current) return; const deltaX = event.clientX - start.current.x; const deltaY = event.clientY - start.current.y; if (Math.abs(deltaX) > 55 && Math.abs(deltaX) > Math.abs(deltaY)) setActive((active + (deltaX < 0 ? 1 : items.length - 1)) % items.length); start.current = null; }}><button type="button" onClick={() => setActive((active - 1 + items.length) % items.length)} aria-label="Previous photograph">&larr;</button><div ref={image} className={`archive-viewer-image photo-frame ${item.src ? "has-photo" : ""}`} role="img" aria-label={item.alt} data-placeholder={item.label}>{item.src && failedKey === item.key ? <span className="archive-viewer-loading" role="status">This photograph could not load. Try another photograph.</span> : item.src && loadedKey !== item.key ? <span className="archive-viewer-loading" aria-hidden="true">Loading photograph…</span> : null}{item.src && <Image key={item.key} src={item.src} alt="" fill sizes="(max-width: 860px) 100vw, 75vw" quality={85} className={`viewer-photo ${loadedKey === item.key ? "is-loaded" : ""}`} onLoad={() => { setLoadedKey(item.key); setFailedKey((key) => key === item.key ? null : key); }} onError={() => { setFailedKey(item.key); setLoadedKey((key) => key === item.key ? null : key); }} />}</div><button type="button" onClick={() => setActive((active + 1) % items.length)} aria-label="Next photograph">&rarr;</button></div>
    <p className="archive-viewer-caption"><em>{item.label}</em><span>THE WEDDING COLLECTION</span></p><GalleryThumbnails active={active} select={setActive} />
  </div>, document.body);
}

function CustomCursor() {
  const cursor = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const desktop = matchMedia("(min-width: 861px) and (min-height: 680px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const move = (event: PointerEvent) => {
      const element = cursor.current; if (!element) return;
      element.style.transform = `translate3d(${event.clientX}px,${event.clientY}px,0) translate(-50%,-50%)`;
      const target = (event.target as Element)?.closest?.(".archive-photo,.archive-stack-print,.archive-track-window");
      const photo = target?.closest(".archive-photo");
      const stack = target?.closest(".archive-stack-print");
      const canDrag = desktop.matches;
      element.textContent = photo ? "VIEW" : stack ? "OPEN" : "DRAG";
      element.classList.toggle("is-active", (!!photo || !!stack || (!!target && canDrag)) && !document.body.classList.contains("modal-open"));
    };
    const hide = () => cursor.current?.classList.remove("is-active");
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("archive:open", hide);
    document.addEventListener("pointerleave", hide);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("archive:open", hide);
      document.removeEventListener("pointerleave", hide);
    };
  }, []);
  return <div className="archive-cursor" ref={cursor} aria-hidden="true" />;
}

export default function LivingGallery() {
  const [active, setActive] = useState<number | null>(null);
  const [origin, setOrigin] = useState<HTMLElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => { setReducedMotion(matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  const open = useCallback((index: number, source?: HTMLElement) => { setOrigin(source ?? null); setActive(index); }, []);
  useEffect(() => {
    const openChapter = (event: Event) => {
      const detail = (event as CustomEvent<{ key: string; source: HTMLElement }>).detail;
      const index = getViewerIndex(detail.key);
      if (index >= 0) open(index, detail.source);
    };
    window.addEventListener("archive:photo", openChapter);
    return () => window.removeEventListener("archive:photo", openChapter);
  }, [open]);
  return <GalleryContext.Provider value={{ items: gallery, viewerItems: viewerGallery, open }}><section className="living-gallery" id="gallery" aria-labelledby="archive-title">
    <div className="archive-intro section-pad"><p className="eyebrow motion-reveal">THE WEDDING ARCHIVE - BEBRA & JUBILEE</p><h2 className="display motion-reveal" id="archive-title">Memories <em>worth keeping.</em></h2><div className="archive-intro-prints" aria-hidden="true">{gallery.slice(0, 3).map((item, index) => <span key={item.key} className={`photo-frame archive-intro-print archive-intro-print-${index + 1} ${item.src ? "has-photo" : ""}`} data-placeholder={item.label}>{item.src && <Image src={item.src} alt="" fill sizes="(max-width: 560px) 43vw, 34vw" quality={80} className="optimized-photo" />}</span>)}</div><p className="archive-intro-copy">A beautiful day, captured in little pieces of forever.</p><a href="#archive-collection" className="eyebrow">BROWSE THE PHOTOGRAPHS ↓</a></div>
    <div id="archive-collection"><HorizontalGallery /></div><PhotoStack /><GalleryViewer active={active} setActive={setActive} close={() => setActive(null)} origin={origin} reducedMotion={reducedMotion} /><CustomCursor />
  </section></GalleryContext.Provider>;
}
