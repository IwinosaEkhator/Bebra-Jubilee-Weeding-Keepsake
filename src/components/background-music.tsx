"use client";

import { useEffect, useRef, useState } from "react";

const SOURCE = "/music/make-you-feel-my-love.m4a";
const PREFERENCE = "wedding-music-enabled";
const VOLUME = 0.42;

export default function BackgroundMusic({ enabled }: { enabled: boolean }) {
  const fade = useRef<number | null>(null);
  const desired = useRef(false);
  const film = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!enabled) return;
    const element = new Audio();
    element.loop = true;
    element.preload = "none";
    element.volume = 0;
    let preference = "";
    try { preference = sessionStorage.getItem(PREFERENCE) || ""; } catch { /* storage unavailable */ }
    const stopFade = () => { if (fade.current !== null) cancelAnimationFrame(fade.current); fade.current = null; };
    const transition = (target: number, pauseAfter = false) => {
      stopFade();
      const start = element.volume;
      const began = performance.now();
      const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 650;
      const step = (now: number) => {
        const progress = duration ? Math.min(1, (now - began) / duration) : 1;
        element.volume = Math.max(0, Math.min(1, start + (target - start) * progress));
        if (progress < 1) fade.current = requestAnimationFrame(step);
        else { fade.current = null; if (pauseAfter) element.pause(); }
      };
      fade.current = requestAnimationFrame(step);
    };
    const suspend = () => { if (!element.paused) transition(0, true); setPlaying(false); };
    const start = async (automatic = false) => {
      if (film.current) { if (!automatic) setMessage("Pause the film before starting music."); return; }
      if (!element.src) element.src = SOURCE;
      stopFade();
      element.volume = 0;
      try {
        await element.play();
        desired.current = true;
        if (!automatic) try { sessionStorage.setItem(PREFERENCE, "true"); } catch { /* storage unavailable */ }
        setPlaying(true);
        setMessage("");
        transition(VOLUME);
      } catch {
        setPlaying(false);
        setMessage(automatic ? "Tap Play music to begin listening." : "Music could not play. Please try again.");
      }
    };
    const onPlay = (event: Event) => {
      const target = event.target;
      if (!(target instanceof HTMLVideoElement) || target.paused) return;
      film.current = true;
      suspend();
    };
    const onEnd = (event: Event) => {
      if (!(event.target instanceof HTMLVideoElement)) return;
      film.current = [...document.querySelectorAll("video")].some((video) => !video.paused && !video.ended);
      // Resume only on a new gesture; browsers may reject an automatic restart.
      if (desired.current && !film.current) setMessage("Music paused for the film. Tap to resume.");
    };
    const onError = () => { suspend(); setMessage("Music could not play. Please try again."); };
    document.addEventListener("play", onPlay, true);
    document.addEventListener("pause", onEnd, true);
    document.addEventListener("ended", onEnd, true);
    element.addEventListener("error", onError);
    const onToggle = async () => {
      if (desired.current) {
        desired.current = false;
        try { sessionStorage.setItem(PREFERENCE, "false"); } catch { /* storage unavailable */ }
        suspend();
        setMessage("");
        return;
      }
      await start();
    };
    window.addEventListener("wedding:music-toggle", onToggle);
    // Wait for the photographic entrance to finish before requesting audio.
    const tryOnEntry = () => { if (document.body.classList.contains("is-ready")) { observer.disconnect(); if (preference !== "false") void start(true); } };
    const observer = new MutationObserver(tryOnEntry);
    observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    tryOnEntry();
    return () => {
      observer.disconnect();
      window.removeEventListener("wedding:music-toggle", onToggle);
      document.removeEventListener("play", onPlay, true);
      document.removeEventListener("pause", onEnd, true);
      document.removeEventListener("ended", onEnd, true);
      element.removeEventListener("error", onError);
      stopFade(); element.pause(); element.removeAttribute("src"); element.load();
    };
  }, [enabled]);

  if (!enabled) return null;
  return <div className="music-control">
    <button type="button" aria-label={playing ? "Pause background music" : "Play background music"} aria-pressed={playing} onClick={() => window.dispatchEvent(new Event("wedding:music-toggle"))}>
      <span className="music-mark" aria-hidden="true"><i /><i /><i /></span>
      <span>{playing ? "Music on" : "Play music"}</span>
    </button>
    {message && <span className="music-message" role="status">{message}</span>}
  </div>;
}
