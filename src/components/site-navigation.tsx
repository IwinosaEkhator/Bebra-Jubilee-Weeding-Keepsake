"use client";

import { useEffect, useState } from "react";

const links = [
  { href: "#story", label: "Our story" },
  { href: "#gallery", label: "Gallery" },
  { href: "#with-love", label: "With love" },
];

export function SiteNavigation() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);
  return <>
    <nav className="desktop-navigation" aria-label="Main navigation">
      {links.map(({ href, label }) => <a href={href} key={href}>{label}</a>)}
    </nav>
    <div className="mobile-navigation">
      <div className="mobile-quick-links" aria-label="Quick navigation"><a href="#story">Story</a><a href="#gallery">Gallery</a><a href="#with-love">With Love</a></div>
      <button type="button" className="mobile-menu-toggle" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      <nav id="mobile-menu" className={open ? "is-open" : ""} aria-label="Mobile navigation" inert={!open}>
        {links.map(({ href, label }) => <a href={href} key={href} onClick={() => setOpen(false)}>{label}</a>)}
      </nav>
    </div>
  </>;
}
