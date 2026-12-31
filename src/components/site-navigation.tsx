"use client";

import { useEffect, useRef, useState } from "react";

const links = [
  { href: "#story", label: "Our story" },
  { href: "#gallery", label: "Gallery" },
  { href: "#with-love", label: "With love" },
];

export function SiteNavigation() {
  const [open, setOpen] = useState(false);
  const mobile = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        mobile.current?.querySelector<HTMLButtonElement>("button")?.focus();
      }
    };
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !mobile.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);
  return <>
    <nav className="desktop-navigation" aria-label="Main navigation">
      {links.map(({ href, label }) => <a href={href} key={href}>{label}</a>)}
    </nav>
    <div className="mobile-navigation" ref={mobile}>
      <div className="mobile-quick-links" role="navigation" aria-label="Quick navigation"><a href="#story">Story</a><a href="#gallery">Gallery</a><a href="#with-love">With Love</a></div>
      <button type="button" className="mobile-menu-toggle" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      <nav id="mobile-menu" className={open ? "is-open" : ""} aria-label="Mobile navigation" inert={!open}>
        {links.map(({ href, label }) => <a href={href} key={href} onClick={() => setOpen(false)}>{label}</a>)}
      </nav>
    </div>
  </>;
}

const chapters = [
  { id: "home", label: "The beginning" },
  { id: "story", label: "Our story" },
  { id: "before-forever", label: "Before forever" },
  { id: "covenant", label: "The covenant" },
  { id: "better-together", label: "Better together" },
  { id: "joy", label: "Oh, what a joy!" },
  { id: "in-between", label: "In between it all" },
  { id: "the-people", label: "The joy was shared" },
  { id: "gallery", label: "The photographs" },
  { id: "with-love", label: "With love" },
  { id: "dedication", label: "Forever begins" },
] as const;

// A compact chapter index takes over when the original header leaves the viewport.
export function ChapterNavigator() {
  const [current, setCurrent] = useState<string>("home");
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const header = document.querySelector<HTMLElement>(".site-header");
    const sections = chapters.map(({ id }) => ({ id, element: document.getElementById(id) }));
    let frame = 0;
    const update = () => {
      frame = 0;
      const marker = window.innerHeight * 0.36;
      let active = "home";
      for (const { id, element } of sections) {
        if (element && element.getBoundingClientRect().top <= marker) active = id;
      }
      setCurrent(active);
      // Start the compact index when the original header leaves the screen,
      // rather than waiting until the visitor has almost left the hero.
      setVisible((header?.getBoundingClientRect().bottom ?? sections[0].element?.getBoundingClientRect().bottom ?? 0) <= 0);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => { if (!visible) setOpen(false); }, [visible]);
  useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener("archive:open", close);
    return () => window.removeEventListener("archive:open", close);
  }, []);
  useEffect(() => {
    if (!open) return;
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); setOpen(false); toggle.current?.focus(); }
    };
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);

  const activeLabel = chapters.find((chapter) => chapter.id === current)?.label ?? "Our story";
  return <div ref={root} className={`chapter-jump${visible ? " is-visible" : ""}`} inert={!visible}>
    <button ref={toggle} className="chapter-jump-toggle" type="button" aria-expanded={open} aria-controls="chapter-index" onClick={() => setOpen((value) => !value)}>
      <span>{activeLabel}</span><span className="chapter-jump-icon" aria-hidden="true">{open ? "−" : "+"}</span>
      <span className="chapter-jump-sr">Chapter navigation</span>
    </button>
    <nav id="chapter-index" className="chapter-jump-menu" data-lenis-prevent aria-label="Jump to a chapter" hidden={!open}>
      {chapters.map(({ id, label }) => <a key={id} href={`#${id}`} aria-current={id === current ? "location" : undefined} onClick={(event) => { setOpen(false); if (event.detail !== 0) toggle.current?.focus({ preventScroll: true }); }}>{label}</a>)}
    </nav>
  </div>;
}
