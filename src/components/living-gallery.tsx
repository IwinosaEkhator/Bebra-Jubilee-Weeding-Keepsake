"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { getPhotoPreview, photoPlaceholder } from "../photo-previews";
import { canCommitViewerLoad, getRailPosition, getViewerLayers, wrapViewerIndex } from "../interaction-state";
import { gallery, moreMemories, viewerGallery, getViewerIndex, type GalleryItem } from "../wedding-content";

type Archive = { items: GalleryItem[]; viewerItems: GalleryItem[]; open: (index: number, source?: HTMLElement) => void };
const GalleryContext = createContext<Archive | null>(null);
function useArchive() { const value = useContext(GalleryContext); if (!value) throw new Error("GalleryProvider required"); return value; }
const number = (index: number) => String(index + 1).padStart(2, "0");

function GalleryPhoto({ item, index, warm, className = "" }: { item: GalleryItem; index: number; warm: boolean; className?: string }) {
  const { open } = useArchive();
  const preview = getPhotoPreview(item.src);
  return <button type="button" className={`archive-photo archive-photo-${index + 1} ${className}`} onClick={(event) => open(index, event.currentTarget.querySelector<HTMLElement>(".archive-photo-art") ?? event.currentTarget)} aria-label={`Open ${item.label} photograph`}>
    <span className={`archive-photo-art photo-frame ${item.src ? "has-photo" : ""}`} data-placeholder={item.label} aria-hidden="true" style={preview ? { backgroundImage: `url("${preview}")` } : undefined}>{item.src && <Image src={item.src} alt="" fill loading={warm ? "eager" : "lazy"} sizes="(max-width: 860px) 72vw, 38vw" quality={80} className="optimized-photo" />}</span>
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
  const [nearRail, setNearRail] = useState(false);
  const renderedLeft = useRef(0);
  const renderedIndex = useRef(0);
  const metrics = useRef<{ travel: number; stops: number[] }>({ travel: 0, stops: [] });
  const lastCommand = useRef<{ left: number; until: number } | null>(null);
  const getTrackWindow = () => region.current?.querySelector<HTMLElement>(".archive-track-window");
  const getTravel = () => Math.max(0, (track.current?.scrollWidth ?? 0) - (getTrackWindow()?.clientWidth ?? 0));
  const measure = () => {
    const rail = track.current;
    const windowElement = getTrackWindow();
    const travel = getTravel();
    const stops = rail && windowElement ? [...rail.querySelectorAll<HTMLElement>(".archive-photo")].map((card) =>
      Math.max(0, Math.min(travel, card.offsetLeft + card.offsetWidth / 2 - windowElement.clientWidth / 2))) : [];
    metrics.current = { travel, stops };
    return metrics.current;
  };
  const getStops = () => metrics.current.stops.length ? metrics.current.stops : measure().stops;
  const readPosition = (left: number) => {
    const stops = getStops();
    const position = getRailPosition(left, metrics.current.travel, stops);
    renderedLeft.current = position.renderedLeft;
    setProgress((value) => Math.round(value * 100) === Math.round(position.progress * 100) ? value : position.progress);
    renderedIndex.current = position.current;
    setCurrent(position.current);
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
      if (!motion) trigger.getTween()?.progress(1);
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
    measure();
    // Warm a small window of rail images only as the archive approaches.
    const observer: IntersectionObserver | null = "IntersectionObserver" in window ? new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setNearRail(true); observer?.disconnect(); }
    }, { rootMargin: "650px" }) : null;
    if (observer) observer.observe(viewport);
    else setNearRail(true);
    const syncRendered = () => readPosition(-parseFloat(String(gsap.getProperty(rail, "x"))) || 0);
    let restoringFocusUntil = 0;
    const skipRestoreScroll = () => { restoringFocusUntil = performance.now() + 250; };
    const clearCommand = () => { lastCommand.current = null; };
    const updateMobile = () => { if (!pin.current) readPosition(trackWindow.scrollLeft); };
    let drag: { x: number; left: number; moved: boolean } | null = null;
    let suppressClick = false;
    let resetClickTimer = 0;
    const pointerDown = (event: PointerEvent) => {
      if (!desktop.matches || event.pointerType !== "mouse" || event.button !== 0 ||
        !(event.target instanceof Element) || !event.target.closest(".archive-track-window")) return;
      clearCommand();
      drag = { x: event.clientX, left: renderedLeft.current, moved: false };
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
          x: () => -measure().travel, ease: "none",
          // The scrub tween lags the scroll target. Observe the actual animated
          // translateX so the count, progress bar and View all match the print.
          onUpdate: syncRendered,
          scrollTrigger: {
            trigger: viewport, start: "top top",
            end: () => `+=${Math.max(1, Math.min(getTravel(), window.innerHeight * 4))}`,
            pin: true, scrub: .45, invalidateOnRefresh: true,
            onRefresh: () => { measure(); syncRendered(); },
          },
        });
        pin.current = tween.scrollTrigger ?? null;
      } else {
        trackWindow.setAttribute("data-lenis-prevent", "");
        gsap.set(rail, { clearProps: "transform" });
        measure();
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
    const modeChange = () => { clearCommand(); releaseDrag(); dispose(); dispose = setup(); };
    let resizeFrame = 0;
    const resize = () => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => { measure(); ScrollTrigger.refresh(); if (pin.current) syncRendered(); else updateMobile(); });
    };
    const focusCard = (event: FocusEvent) => {
      const card = event.target instanceof HTMLElement ? event.target.closest<HTMLElement>(".archive-photo") : null;
      if (!card?.matches(":focus-visible") || !pin.current || performance.now() < restoringFocusUntil) return;
      // A keyboard user can bring every transformed print into the viewport.
      const cardIndex = [...rail.querySelectorAll(".archive-photo")].indexOf(card);
      const stop = getStops()[cardIndex];
      if (stop !== undefined) goTo(stop, false);
    };
    desktop.addEventListener("change", modeChange);
    window.addEventListener("resize", resize);
    window.addEventListener("archive:close", skipRestoreScroll);
    window.addEventListener("wheel", clearCommand, { passive: true });
    trackWindow.addEventListener("scroll", updateMobile, { passive: true });
    viewport.addEventListener("pointerdown", pointerDown);
    window.addEventListener("pointermove", pointerMove);
    window.addEventListener("pointerup", releaseDrag);
    window.addEventListener("pointercancel", releaseDrag);
    window.addEventListener("blur", releaseDrag);
    viewport.addEventListener("click", clickCapture, true);
    trackWindow.addEventListener("focusin", focusCard);
    return () => {
      observer?.disconnect();
      cancelAnimationFrame(resizeFrame);
      window.clearTimeout(resetClickTimer);
      desktop.removeEventListener("change", modeChange);
      window.removeEventListener("resize", resize);
      window.removeEventListener("archive:close", skipRestoreScroll);
      window.removeEventListener("wheel", clearCommand);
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
    const command = lastCommand.current;
    const left = command && performance.now() < command.until ? command.left : renderedLeft.current;
    const target = direction > 0 ? stops.find((stop) => stop > left + 3) : [...stops].reverse().find((stop) => stop < left - 3);
    if (target !== undefined) {
      lastCommand.current = { left: target, until: performance.now() + 800 };
      goTo(target);
    }
  };
  return <div className="archive-horizontal" ref={region}>
    <div className="archive-track-heading"><span>THE COLLECTION</span><a href="#archive-after">Continue the story <span aria-hidden="true">↓</span></a></div>
    <div className="archive-track-window"><div className="archive-track" ref={track} aria-label="Wedding photographs; swipe or scroll to explore">{items.map((item, index) => <GalleryPhoto key={item.key} item={item} index={index} warm={nearRail && Math.abs(index - current) <= 3} />)}</div></div>
    <div className="archive-track-footer">
      <span className="archive-position" aria-label={`Photograph ${current + 1} of ${items.length}`}>{number(current)} / {number(items.length - 1)}</span>
      <GalleryProgress progress={progress} />
      <div className="archive-controls"><button type="button" onClick={() => move(-1)} disabled={progress <= .005} aria-label="Previous gallery photographs">&larr;</button><button type="button" onClick={() => move(1)} disabled={progress >= .995} aria-label="Next gallery photographs">&rarr;</button></div>
      <button className="archive-view-all" type="button" onClick={() => open(renderedIndex.current)}>View all photographs <span aria-hidden="true">↗</span></button>
    </div>
  </div>;
}

function PhotoStack() {
  const { items, open } = useArchive();
  const [selected, setSelected] = useState(2);
  return <div className="archive-stack-section" id="archive-after"><p className="eyebrow">LITTLE PIECES OF FOREVER</p><h3 className="display">Every frame <em>tells a story.</em></h3><div className="archive-stack" aria-label="Interactive photograph stack">
    {items.slice(0, 4).map((item, index) => <div className={`archive-stack-print archive-stack-print-${index + 1} ${selected === index ? "is-selected" : ""}`} key={item.key}>
      <button className="archive-stack-select" type="button" onClick={() => setSelected(index)} aria-label={`Bring ${item.label} photograph forward`} aria-pressed={selected === index}><span className={`photo-frame ${item.src ? "has-photo" : ""}`} data-placeholder={item.label}>{item.src && <Image {...photoPlaceholder(item.src)} src={item.src} alt="" fill sizes="(max-width: 560px) 54vw, 35vw" quality={80} className="optimized-photo" />}</span></button>
      <button className="archive-stack-open" type="button" onClick={(event) => open(index, event.currentTarget.parentElement?.querySelector(".archive-stack-select span") as HTMLElement)} aria-label={`View ${item.label} full screen`}>OPEN &#8599;</button>
    </div>)}
  </div><p className="archive-stack-hint">Choose a print, then open it to take a closer look.</p></div>;
}

function MoreMemories() {
  const { open } = useArchive();
  return <div className="archive-more section-pad" aria-labelledby="archive-more-title">
    <div className="archive-more-heading"><p className="eyebrow">A FEW MORE MOMENTS</p><h3 className="display" id="archive-more-title">The day, <em>in little details.</em></h3></div>
    <div className="archive-more-grid">{moreMemories.map((item, index) => <button key={item.key} type="button" className="archive-more-print" onClick={(event) => open(gallery.length + index, event.currentTarget.querySelector<HTMLElement>(".archive-more-art") ?? event.currentTarget)} aria-label={`Open ${item.label} photograph`}>
      <span className="archive-more-art photo-frame has-photo" aria-hidden="true"><Image src={item.src!} alt="" fill sizes="(max-width: 640px) 85vw, (max-width: 1000px) 44vw, 24vw" quality={80} className="optimized-photo" /></span>
      <span className="archive-more-caption">{item.label}</span>
    </button>)}</div>
  </div>;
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
  return <div className="archive-thumbnails" ref={strip} aria-label="Choose a photograph">{items.map((item, index) => <button key={item.key} type="button" className={index === active ? "is-current" : ""} onClick={() => select(index)} aria-label={`Photograph ${number(index)}: ${item.label}`} aria-current={index === active ? "true" : undefined}><span className={`photo-frame ${item.src ? "has-photo" : ""}`} data-placeholder={number(index)}>{item.src && <Image {...photoPlaceholder(item.src)} src={item.src} alt="" fill sizes="80px" quality={70} className="optimized-photo" />}</span></button>)}</div>;
}

function GalleryViewer({ active, setActive, close, origin, reducedMotion }: { active: number | null; setActive: (index: number) => void; close: () => void; origin: HTMLElement | null; reducedMotion: boolean }) {
  const { viewerItems: items } = useArchive();
  const dialog = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const priorFocus = useRef<HTMLElement | null>(null);
  const start = useRef<{ id: number; x: number; y: number } | null>(null);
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
  const [displayed, setDisplayed] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const pinch = useRef<{ distance: number; zoom: number } | null>(null);
  const panStart = useRef<{ x: number; y: number; offsetX: number; offsetY: number } | null>(null);
  const lastTap = useRef(0);
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const [attempts, setAttempts] = useState<Record<string, number>>({});
  const requested = useRef<number | null>(null);
  useLayoutEffect(() => {
    requested.current = active;
    if (active !== null && openedIndex.current === null) dismissing.current = false;
  }, [active]);
  const select = (index: number) => {
    if (dismissing.current || !items[index]) return;
    if (requested.current !== index) setFailedKey(null);
    setZoom(1); setPan({ x: 0, y: 0 });
    // Update before the next React render so rapid input can advance from the
    // most recently requested photograph, not an older rendered index.
    requested.current = index;
    setActive(index);
  };
  const step = (delta: number) => {
    const index = requested.current ?? active;
    if (index !== null) select(wrapViewerIndex(index, delta, items.length));
  };
  const retry = () => {
    if (active === null || dismissing.current) return;
    const key = items[active].key;
    setFailedKey(null);
    setAttempts((previous) => ({ ...previous, [key]: (previous[key] ?? 0) + 1 }));
    closeButton.current?.focus({ preventScroll: true });
  };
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
      if (event.key === "ArrowLeft") { event.preventDefault(); step(-1); }
      if (event.key === "ArrowRight") { event.preventDefault(); step(1); }
      if (event.key === "+" || event.key === "=") setZoom((value) => Math.min(4, value + .5));
      if (event.key === "-") setZoom((value) => Math.max(1, value - .5));
      if (event.key === "0") { setZoom(1); setPan({ x: 0, y: 0 }); }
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
      openedIndex.current = null;
      requested.current = null;
      setDisplayed(null); setFailedKey(null); setAttempts({});
      releasePage(); close();
      priorFocus.current?.focus({ preventScroll: true });
    };
    if (!reducedMotion && active === openedIndex.current && origin?.isConnected && image.current) {
      const from = origin.getBoundingClientRect(); const to = image.current.getBoundingClientRect();
      motion.current = gsap.to(image.current, { x: from.left - to.left, y: from.top - to.top, width: from.width, height: from.height, opacity: 0, duration: .42, ease: "power2.in", onComplete: finish });
    } else finish();
  };
  if (active === null) return null;
  const item = items[active];
  const shownIndex = displayed ?? active;
  const shown = items[shownIndex];
  const layers = getViewerLayers(active, displayed);
  const waiting = displayed !== active && !!item.src;
  const preview = getPhotoPreview(shown.src);
  const sizes = "(max-width: 860px) 100vw, 75vw";
  const neighbours = [...new Set([(active - 1 + items.length) % items.length, (active + 1) % items.length])]
    .filter((index) => !layers.includes(index));
  return createPortal(<div className="archive-viewer" ref={dialog} role="dialog" aria-modal="true" aria-label="Wedding photograph viewer" onClick={(event) => { if (event.target === dialog.current) dismiss(); }}>
    <div className="archive-viewer-top"><span>B&J — THE WEDDING ARCHIVE</span><span aria-live="polite">{number(shownIndex)} / {number(items.length - 1)}</span><div className="viewer-zoom-controls"><button type="button" onClick={() => setZoom(value => Math.max(1, value - .5))} aria-label="Zoom out">−</button><button type="button" onClick={() => setZoom(value => Math.min(4, value + .5))} aria-label="Zoom in">+</button><button type="button" onClick={() => {setZoom(1);setPan({x:0,y:0});}} aria-label="Reset zoom">Reset</button></div><button ref={closeButton} type="button" onClick={dismiss} aria-label="Close photograph viewer">CLOSE ×</button></div>
    <div className="archive-viewer-stage"
      onPointerDown={(event) => {
        if (event.pointerType !== "touch") return;
        if (!event.isPrimary) { start.current = null; return; }
        if (!(event.target as Element).closest("button")) start.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
      }}
      onPointerCancel={(event) => { if (start.current?.id === event.pointerId) start.current = null; }}
      onPointerUp={(event) => {
        const gesture = start.current;
        if (!gesture || gesture.id !== event.pointerId) return;
        start.current = null;
        const deltaX = event.clientX - gesture.x;
        const deltaY = event.clientY - gesture.y;
        if (zoom === 1 && deltaY > 90 && Math.abs(deltaY) > Math.abs(deltaX) * 1.3) dismiss(); else if (zoom === 1 && Math.abs(deltaX) > 55 && Math.abs(deltaX) > Math.abs(deltaY)) step(deltaX < 0 ? 1 : -1);
      }}>
      <button type="button" onClick={() => step(-1)} aria-label="Previous photograph">&larr;</button>
      <div ref={image} className={`archive-viewer-image photo-frame ${shown.src ? "has-photo" : ""}`} data-placeholder={shown.label}>
        <div className="archive-viewer-picture" role="img" aria-label={shown.alt} style={{ transform: `translate(${pan.x}px,${pan.y}px) scale(${zoom})`, touchAction: zoom > 1 ? "none" : "pan-y" }} onDoubleClick={() => { setZoom(value => value > 1 ? 1 : 2); setPan({x:0,y:0}); }} onTouchStart={event => { if (event.touches.length === 2) pinch.current = { distance: Math.hypot(event.touches[0].clientX-event.touches[1].clientX,event.touches[0].clientY-event.touches[1].clientY), zoom }; else if (event.touches.length === 1) panStart.current = {x:event.touches[0].clientX,y:event.touches[0].clientY,offsetX:pan.x,offsetY:pan.y}; }} onTouchMove={event => { if (event.touches.length === 2 && pinch.current) { event.preventDefault(); const distance=Math.hypot(event.touches[0].clientX-event.touches[1].clientX,event.touches[0].clientY-event.touches[1].clientY); setZoom(Math.max(1,Math.min(4,pinch.current.zoom*distance/pinch.current.distance))); } else if (zoom > 1 && event.touches.length === 1 && panStart.current) { event.preventDefault(); setPan({x:panStart.current.offsetX+event.touches[0].clientX-panStart.current.x,y:panStart.current.offsetY+event.touches[0].clientY-panStart.current.y}); } }} onTouchEnd={event => { pinch.current=null; panStart.current=null; if (event.changedTouches.length === 1 && event.touches.length === 0 && zoom === 1) { const now=Date.now(); if (now-lastTap.current < 300) {setZoom(2);setPan({x:0,y:0});} lastTap.current=now; } }}>
          {preview && <span className="archive-viewer-preview" aria-hidden="true" style={{ backgroundImage: `url("${preview}")` }} />}
          {layers.map((index) => {
            const layer = items[index];
            if (!layer.src) return null;
            const attempt = attempts[layer.key] ?? 0;
            return <Image key={`${layer.key}-${attempt}`} src={layer.src} alt="" fill sizes={sizes} quality={85} loading="eager"
              unoptimized={attempt > 0}
              className={`viewer-photo ${displayed === index ? "is-loaded" : ""}`}
              onLoad={() => {
                // Ignore a late completion from a photograph already skipped.
                if (!canCommitViewerLoad(requested.current, index, dismissing.current)) return;
                setDisplayed(index);
                setFailedKey(null);
              }}
              onError={() => {
                if (canCommitViewerLoad(requested.current, index, dismissing.current)) setFailedKey(layer.key);
              }} />;
          })}
        </div>
        {waiting && <div className="archive-viewer-status">
          <span role="status">{failedKey === item.key ? `Photograph ${number(active)} could not load.` : `Loading photograph ${number(active)}…`}</span>
          {failedKey === item.key && <button type="button" onClick={retry}>Retry</button>}
        </div>}
      </div>
      <button type="button" onClick={() => step(1)} aria-label="Next photograph">&rarr;</button>
    </div>
    <p className="archive-viewer-caption"><em>{shown.label}</em><span>THE WEDDING COLLECTION</span></p>
    <GalleryThumbnails active={active} select={select} />
    <div className="archive-image-preloads" aria-hidden="true">
      {neighbours.map((index) => { const neighbour = items[index]; return neighbour.src ? <span key={neighbour.key}><Image src={neighbour.src} alt="" fill sizes={sizes} quality={85} loading="eager" fetchPriority="low" /></span> : null; })}
    </div>
  </div>, document.body);
}

function CustomCursor() {
  const cursor = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const desktop = matchMedia("(min-width: 861px) and (min-height: 680px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const move = (event: PointerEvent) => {
      const element = cursor.current; if (!element) return;
      if (event.pointerType !== "mouse") { element.classList.remove("is-active"); return; }
      element.style.transform = `translate3d(${event.clientX}px,${event.clientY}px,0) translate(-50%,-50%)`;
      const target = (event.target as Element)?.closest?.(".archive-photo,.archive-stack-print,.archive-track-window");
      const photo = target?.closest(".archive-photo");
      const stack = target?.closest(".archive-stack-print");
      const canDrag = desktop.matches;
      element.textContent = photo ? "VIEW" : stack ? ((event.target as Element)?.closest?.(".archive-stack-open") ? "VIEW" : "SELECT") : "DRAG";
      element.classList.toggle("is-active", (!!photo || !!stack || (!!target && canDrag)) && !document.body.classList.contains("modal-open"));
    };
    const hide = () => cursor.current?.classList.remove("is-active");
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("archive:open", hide);
    window.addEventListener("scroll", hide, { passive: true });
    document.addEventListener("pointerleave", hide);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("archive:open", hide);
      window.removeEventListener("scroll", hide);
      document.removeEventListener("pointerleave", hide);
    };
  }, []);
  return <div className="archive-cursor" ref={cursor} aria-hidden="true" />;
}

export default function LivingGallery() {
  const [active, setActive] = useState<number | null>(null);
  const [origin, setOrigin] = useState<HTMLElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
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
    <div className="archive-intro section-pad"><p className="eyebrow motion-reveal">THE WEDDING ARCHIVE - BEBRA & JUBILEE</p><h2 className="display motion-reveal" id="archive-title">Memories <em>worth keeping.</em></h2><div className="archive-intro-prints" aria-hidden="true">{gallery.slice(0, 3).map((item, index) => <span key={item.key} className={`photo-frame archive-intro-print archive-intro-print-${index + 1} ${item.src ? "has-photo" : ""}`} data-placeholder={item.label}>{item.src && <Image {...photoPlaceholder(item.src)} src={item.src} alt="" fill sizes="(max-width: 560px) 43vw, 34vw" quality={80} className="optimized-photo" />}</span>)}</div><p className="archive-intro-copy">A beautiful day, captured in little pieces of forever.</p><a href="#archive-collection" className="eyebrow">BROWSE THE PHOTOGRAPHS ↓</a></div>
    <div id="archive-collection"><HorizontalGallery /></div><PhotoStack /><MoreMemories /><GalleryViewer active={active} setActive={setActive} close={() => setActive(null)} origin={origin} reducedMotion={reducedMotion} /><CustomCursor />
  </section></GalleryContext.Provider>;
}
