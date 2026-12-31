"use client";
import { useEffect, useState } from "react";
import { elapsedMarriage, lagosDate, type Elapsed } from "../anniversary";
export default function ForeverCounter() {
  const [elapsed, setElapsed] = useState<Elapsed | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const refresh = () => {
      setElapsed(elapsedMarriage(lagosDate(new Date())));
      // Recheck after midnight in Lagos, including when a suspended tab resumes.
      const now = new Date();
      const lagos = lagosDate(now);
      const next = Date.UTC(lagos.year, lagos.month, lagos.day + 1) - 3600000;
      timer = setTimeout(refresh, Math.max(1000, next - now.getTime() + 100));
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => { clearTimeout(timer); document.removeEventListener("visibilitychange", refresh); };
  }, []);
  return <section className="forever-counter" aria-label="Time since the wedding"><p className="eyebrow">Since 28 November 2026</p>{elapsed ? <p aria-live="polite"><span>{elapsed.years} <small>years</small></span><span>{elapsed.months} <small>months</small></span><span>{elapsed.days} <small>days</small></span></p> : <p className="counter-placeholder">A lifetime of becoming.</p>}</section>;
}
