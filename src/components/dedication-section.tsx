"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

const letter = {
  salutation: "Dear Bebra & Jubilee,",
  paragraphs: [
    "A personal letter for you both will be placed here. This space is being held for the words, memories, and prayers that belong to your story.",
    "May this little collection bring you back to the joy of your wedding day and the people who celebrated beside you.",
  ],
  signature: "With love, always.",
};

function DedicationLetter({ open }: { open: boolean }) {
  return <div className="dedication-letter" id="dedication-letter" aria-hidden={!open}>
    <div className="dedication-letter-content">
      <p className="eyebrow">A little something from my heart</p>
      <h3>{letter.salutation}</h3>
      {letter.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      <p className="dedication-signature">{letter.signature}</p>
      <span className="dedication-letter-note">The final personal dedication will be added here.</span>
    </div>
  </div>;
}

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
      <div className="envelope-letter-preview" aria-hidden="true"><span>Dear Bebra & Jubilee,</span><i className="envelope-paper-lines" /><em>With love, always.</em></div>
      <div className="envelope-flap" ref={flap} aria-hidden="true" />
      <div className="envelope-front" aria-hidden="true"><span>MADE WITH LOVE</span></div>
      <span className="envelope-seal" ref={seal} aria-hidden="true"><img src="/kb-monogram.png" alt="" /></span>
    </div>
    <button className="envelope-toggle" type="button" aria-expanded={open} aria-controls="dedication-letter" onClick={() => setOpen(!open)}>{open ? "Close the letter" : "Open with love"}<span aria-hidden="true">{open ? "↑" : "↗"}</span></button>
    <DedicationLetter open={open} />
  </div>;
}

export default function DedicationSection() {
  return <section className="dedication-section" id="with-love" aria-labelledby="dedication-title">
    <div className="dedication-transition"><p className="eyebrow motion-reveal">One last thing...</p><h2 className="display motion-reveal" id="dedication-title">With <em>Love.</em></h2><p className="motion-reveal">Because some things are worth putting into words.</p></div>
    <div className="dedication-envelope-area"><p className="eyebrow motion-reveal">A little something from my heart</p><AnimatedEnvelope /></div>
  </section>;
}
