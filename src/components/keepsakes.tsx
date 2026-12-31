"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { photos } from "../wedding-content";
const portraits = [
  {src: photos.heroTwo!, label:"Together outdoors"},
  {src: photos.heroOne!, label:"In traditional attire"},
  {src: photos.heroThree!, label:"An intimate portrait"},
  {src: photos.togetherOne!, label:"Close together"},
];
const layouts = [{label:"Portrait", width:1080,height:1350}, {label:"Story",width:1080,height:1920}, {label:"Landscape",width:2400,height:1600}];
function loadPhoto(src:string):Promise<HTMLImageElement> { return new Promise((resolve,reject) => { const image = new Image(); image.onload = () => resolve(image); image.onerror = () => reject(new Error("This photograph could not load. Please try another.")); image.src = src; }); }
export default function Keepsakes({onClose}:{onClose:()=>void}) {
  const [photo,setPhoto] = useState(0), [layout,setLayout] = useState(0), [format,setFormat] = useState<"png"|"jpeg">("png"), [busy,setBusy] = useState(false), [error,setError] = useState("");
  const [preview,setPreview] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null), origin = useRef<HTMLElement|null>(null), dialog = useRef<HTMLDivElement>(null);
  useEffect(() => { origin.current = document.activeElement as HTMLElement; const before = document.body.style.overflow; document.body.style.overflow = "hidden"; document.querySelectorAll<HTMLElement>("header,main,footer").forEach(el => el.inert = true); dialog.current?.querySelector<HTMLButtonElement>("button")?.focus(); return () => { document.body.style.overflow = before; document.querySelectorAll<HTMLElement>("header,main,footer").forEach(el => el.inert = false); origin.current?.focus({preventScroll:true}); }; },[]);
  useEffect(() => { const key = (event:KeyboardEvent) => { if (event.key === "Escape") onClose(); if (event.key === "Tab") { const controls = [...(dialog.current?.querySelectorAll("button,select") ?? [])] as HTMLElement[]; const at = controls.indexOf(document.activeElement as HTMLElement); event.preventDefault(); controls[(at + (event.shiftKey ? controls.length - 1 : 1)) % controls.length]?.focus(); } }; document.addEventListener("keydown",key); return () => document.removeEventListener("keydown",key); },[onClose]);
  const render = useCallback(async () => {
    const surface = canvas.current; if (!surface) return;
    setBusy(true); setError("");
    try {
      const {width,height} = layouts[layout]; surface.width = width; surface.height = height;
      const ctx = surface.getContext("2d"); if (!ctx) throw new Error("Image export is unavailable on this device.");
      const image = await loadPhoto(portraits[photo].src);
      ctx.fillStyle = "#f4f0e7"; ctx.fillRect(0,0,width,height);
      const margin = width * .055, top = height * .045, photoHeight = height * (layout === 2 ? .78 : .76);
      const w = width - margin*2, h = photoHeight - top;
      const scale = Math.max(w/image.width,h/image.height), iw = image.width*scale, ih = image.height*scale;
      ctx.save(); ctx.beginPath(); ctx.rect(margin,top,w,h); ctx.clip(); ctx.drawImage(image,margin+(w-iw)/2,top+(h-ih)/2,iw,ih); ctx.restore();
      ctx.fillStyle = "#392b2b"; ctx.textAlign = "center";
      ctx.font = `500 ${Math.round(width*.085)}px Georgia, serif`; ctx.fillText("Bebra & Jubilee",width/2,height*.885);
      ctx.font = `500 ${Math.round(width*.022)}px Arial, sans-serif`; ctx.fillStyle = "#713c49"; ctx.fillText("28 NOVEMBER 2026",width/2,height*.94);
      setPreview(surface.toDataURL("image/png"));
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not render this card."); setPreview(""); } finally { setBusy(false); }
  },[photo,layout]);
  useEffect(() => { void render(); },[render]);
  const file = async () => { if (!canvas.current || !preview) throw new Error("The card is not ready yet."); return new Promise<Blob>((resolve,reject) => canvas.current!.toBlob(blob => blob ? resolve(blob) : reject(new Error("Could not export the card.")), `image/${format}`, .92)); };
  const download = async () => { setBusy(true); setError(""); try { const blob = await file(); const url = URL.createObjectURL(blob); const link = document.createElement("a"); link.href=url; link.download=`Bebra-and-Jubilee-${layouts[layout].label.toLowerCase()}.${format === "jpeg" ? "jpg" : "png"}`; link.click(); setTimeout(() => URL.revokeObjectURL(url),30000); } catch(cause) { setError((cause as Error).message); } finally {setBusy(false);} };
  const share = async () => { setBusy(true); setError(""); try { const blob = await file(); const item = new File([blob],`Bebra-and-Jubilee.${format === "jpeg" ? "jpg" : "png"}`,{type:blob.type}); if (!navigator.canShare?.({files:[item]})) throw new Error("Image sharing is unavailable here. Download the card instead."); await navigator.share({files:[item],title:"Bebra & Jubilee"}); } catch(cause) { if ((cause as Error).name !== "AbortError") setError((cause as Error).message); } finally {setBusy(false);} };
  return createPortal(<div className="keepsake-dialog" ref={dialog} role="dialog" aria-modal="true" aria-label="Create a wedding photograph card"><div className="keepsake-dialog-head"><div><p className="eyebrow">A little piece of forever</p><h2>Make a keepsake</h2></div><button onClick={onClose}>Close ×</button></div><div className="keepsake-workspace"><div className="keepsake-preview">{preview ? <img src={preview} alt="Preview of personalized Bebra and Jubilee photograph card" /> : <p role="status">{busy ? "Rendering preview…" : "Preview unavailable"}</p>}</div><div className="keepsake-options"><p>Choose a portrait of the couple</p><div className="keepsake-portraits">{portraits.map((item,index) => <button key={item.src} onClick={() => setPhoto(index)} aria-pressed={photo === index} aria-label={item.label}><img src={item.src} alt="" /></button>)}</div><label>Layout <select value={layout} onChange={event => setLayout(Number(event.target.value))}>{layouts.map((item,index) => <option value={index} key={item.label}>{item.label} · {item.width} × {item.height}</option>)}</select></label><label>Format <select value={format} onChange={event => setFormat(event.target.value as "png"|"jpeg")}><option value="png">PNG</option><option value="jpeg">JPEG</option></select></label><p className="keepsake-note">Made from the website’s optimized photographs.</p>{error && <p role="alert">{error}</p>}<button disabled={busy || !preview} onClick={download}>Download card</button><button disabled={busy || !preview} onClick={share}>Share image</button></div></div><canvas ref={canvas} hidden /></div>,document.body);
}
