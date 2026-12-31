"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { anchoredScrollTop } from "../interaction-state";

const letter = {
  salutation: "Dear Bebra & Jubilee,",
  paragraphs: [
    "Bebra, thank you for being a father, a brother, and a friend to me. Thank you for introducing me to the gospel, taking me as your own responsibility, and patiently training me. Your life and your faith have shaped mine in ways I will always carry with gratitude.",
    "Jubilee, it is a joy to celebrate you and the beautiful family you and Bebra are beginning together. I pray that your home will be full of friendship, kindness, laughter, and the peace of God.",
    "As you both serve as pastors, may your home also be a place where you can rest, grow together, and be cared for. May God bless your marriage with joy and peace, and may these photographs bring you back to the love and prayers that surrounded this day.",
  ],
  signature: "With love, Iwinosa",
};

function AnimatedEnvelope() {
  const [open, setOpen] = useState(false);
  const experience = useRef<HTMLDivElement>(null);
  const letterContent = useRef<HTMLDivElement>(null);
  const letterHeading = useRef<HTMLHeadingElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const pending = useRef<{ closing: boolean; anchor: number; keyboard: boolean } | null>(null);
  const envelope = useRef<HTMLDivElement>(null);
  const flap = useRef<HTMLDivElement>(null);
  const seal = useRef<HTMLSpanElement>(null);
  const animation = useRef<gsap.core.Timeline | null>(null);
  useLayoutEffect(() => {
    const content = letterContent.current;
    const container = experience.current;
    if (!content || !container) return;
    const measure = () => {
      // The content itself is never height-constrained; the outer paper is.
      const height = Math.ceil(Math.max(content.scrollHeight, content.getBoundingClientRect().height)) + 2;
      container.style.setProperty("--letter-height", `${height}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const timeline = gsap.timeline({ paused: true });
    timeline.to(seal.current, { scale: .45, opacity: 0, duration: .25, ease: "power2.in" })
      .to(flap.current, { rotateX: 175, duration: .65, ease: "power2.inOut" }, .15)
      .to(envelope.current, { y: 14, duration: .7, ease: "power2.out" }, .7);
    animation.current = timeline;
    return () => { timeline.kill(); animation.current = null; };
  }, []);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (open) animation.current?.play(); else animation.current?.reverse();
  }, [open]);
  // Keep the visual anchor stable while the paper collapses. The opening
  // naturally replaces the envelope with the top of the letter at the same
  // document position. Do not pull visitors to the bottom of the expanded page.
  useLayoutEffect(() => {
    const action = pending.current;
    if (!action) return;
    pending.current = null;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let interrupted = false;
    let finished = false;
    const html = document.documentElement;
    const start = performance.now();
    const scrollTo = (top: number, smooth = false) => window.dispatchEvent(new CustomEvent("archive:scroll", {
      detail: { top: Math.max(0, top), smooth },
    }));
    html.classList.add("envelope-transitioning");
    const interrupt = () => { interrupted = true; };
    const scrollKey = (event: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) interrupt();
    };
    window.addEventListener("wheel", interrupt, { passive: true });
    window.addEventListener("touchstart", interrupt, { passive: true });
    window.addEventListener("keydown", scrollKey);
    const clean = () => {
      cancelAnimationFrame(frame);
      html.classList.remove("envelope-transitioning");
      window.removeEventListener("wheel", interrupt);
      window.removeEventListener("touchstart", interrupt);
      window.removeEventListener("keydown", scrollKey);
    };
    const anchorToggle = () => {
      if (!action.closing || interrupted || !toggle.current) return;
      const current = toggle.current.getBoundingClientRect().top;
      const delta = current - action.anchor;
      if (Math.abs(delta) > .5) scrollTo(anchoredScrollTop(window.scrollY, current, action.anchor));
    };
    const finish = () => {
      if (finished) return;
      finished = true;
      anchorToggle();
      const beforeRefresh = window.scrollY;
      ScrollTrigger.refresh();
      if (!interrupted) {
        if (action.closing) anchorToggle();
        else if (Math.abs(window.scrollY - beforeRefresh) > 1) scrollTo(beforeRefresh);
        // Focus the paper for keyboard users; for pointer users do not move
        // focus if they have deliberately scrolled away during the animation.
        if (action.closing) toggle.current?.focus({ preventScroll: true });
        else {
          const heading = letterHeading.current;
          heading?.focus({ preventScroll: true });
          if (action.keyboard && heading) {
            const top = heading.getBoundingClientRect().top;
            if (top < 20 || top > window.innerHeight - 80) scrollTo(window.scrollY + top - 36, !reduced);
          }
        }
      }
      clean();
    };
    const update = (now: number) => {
      anchorToggle();
      if (now - start >= 1500) finish();
      else frame = requestAnimationFrame(update);
    };
    if (reduced) finish();
    else frame = requestAnimationFrame(update);
    return clean;
  }, [open]);

  const changeEnvelope = (keyboard: boolean) => {
    const button = toggle.current;
    if (!button) return;
    pending.current = { closing: open, anchor: button.getBoundingClientRect().top, keyboard };
    // Cancel any residual smooth-wheel momentum before changing document height.
    window.dispatchEvent(new CustomEvent("archive:scroll", { detail: { top: window.scrollY, smooth: false } }));
    setOpen((value) => !value);
  };

  return <div ref={experience} className={`envelope-experience ${open ? "is-open" : ""}`}>
    <div className="envelope-stage" ref={envelope}>
      <div className="envelope-back" aria-hidden="true" />
      {/* Keep the sheet behind the pocket and clip its travel at the base. */}
      <div className="envelope-paper-channel">
        <div className="envelope-letter-preview" id="dedication-letter" aria-hidden={!open}>
          <div className="envelope-letter-content" ref={letterContent}>
            <p className="eyebrow">A little something from my heart</p>
            <h3 ref={letterHeading} tabIndex={-1}>{letter.salutation}</h3>
            {letter.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <p className="dedication-signature">{letter.signature}</p>
          </div>
        </div>
      </div>
      <div className="envelope-flap" ref={flap} aria-hidden="true" />
      <div className="envelope-front" aria-hidden="true"><span>MADE WITH LOVE</span></div>
      <span className="envelope-seal" ref={seal} aria-hidden="true"><img src="/kb-monogram.png" alt="" /></span>
    </div>
    <button ref={toggle} className="envelope-toggle" type="button" aria-expanded={open} aria-controls="dedication-letter" onClick={(event) => changeEnvelope(event.detail === 0)}>{open ? "Close the letter" : "Open with love"}<span aria-hidden="true">{open ? "↑" : "↗"}</span></button>
  </div>;
}

export default function DedicationSection() {
  return <section className="dedication-section" id="with-love" aria-labelledby="dedication-title">
    <div className="dedication-transition"><p className="eyebrow motion-reveal">One last thing...</p><h2 className="display motion-reveal" id="dedication-title">With <em>Love.</em></h2><p className="motion-reveal">Because some things are worth putting into words.</p></div>
    <div className="dedication-envelope-area"><p className="eyebrow motion-reveal">A little something from my heart</p><AnimatedEnvelope /><noscript><div className="letter-no-script"><h3>{letter.salutation}</h3>{letter.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}<p>{letter.signature}</p></div></noscript></div>
  </section>;
}
