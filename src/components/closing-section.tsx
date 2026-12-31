import Image from "next/image";
import { photoPlaceholder } from "../photo-previews";
import { photos } from "../wedding-content";

function ClosingPortrait() {
  return <div className={`final-portrait photo-frame motion-photo ${photos.closing ? "has-photo" : ""}`} data-photo="closing" data-placeholder="A final portrait of Bebra and Jubilee" role="img" aria-label={photos.closing ? "Final portrait of Bebra and Jubilee" : "Placeholder for the final portrait"}>{photos.closing && <Image {...photoPlaceholder(photos.closing)} src={photos.closing} alt="" fill sizes="(max-width: 760px) 100vw, 1050px" quality={85} className="optimized-photo" />}</div>;
}

function ScriptureReveal() {
  return <p className="final-scripture motion-reveal">“Therefore what God has joined together, let not man separate.”<span>MARK 10:9</span></p>;
}

export function ClosingSection() {
  return <section className="final-closing" id="dedication" aria-labelledby="closing-title">
    <div className="final-closing-inner"><p className="eyebrow motion-reveal">Two lives. One covenant.</p><ClosingPortrait /><div className="final-closing-copy"><h2 className="display motion-reveal" id="closing-title">And so, <em>forever begins.</em></h2><ScriptureReveal /><img className="final-logo motion-reveal" src="/kb-monogram.png" alt="KB monogram" /><p className="final-blessing motion-reveal">Made with love. Made to be remembered.</p></div></div>
  </section>;
}

export function WeddingFooter() {
  return <footer className="wedding-footer"><div className="wedding-footer-brand"><img src="/kb-monogram.png" alt="" /><h2>Bebra & Jubilee.</h2><p>A beautiful becoming</p></div><nav aria-label="Closing navigation"><a href="#story">The Story</a><a href="#gallery">Memories</a><a href="#with-love">With Love</a></nav><a href="#home" className="footer-return" aria-label="Return to the beginning">↑<span>Relive the moments</span></a><p className="footer-message">A little gift for a beautiful forever.</p></footer>;
}
