"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { gallery } from "../wedding-content";
const sequence = [0, 3, 5, 6, 7, 10, 12, 13, 17, 19, 23].map((index) => gallery[index]);
const chapter = ["The anticipation", "The covenant", "Togetherness", "Family and friends", "Celebration", "Forever begins"];
export default function ReliveDay({ onClose }: { onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [reduce, setReduce] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  const origin = useRef<HTMLElement | null>(null);
  const start = useRef<{x:number;y:number}|null>(null);
  useEffect(() => {
    origin.current = document.activeElement as HTMLElement;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.querySelectorAll<HTMLElement>("header,main,footer").forEach((el) => el.inert = true);
    dialog.current?.querySelector<HTMLButtonElement>("button")?.focus();
    setReduce(matchMedia("(prefers-reduced-motion: reduce)").matches);
    const hidden = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener("visibilitychange", hidden);
    return () => { document.body.style.overflow = before; document.querySelectorAll<HTMLElement>("header,main,footer").forEach((el) => el.inert = false); document.removeEventListener("visibilitychange", hidden); origin.current?.focus({preventScroll:true}); };
  }, []);
  useEffect(() => { if (!playing) return; const id = setTimeout(() => setIndex((value) => (value + 1) % sequence.length), reduce ? 7000 : 5000); return () => clearTimeout(id); }, [index, playing, reduce]);
  useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      if (event.key === "Escape") { if (document.fullscreenElement) document.exitFullscreen(); else onClose(); }
      if (event.key === "ArrowRight") setIndex((value) => (value + 1) % sequence.length);
      if (event.key === "ArrowLeft") setIndex((value) => (value - 1 + sequence.length) % sequence.length);
      if (event.key === " ") { event.preventDefault(); setPlaying((value) => !value); }
      if (event.key === "Tab") { const buttons = [...(dialog.current?.querySelectorAll("button") ?? [])]; const at = buttons.indexOf(document.activeElement as HTMLButtonElement); event.preventDefault(); (buttons[(at + (event.shiftKey ? buttons.length - 1 : 1)) % buttons.length] as HTMLButtonElement)?.focus(); }
    };
    const sync = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener("keydown", keys); document.addEventListener("fullscreenchange", sync);
    return () => { document.removeEventListener("keydown", keys); document.removeEventListener("fullscreenchange", sync); };
  }, [onClose]);
  return createPortal(<div className="relive-dialog" ref={dialog} role="dialog" aria-modal="true" aria-label="Relive the day slideshow" onPointerDown={(event) => { if (event.pointerType === "touch") start.current = {x:event.clientX,y:event.clientY}; }} onPointerUp={(event) => { if (!start.current || event.pointerType !== "touch") return; const dx = event.clientX - start.current.x; if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(event.clientY - start.current.y)) setIndex((value) => (value + (dx < 0 ? 1 : sequence.length - 1)) % sequence.length); start.current = null; }}>
    <div className="relive-top"><span>BEBRA & JUBILEE · 28 NOVEMBER 2026</span><button onClick={onClose} aria-label="Close slideshow">Close ×</button></div>
    <figure key={index} className={reduce ? "relive-frame" : "relive-frame relive-enter"}><img src={sequence[index].src!} alt={sequence[index].alt} /><figcaption><span>{chapter[Math.min(5, Math.floor(index * 6 / sequence.length))]}</span><strong>{sequence[index].label}</strong></figcaption></figure>
    <div className="relive-controls"><button onClick={() => setIndex((index - 1 + sequence.length) % sequence.length)} aria-label="Previous memory">←</button><button onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause slideshow" : "Play slideshow"}>{playing ? "Pause" : "Play"}</button><button onClick={() => setIndex((index + 1) % sequence.length)} aria-label="Next memory">→</button><button onClick={() => fullscreen ? document.exitFullscreen() : dialog.current?.requestFullscreen()}>{fullscreen ? "Exit full screen" : "Full screen"}</button><span aria-live="polite">{index + 1} / {sequence.length}</span></div><progress max={sequence.length} value={index + 1} aria-label="Slideshow progress" />
  </div>, document.body);
}
