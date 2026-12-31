"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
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
  return <div className="archive-progress" aria-label={`Gallery ${Math.round(progress * 100)} percent explored`} role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}><span style={{ transform: `scaleX(${progress})` }} /></div>;
}

function HorizontalGallery() {
  const { items } = useArchive();
  const region = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const viewport = region.current;
    const rail = track.current;
    if (!viewport || !rail) return;
    const trackWindow = viewport.querySelector<HTMLElement>(".archive-track-window");
    if (!trackWindow) return;
    const desktop = matchMedia("(min-width: 861px) and (prefers-reduced-motion: no-preference)");
    const updateMobile = () => {
      const distance = trackWindow.scrollWidth - trackWindow.clientWidth;
      const next = distance > 0 ? trackWindow.scrollLeft / distance : 0;
      setProgress((current) => Math.round(current * 100) === Math.round(next * 100) ? current : next);
    };
    let drag: { x: number; scroll: number; moved: boolean } | null = null;
    let suppressClick = false;
    const pointerDown = (event: PointerEvent) => {
      if (!desktop.matches || event.button !== 0) return;
      drag = { x: event.clientX, scroll: window.scrollY, moved: false };
    };
    const pointerMove = (event: PointerEvent) => {
      if (!drag) return;
      const distance = event.clientX - drag.x;
      if (Math.abs(distance) > 7) drag.moved = true;
      if (drag.moved) window.dispatchEvent(new CustomEvent("archive:scroll", { detail: { top: drag.scroll - distance } }));
    };
    const pointerUp = () => { suppressClick = !!drag?.moved; drag = null; };
    const clickCapture = (event: MouseEvent) => { if (suppressClick) { event.preventDefault(); event.stopPropagation(); suppressClick = false; } };
    const setup = () => {
      let tween: gsap.core.Tween | undefined;
      if (desktop.matches) {
        tween = gsap.to(rail, { x: () => -Math.max(0, rail.scrollWidth - viewport.clientWidth), ease: "none", scrollTrigger: {
          trigger: viewport, start: "top top", end: () => `+=${Math.max(1, rail.scrollWidth - viewport.clientWidth)}`, pin: true, scrub: 0.85, invalidateOnRefresh: true,
          onUpdate: (self) => setProgress((current) => Math.round(current * 100) === Math.round(self.progress * 100) ? current : self.progress),
        } });
      } else { gsap.set(rail, { clearProps: "transform" }); updateMobile(); }
      ScrollTrigger.refresh();
      return () => { tween?.scrollTrigger?.kill(); tween?.kill(); gsap.set(rail, { clearProps: "transform" }); };
    };
    let dispose = setup();
    const modeChange = () => { dispose(); dispose = setup(); };
    let resizeFrame = 0;
    const resize = () => { cancelAnimationFrame(resizeFrame); resizeFrame = requestAnimationFrame(() => ScrollTrigger.refresh()); };
    desktop.addEventListener("change", modeChange);
    window.addEventListener("resize", resize);
    trackWindow.addEventListener("scroll", updateMobile, { passive: true });
    viewport.addEventListener("pointerdown", pointerDown);
    window.addEventListener("pointermove", pointerMove);
    window.addEventListener("pointerup", pointerUp);
    viewport.addEventListener("click", clickCapture, true);
    return () => { cancelAnimationFrame(resizeFrame); desktop.removeEventListener("change", modeChange); window.removeEventListener("resize", resize); trackWindow.removeEventListener("scroll", updateMobile); viewport.removeEventListener("pointerdown", pointerDown); window.removeEventListener("pointermove", pointerMove); window.removeEventListener("pointerup", pointerUp); viewport.removeEventListener("click", clickCapture, true); dispose(); };
  }, []);
  const move = (direction: number) => {
    const rail = track.current;
    if (!rail) return;
    const cards = [...rail.querySelectorAll<HTMLElement>(".archive-photo")];
    const windowElement = region.current?.querySelector<HTMLElement>(".archive-track-window");
    if (!cards.length || !windowElement) return;
    if (matchMedia("(min-width: 861px) and (prefers-reduced-motion: no-preference)").matches) {
      const trigger = ScrollTrigger.getAll().find((entry) => entry.vars.trigger === region.current);
      if (trigger) {
        const travel = Math.max(1, rail.scrollWidth - region.current!.clientWidth);
        const left = trigger.progress * travel;
        const nearest = cards.reduce((best, card, index) => Math.abs(card.offsetLeft - left) < Math.abs(cards[best].offsetLeft - left) ? index : best, 0);
        const target = cards[Math.max(0, Math.min(cards.length - 1, nearest + direction))];
        window.dispatchEvent(new CustomEvent("archive:scroll", { detail: { top: trigger.start + Math.min(travel, target.offsetLeft), smooth: true } }));
      }
    } else {
      const left = windowElement.scrollLeft;
      const nearest = cards.reduce((best, card, index) => Math.abs(card.offsetLeft - left) < Math.abs(cards[best].offsetLeft - left) ? index : best, 0);
      const target = cards[Math.max(0, Math.min(cards.length - 1, nearest + direction))];
      windowElement.scrollTo({ left: target.offsetLeft, behavior: "smooth" });
    }
  };
  return <div className="archive-horizontal" ref={region}>
    <div className="archive-track-heading"><span>THE COLLECTION</span><span>B&J — MEMORIES</span></div>
    <div className="archive-track-window"><div className="archive-track" ref={track} aria-label="Wedding photographs; swipe or scroll to explore">{items.map((item, index) => <GalleryPhoto key={item.key} item={item} index={index} />)}</div></div>
    <div className="archive-track-footer"><span>&larr; BROWSE PHOTOGRAPHS &rarr;</span><GalleryProgress progress={progress} /><div className="archive-controls"><button type="button" onClick={() => move(-1)} aria-label="Previous gallery photographs">&larr;</button><button type="button" onClick={() => move(1)} aria-label="Next gallery photographs">&rarr;</button></div><span>THE WEDDING COLLECTION</span></div>
  </div>;
}

function PhotoStack() {
  const { items, open } = useArchive();
  const [selected, setSelected] = useState(2);
  return <div className="archive-stack-section"><p className="eyebrow">LITTLE PIECES OF FOREVER</p><h3 className="display">Every frame <em>tells a story.</em></h3><div className="archive-stack" aria-label="Interactive photograph stack">
    {items.slice(0, 4).map((item, index) => <div className={`archive-stack-print archive-stack-print-${index + 1} ${selected === index ? "is-selected" : ""}`} key={item.key}>
      <button className="archive-stack-select" type="button" onClick={() => setSelected(index)} aria-label={`Bring ${item.label} photograph forward`} aria-pressed={selected === index}><span className={`photo-frame ${item.src ? "has-photo" : ""}`} data-placeholder={item.label}>{item.src && <Image src={item.src} alt="" fill sizes="(max-width: 560px) 54vw, 35vw" quality={80} className="optimized-photo" />}</span></button>
      <button className="archive-stack-open" type="button" onClick={(event) => open(index, event.currentTarget.parentElement?.querySelector(".archive-stack-select span") as HTMLElement)} aria-label={`View ${item.label} full screen`}>OPEN &#8599;</button>
    </div>)}
  </div><p className="archive-stack-hint">Choose a print, then open it to take a closer look.</p></div>;
}

function GalleryThumbnails({ active, select }: { active: number; select: (index: number) => void }) {
  const { viewerItems: items } = useArchive();
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => { strip.current?.querySelector<HTMLElement>(".is-current")?.scrollIntoView({ block: "nearest", inline: "center" }); }, [active]);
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
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  useEffect(() => {
    if (active === null) return;
    if (openedIndex.current === null) {
      openedIndex.current = active;
      priorFocus.current = document.activeElement as HTMLElement;
      previousBodyOverflow.current = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      document.body.classList.add("modal-open");
      window.dispatchEvent(new Event("archive:open"));
      requestAnimationFrame(() => closeButton.current?.focus());
      if (!reducedMotion && origin && image.current) {
        const from = origin.getBoundingClientRect();
        const to = image.current.getBoundingClientRect();
        gsap.fromTo(image.current, { x: from.left - to.left, y: from.top - to.top, width: from.width, height: from.height, opacity: .85 }, { x: 0, y: 0, width: to.width, height: to.height, opacity: 1, duration: .65, ease: "power3.out", clearProps: "transform,width,height,opacity" });
      }
    }
  }, [active, origin, reducedMotion]);
  useEffect(() => {
    if (active === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); closeButton.current?.click(); }
      if (event.key === "ArrowLeft") { event.preventDefault(); setActive((active - 1 + items.length) % items.length); }
      if (event.key === "ArrowRight") { event.preventDefault(); setActive((active + 1) % items.length); }
      if (event.key === "Tab") {
        const buttons = [...(dialog.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
        const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
        const next = buttons[(current + (event.shiftKey ? buttons.length - 1 : 1)) % buttons.length];
        if (next) { event.preventDefault(); next.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active, close, items.length, setActive]);
  useEffect(() => () => { if (openedIndex.current !== null) { document.body.style.overflow = previousBodyOverflow.current; document.body.classList.remove("modal-open"); window.dispatchEvent(new Event("archive:close")); } }, []);
  const dismiss = () => {
    if (active === null) return;
    const finish = () => { openedIndex.current = null; document.body.style.overflow = previousBodyOverflow.current; document.body.classList.remove("modal-open"); window.dispatchEvent(new Event("archive:close")); close(); priorFocus.current?.focus(); };
    if (!reducedMotion && active === openedIndex.current && origin?.isConnected && image.current) {
      const from = origin.getBoundingClientRect(); const to = image.current.getBoundingClientRect();
      gsap.to(image.current, { x: from.left - to.left, y: from.top - to.top, width: from.width, height: from.height, opacity: 0, duration: .42, ease: "power2.in", onComplete: finish });
    } else finish();
  };
  if (active === null) return null;
  const item = items[active];
  return <div className="archive-viewer" ref={dialog} role="dialog" aria-modal="true" aria-label="Wedding photograph viewer" onClick={(event) => { if (event.target === dialog.current) dismiss(); }}>
    <div className="archive-viewer-top"><span>B&J — THE WEDDING ARCHIVE</span><span>{number(active)} / {number(items.length - 1)}</span><button ref={closeButton} type="button" onClick={dismiss} aria-label="Close photograph viewer">CLOSE ×</button></div>
    <div className="archive-viewer-stage" onPointerDown={(event) => { if (event.pointerType === "touch" && !(event.target as Element).closest("button")) start.current = { x: event.clientX, y: event.clientY }; }} onPointerUp={(event) => { if (!start.current) return; const deltaX = event.clientX - start.current.x; const deltaY = event.clientY - start.current.y; if (Math.abs(deltaX) > 55 && Math.abs(deltaX) > Math.abs(deltaY)) setActive((active + (deltaX < 0 ? 1 : items.length - 1)) % items.length); start.current = null; }}><button type="button" onClick={() => setActive((active - 1 + items.length) % items.length)} aria-label="Previous photograph">&larr;</button><div ref={image} className={`archive-viewer-image photo-frame ${item.src ? "has-photo" : ""}`} role="img" aria-label={item.alt} data-placeholder={item.label}>{loadedKey !== item.key && <span className="archive-viewer-loading" aria-hidden="true">Loading photograph…</span>}{item.src && <Image key={item.key} src={item.src} alt="" fill sizes="(max-width: 860px) 100vw, 75vw" quality={85} className={`viewer-photo ${loadedKey === item.key ? "is-loaded" : ""}`} onLoad={() => setLoadedKey(item.key)} />}</div><button type="button" onClick={() => setActive((active + 1) % items.length)} aria-label="Next photograph">&rarr;</button></div>
    <p className="archive-viewer-caption"><em>{item.label}</em><span>THE WEDDING COLLECTION</span></p><GalleryThumbnails active={active} select={setActive} />
  </div>;
}

function CustomCursor() {
  const cursor = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const move = (event: PointerEvent) => {
      const element = cursor.current; if (!element) return;
      element.style.transform = `translate3d(${event.clientX}px,${event.clientY}px,0) translate(-50%,-50%)`;
      const target = (event.target as Element)?.closest?.(".archive-photo,.archive-stack-print,.archive-track-window");
      element.textContent = target?.closest(".archive-photo") ? "VIEW" : target?.closest(".archive-stack-print") ? "OPEN" : "DRAG";
      element.classList.toggle("is-active", !!target);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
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
