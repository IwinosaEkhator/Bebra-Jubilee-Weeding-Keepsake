"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import ForeverCounter from "./forever-counter";
const ReliveDay = dynamic(() => import("./relive-day"));
const Keepsakes = dynamic(() => import("./keepsakes"));
export default function KeepsakeInterlude() {
  const [show, setShow] = useState<"relive" | "keepsakes" | null>(null);
  return <section className="keepsake-interlude" aria-labelledby="keepsake-title"><ForeverCounter /><div className="keepsake-invitation"><p className="eyebrow">A day to return to</p><h2 className="display" id="keepsake-title">Keep the <em>moment.</em></h2><p>Relive a few memories, or make a photograph card to take with you.</p><div><button onClick={() => setShow("relive")}>Relive the day ↗</button><button onClick={() => setShow("keepsakes")}>Make a keepsake ↗</button></div></div>{show === "relive" && <ReliveDay onClose={() => setShow(null)} />}{show === "keepsakes" && <Keepsakes onClose={() => setShow(null)} />}</section>;
}
