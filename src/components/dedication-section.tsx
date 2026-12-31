"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

const letter = {
  salutation: "Dear Bebra & Jubilee,",
  paragraphs: [
    "Bebra, thank you for being a father, a brother, and a friend to me. Thank you for introducing me to the gospel, taking me as your own responsibility, and patiently training me. Your life and your faith have shaped mine in ways I will always carry with gratitude.",
    "Jubilee, I may not know you as personally, but it is a joy to celebrate you and the beautiful family you and Bebra are beginning together. I pray that your home will be full of friendship, kindness, laughter, and the peace of God.",
    "May God continue to bless you both and grant you joy and peace. May these years together be your best yet, and may your marriage bring glory to Him. I hope these photographs always bring you back to the love and prayers that surrounded this day.",
  ],
  signature: "With love, always.",
};

function AnimatedEnvelope() {
  const [open, setOpen] = useState(false);
  const envelope = useRef<HTMLDivElement>(null);
  const flap = useRef<HTMLDivElement>(null);
  const seal = useRef<HTMLSpanElement>(null);
  const animation = useRef<gsap.core.Timeline | null>(null);
  useEffect(() => {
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
  return <div className={`envelope-experience ${open ? "is-open" : ""}`}>
    <div className="envelope-stage" ref={envelope}>
      <div className="envelope-back" aria-hidden="true" />
      <div className="envelope-letter-preview" id="dedication-letter" aria-hidden={!open}>
        <div className="envelope-letter-content">
          <p className="eyebrow">A little something from my heart</p>
          <h3>{letter.salutation}</h3>
          {letter.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <p className="dedication-signature">{letter.signature}</p>
        </div>
      </div>
      <div className="envelope-flap" ref={flap} aria-hidden="true" />
      <div className="envelope-front" aria-hidden="true"><span>MADE WITH LOVE</span></div>
      <span className="envelope-seal" ref={seal} aria-hidden="true"><img src="/kb-monogram.png" alt="" /></span>
    </div>
    <button className="envelope-toggle" type="button" aria-expanded={open} aria-controls="dedication-letter" onClick={() => setOpen(!open)}>{open ? "Close the letter" : "Open with love"}<span aria-hidden="true">{open ? "↑" : "↗"}</span></button>
  </div>;
}

export default function DedicationSection() {
  return <section className="dedication-section" id="with-love" aria-labelledby="dedication-title">
    <div className="dedication-transition"><p className="eyebrow motion-reveal">One last thing...</p><h2 className="display motion-reveal" id="dedication-title">With <em>Love.</em></h2><p className="motion-reveal">Because some things are worth putting into words.</p></div>
    <div className="dedication-envelope-area"><p className="eyebrow motion-reveal">A little something from my heart</p><AnimatedEnvelope /></div>
  </section>;
}
