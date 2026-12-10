import ClientExperience from "./client-experience";
import LivingGallery from "../src/components/living-gallery";
import { PhotoPrint } from "../src/components/photo-print";
import { ChapterHeading } from "../src/components/chapter-heading";
import { AnimatedPhotograph } from "../src/components/animated-photograph";
import { storyChapters } from "../src/wedding-content";

export default function Page() {
  return (
    <>
      <div className="loader" id="loader" aria-label="Opening the love story">
        <img className="loader-logo" src="/kb-monogram.png" alt="" />
        <div className="loader-stack" aria-hidden="true">
          <PhotoPrint
            className="loader-card loader-card-one photo-frame"
            photo="heroOne"
            placeholder="A moment"
          />
          <PhotoPrint
            className="loader-card loader-card-two photo-frame"
            photo="heroTwo"
            placeholder="Together"
          />
          <PhotoPrint
            className="loader-card loader-card-three photo-frame"
            photo="heroThree"
            placeholder="A memory"
          />
        </div>
        <p className="eyebrow loader-label">Collecting memories</p>
        <div className="loader-name">
          Bebra <span>&</span> Jubilee
        </div>
        <div className="loader-progress">
          <span id="loader-bar"></span>
        </div>
        <span className="loader-count" id="loader-count">
          00
        </span>
      </div>

      <header className="site-header">
        <a
          className="brand"
          href="#home"
          aria-label="Kosehunti and Bebra, home"
        >
          <img src="/kb-monogram.png" alt="KB monogram" />
          <span>Bebra & Jubilee</span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#story">Our story</a>
          <a href="#gallery">Gallery</a>
          <a href="#with-love">With love</a>
        </nav>
        <span className="header-note">A BEAUTIFUL BECOMING</span>
      </header>

      <main>
        <section className="hero" id="home" aria-labelledby="hero-title">
          <div
            className="hero-art photo-stack"
            aria-label="Three placeholder frames for wedding portraits"
          >
            <PhotoPrint
              className="hero-card hero-card-one photo-frame photo-printed"
              photo="heroOne"
              placeholder="A moment"
            />
            <PhotoPrint
              className="hero-card hero-card-two photo-frame photo-printed"
              photo="heroTwo"
              placeholder="Together"
            />
            <PhotoPrint
              className="hero-card hero-card-three photo-frame photo-printed"
              photo="heroThree"
              placeholder="A memory"
            />
          </div>
          <span className="hero-art-note hero-art-note-left">
            01 — A moment
          </span>
          <span className="hero-art-note hero-art-note-right">
            02 — A memory
          </span>
          <div className="hero-copy">
            <p className="eyebrow reveal">Two lives · One covenant</p>
            <h1 id="hero-title">
              <span className="name name-one">Bebra</span>
              <span className="ampersand">&</span>
              <span className="name name-two">Jubilee</span>
            </h1>
            <p className="hero-subtitle reveal">A Beautiful Becoming.</p>
          </div>
          <a className="scroll-cue" href="#story">
            Scroll to discover <span>↓</span>
          </a>
          <span className="hero-index">28 NOVEMBER 2026</span>
        </section>

        <section className="intro section-pad editorial-grid" id="story">
          <p className="eyebrow reveal">The beginning of always</p>
          <h2 className="display reveal">
            A Beautiful <em>Becoming.</em>
          </h2>
          <div className="intro-copy reveal">
            <p>Two lives. One covenant. A lifetime of becoming.</p>
            <p>
              For Bebra and Jubilee, this is a place to return to the joy of
              their wedding day: the sacred moments, the laughter, the people
              who stood beside them, and all the little things worth
              remembering. A celebration of love, faith, and the beautiful
              beginning of life together.
            </p>
          </div>
          <div
            className="photo-composition photo-stack"
            aria-label="Placeholders for portraits of the couple"
          >
            <div
              className="composition-image photo-frame photo-printed composition-left"
              data-photo="storyOne"
              data-placeholder="Portrait / 01"
            ></div>
            <div
              className="composition-image photo-frame photo-printed composition-right"
              data-photo="storyTwo"
              data-placeholder="Portrait / 02"
            ></div>
            <span className="composition-caption">
              BEBRA & JUBILEE · A LOVE STORY
            </span>
          </div>
        </section>

        <section
          className="chapter chapter-before section-pad"
          id="before-forever"
          aria-labelledby="before-title"
        >
          <div className="before-curtain" aria-hidden="true">
            Before the beginning
          </div>
          <ChapterHeading
            number="01 / 05"
            archive="The wedding archive"
            eyebrow="The anticipation"
            id="before-title"
            description="Before the vows, before the celebration, there were little moments that made the day everything it was."
          >
            Before <em>Forever.</em>
          </ChapterHeading>
          <div className="before-composition editorial-grid">
            <AnimatedPhotograph
              className="before-primary"
              photo="before"
              placeholder="Before forever / portrait"
              label="Placeholder for a preparation portrait"
              speed={-55}
            />
            <AnimatedPhotograph
              className="before-detail"
              photo="storyOne"
              placeholder="The little details / 02"
              label="Placeholder for a wedding detail"
              speed={35}
            />
            <span className="before-caption">
              The quiet moments before forever · Bebra & Jubilee
            </span>
          </div>
        </section>

        <section
          className="chapter chapter-covenant section-pad"
          id="covenant"
          aria-labelledby="covenant-title"
        >
          <div className="chapter-meta">
            <span>02 / 05</span>
            <span>Love & covenant</span>
          </div>
          <div className="chapter-center covenant-heading">
            <p className="eyebrow motion-reveal">Chapter II — The Covenant</p>
            <h2 className="display motion-reveal" id="covenant-title">
              The <em>Covenant.</em>
            </h2>
            <p className="chapter-description motion-reveal">
              What God has joined together.
            </p>
          </div>
          <div className="covenant-composition">
            <AnimatedPhotograph className="covenant-main" photo="covenant" placeholder="The ceremony / 01" label="Placeholder for the ceremony" />
            <AnimatedPhotograph className="covenant-detail covenant-detail-one" photo="storyOne" placeholder="A prayer / 02" label="Placeholder for a prayer moment" />
            <AnimatedPhotograph className="covenant-detail covenant-detail-two" photo="storyTwo" placeholder="The rings / 03" label="Placeholder for the rings" />
          </div>
          <blockquote className="scripture-reveal"><p>“Therefore what God has joined together, <em>let not man separate.</em>”</p><cite>Mark 10:9</cite></blockquote>
        </section>

        <section
          className="chapter chapter-together section-pad"
          id="better-together"
          aria-labelledby="together-title"
        >
          <div className="chapter-meta">
            <span>03 / 05</span>
            <span>Just married</span>
          </div>
          <div className="together-stage photo-stack">
            <p className="eyebrow motion-reveal">Chapter III — Two lives. One beautiful journey.</p>
            <h2 className="display together-back-title motion-reveal" id="together-title">Better <em>Together.</em></h2>
            <AnimatedPhotograph className="together-print together-print-one" photo="togetherOne" placeholder="Together / 01" label="Placeholder for the first couple portrait" />
            <AnimatedPhotograph className="together-print together-print-two" photo="togetherTwo" placeholder="Together / 02" label="Placeholder for the second couple portrait" />
            <AnimatedPhotograph className="together-print together-print-three" photo="heroTwo" placeholder="Together / 03" label="Placeholder for a third couple portrait" />
          </div>
          <p className="together-ending motion-reveal">A moment to pause and see the beauty of this new beginning.</p>
        </section>

        <section className="chapter chapter-joy section-pad" id="joy" aria-labelledby="joy-title">
          <div className="chapter-meta"><span>04 / 05</span><span>{storyChapters.joy.label}</span></div>
          <div className="chapter-center">
            <p className="eyebrow motion-reveal">{storyChapters.joy.label}</p>
            <h2 className="display motion-reveal" id="joy-title">Oh, What <em>a Joy!</em></h2>
            <p className="chapter-description motion-reveal">{storyChapters.joy.description}</p>
          </div>
          <div className="joy-photos photo-stack" aria-label="Celebration photographs">
            {storyChapters.joy.photographs.slice(0, 3).map((item, index) => (
              <AnimatedPhotograph key={item.key} className={`joy-photo joy-photo-${index + 1}`} photo={item.key} placeholder={item.caption} label={`Placeholder for ${item.caption.toLowerCase()}`} />
            ))}
          </div>
          <div className="joy-ribbon" aria-hidden="true"><span>JOY ✳ LOVE ✳ LAUGHTER ✳ JUBILEE ✳&nbsp;</span><span>JOY ✳ LOVE ✳ LAUGHTER ✳ JUBILEE ✳&nbsp;</span></div>
          <div className="joy-sequence" aria-label="More celebration memories">
            {storyChapters.joy.photographs.slice(3).map((item) => (
              <AnimatedPhotograph key={item.key} className="joy-sequence-photo" photo={item.key} placeholder={item.caption} label={`Placeholder for ${item.caption.toLowerCase()}`} />
            ))}
            <p className="joy-sequence-note motion-reveal">The day was full of life.<br /><em>And so were we.</em></p>
          </div>
        </section>

        <section className="chapter chapter-between section-pad" id="in-between" aria-labelledby="between-title">
          <div className="chapter-meta"><span>05 / 05</span><span>{storyChapters.between.label}</span></div>
          <div className="between-heading chapter-copy">
            <p className="eyebrow motion-reveal">{storyChapters.between.label}</p>
            <h2 className="display motion-reveal" id="between-title">In Between <em>It All.</em></h2>
          </div>
          <div className="between-editorial">
            <figure className="between-main"><AnimatedPhotograph className="between-image between-image-main" photo="between" placeholder={storyChapters.between.photographs[0].caption} label="Placeholder for a candid expression" /><figcaption>01 / The moments we keep.</figcaption></figure>
            <div className="between-side"><p className="between-quote motion-reveal">{storyChapters.between.opening}</p><AnimatedPhotograph className="between-image between-image-detail" photo="betweenDetail" placeholder={storyChapters.between.photographs[1].caption} label="Placeholder for a wedding detail" /></div>
            <p className="between-whisper motion-reveal">{storyChapters.between.middle}</p>
            <AnimatedPhotograph className="between-image between-image-quiet" photo="betweenQuiet" placeholder={storyChapters.between.photographs[2].caption} label="Placeholder for a quiet candid moment" />
          </div>
          <p className="between-ending motion-reveal">{storyChapters.between.ending}</p>
        </section>

        <LivingGallery />

        <section
          className="chapter chapter-letter section-pad"
          id="with-love"
          aria-labelledby="letter-title"
        >
          <div className="chapter-meta">
            <span>With love</span>
            <span>A personal gift</span>
          </div>
          <div className="letter-paper motion-photo">
            <p className="eyebrow motion-reveal">
              A little something from my heart
            </p>
            <h2 className="display motion-reveal" id="letter-title">
              Dear Bebra <em>& Jubilee,</em>
            </h2>
            <p className="chapter-description motion-reveal">
              A personal letter will be placed here, written especially for you
              both.
            </p>
            <span className="letter-signoff motion-reveal">
              Made with love.
            </span>
          </div>
        </section>

        <section
          className="chapter chapter-closing"
          id="dedication"
          aria-labelledby="closing-title"
        >
          <div
            className="closing-photo photo-frame motion-photo"
            data-photo="closing"
            data-placeholder="A final portrait"
            role="img"
            aria-label="Placeholder for final portrait"
          ></div>
          <div className="closing-copy">
            <p className="eyebrow motion-reveal">
              Bebra & Jubilee · 28 November 2026
            </p>
            <h2 className="display motion-reveal" id="closing-title">
              And so, <em>forever begins.</em>
            </h2>
            <p className="closing-verse motion-reveal">
              “What God has joined together, let not man separate.”{" "}
              <span>Mark 10:9</span>
            </p>
            <img
              className="closing-logo"
              src="/kb-monogram.png"
              alt="KB monogram"
            />
          </div>
          <span className="closing-placeholder" aria-hidden="true">
            Final portrait to come
          </span>
        </section>
      </main>

      <footer>
        <span className="footer-identity">
          <img src="/kb-monogram.png" alt="" />
          Bebra & Jubilee
        </span>
        <p>A Beautiful Becoming · Made with love.</p>
        <a href="#home">Back to top ↑</a>
      </footer>

      <ClientExperience />
    </>
  );
}

