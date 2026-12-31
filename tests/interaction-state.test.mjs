import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

// Node 22.18+ runs these self-contained TS helpers directly. On older Node
// releases supported by Next, use the project's existing TypeScript dependency.
async function loadTs(relative) {
  const url = new URL(relative, import.meta.url);
  try {
    return await import(url.href);
  } catch (error) {
    if (error.code !== "ERR_UNKNOWN_FILE_EXTENSION") throw error;
    const ts = (await import("typescript")).default;
    const { outputText } = ts.transpileModule(await readFile(url, "utf8"), {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    });
    return import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);
  }
}

const {
  anchoredScrollTop, getRailPosition, isImmediateChapterJump,
  shouldPushChapterHistory, getViewerLayers, canCommitViewerLoad, wrapViewerIndex,
} = await loadTs("../src/interaction-state.ts");
const { gallery, moreMemories, viewerGallery, photos, getViewerIndex } = await loadTs("../src/wedding-content.ts");
const { getPhotoPreview, photoPlaceholder } = await loadTs("../src/photo-previews.ts");

test("closing the letter preserves the chosen screen anchor and clamps to the top", () => {
  assert.equal(anchoredScrollTop(5000, 275, 475), 4800);
  assert.equal(anchoredScrollTop(5000, 725, 475), 5250);
  assert.equal(anchoredScrollTop(100, -200, 400), 0);
  assert.equal(anchoredScrollTop(5000, 475, 475), 5000);
});

test("rail progress, index and translation agree at both ends and within the rail", () => {
  const stops = [0, 180, 460, 900];
  assert.deepEqual(getRailPosition(-100, 900, stops), { progress: 0, renderedLeft: 0, current: 0 });
  assert.deepEqual(getRailPosition(180, 900, stops), { progress: .2, renderedLeft: 180, current: 1 });
  assert.equal(getRailPosition(520, 900, stops).current, 2);
  assert.deepEqual(getRailPosition(1000, 900, stops), { progress: 1, renderedLeft: 900, current: 3 });
  assert.deepEqual(getRailPosition(50, 0, [0]), { progress: 0, renderedLeft: 0, current: 0 });
});

test("gallery progress remains bounded and monotonic throughout a scroll", () => {
  const stops = Array.from({ length: 25 }, (_, i) => i * 420);
  const total = stops.at(-1);
  let previous = 0;
  for (let left = 0; left <= total; left += 7) {
    const position = getRailPosition(left, total, stops);
    assert(position.progress >= previous && position.progress <= 1);
    assert(position.current >= 0 && position.current < 25);
    assert(Math.abs(position.renderedLeft - left) < .001);
    previous = position.progress;
  }
});

test("explicit archive jumps, distant chapters, keyboard and reduced motion settle immediately", () => {
  assert.equal(isImmediateChapterJump("#archive-after", 20, 900, false), true);
  assert.equal(isImmediateChapterJump("#archive-collection", 20, 900, false), true);
  assert.equal(isImmediateChapterJump("#story", 300, 900, false), false);
  assert.equal(isImmediateChapterJump("#with-love", 4000, 900, false), true);
  assert.equal(isImmediateChapterJump("#story", 300, 900, true), true);
  assert.equal(isImmediateChapterJump("#story", 300, 900, false, true), true);
  assert.equal(shouldPushChapterHistory("#story", "#gallery"), true);
  assert.equal(shouldPushChapterHistory("#story", "#story"), false);
  assert.equal(shouldPushChapterHistory("#story", "#"), false);
});

test("rapid requests retain the last decoded photo and reject stale onLoad events", () => {
  assert.deepEqual(getViewerLayers(0, null), [0]);
  assert.deepEqual(getViewerLayers(2, 0), [0, 2]);
  assert.deepEqual(getViewerLayers(2, 2), [2]);
  assert.equal(canCommitViewerLoad(2, 1, false), false);
  assert.equal(canCommitViewerLoad(2, 2, false), true);
  assert.equal(canCommitViewerLoad(2, 2, true), false);
  assert.equal(canCommitViewerLoad(null, 2, false), false);
});

test("viewer stepping wraps both directions, including repeated rapid navigation", () => {
  let current = 0;
  for (let i = 0; i < 11; i++) current = wrapViewerIndex(current, 1, 5);
  assert.equal(current, 1);
  assert.equal(wrapViewerIndex(0, -1, 5), 4);
  assert.equal(wrapViewerIndex(4, 1, 5), 0);
  assert.equal(wrapViewerIndex(0, -12, 5), 3);
  assert.equal(wrapViewerIndex(0, 1, 0), 0);
});

test("the curated rail remains 25 prints, with unique canonical viewer images", () => {
  assert.equal(gallery.length, 25);
  assert.equal(moreMemories.length, 4);
  for (const item of moreMemories) assert.equal(viewerGallery[getViewerIndex(item.key)]?.src, item.src);
  assert.equal(viewerGallery.length, new Set(viewerGallery.map((item) => item.src)).size);
  assert.equal(viewerGallery.length, new Set(viewerGallery.map((item) => item.key)).size);
  for (const item of gallery) assert.equal(viewerGallery[getViewerIndex(item.key)].src, item.src);
  // The closing portrait is intentionally decorative, rather than a viewer button.
  for (const [alias, src] of Object.entries(photos)) {
    if (alias !== "closing") assert.equal(viewerGallery[getViewerIndex(alias)]?.src, src, alias);
  }
  assert.equal(getViewerIndex("missing-image"), -1);
});

test("every visible wedding photo has a bundled preview and every fallback is safe", () => {
  for (const src of new Set([...Object.values(photos), ...viewerGallery.map((item) => item.src)])) {
    assert.match(getPhotoPreview(src) ?? "", /^data:image\/webp;base64,/, String(src));
    assert.equal(photoPlaceholder(src).placeholder, "blur");
  }
  assert.equal(getPhotoPreview(null), undefined);
  assert.deepEqual(photoPlaceholder("/photos/not-present.webp"), {});
});
