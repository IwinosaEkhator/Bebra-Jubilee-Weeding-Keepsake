// Pure calculations shared by the scroll, gallery and envelope interactions.
export function anchoredScrollTop(scrollTop: number, actualTop: number, desiredTop: number) {
  return Math.max(0, scrollTop + actualTop - desiredTop);
}

export function getRailPosition(left: number, travel: number, stops: readonly number[]) {
  const progress = travel > 0 ? Math.max(0, Math.min(1, left / travel)) : 0;
  const renderedLeft = progress * travel;
  const current = !stops.length || progress <= .001 ? 0
    : progress >= .999 ? stops.length - 1
    : stops.reduce((best, stop, index) =>
      Math.abs(stop - renderedLeft) < Math.abs(stops[best] - renderedLeft) ? index : best, 0);
  return { progress, renderedLeft, current };
}

export function isImmediateChapterJump(hash: string, distance: number, viewportHeight: number, reducedMotion: boolean, keyboard = false) {
  return reducedMotion || keyboard || hash === "#archive-after" || hash === "#archive-collection" || distance > viewportHeight * 2.5;
}

export function shouldPushChapterHistory(currentHash: string, nextHash: string) {
  return nextHash.startsWith("#") && nextHash.length > 1 && currentHash !== nextHash;
}

export function wrapViewerIndex(index: number, delta: number, count: number) {
  return count > 0 ? ((index + delta) % count + count) % count : 0;
}

export function getViewerLayers(active: number, displayed: number | null): number[] {
  return displayed !== null && displayed !== active ? [displayed, active] : [active];
}

export function canCommitViewerLoad(requested: number | null, index: number, dismissing: boolean) {
  return !dismissing && requested === index;
}
