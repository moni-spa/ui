/**
 * Test helper: suppresses CSS transitions/animations & finishes active WAAPI animations
 * for deterministic DOM & visual regression assertions.
 */

const SKIP_ID = 'mn-test-skip-animations';

export function skipAnimations(doc: Document = document): () => void {
  let style = doc.getElementById(SKIP_ID) as HTMLStyleElement | null;
  if (!style) {
    style = doc.createElement('style');
    style.id = SKIP_ID;
    style.textContent =
      '*, *::before, *::after { animation-duration: 0.001ms !important; animation-delay: 0ms !important; transition-duration: 0.001ms !important; transition-delay: 0ms !important; scroll-behavior: auto !important; }';
    doc.head.appendChild(style);
  }
  if (typeof doc.getAnimations === 'function') {
    for (const anim of doc.getAnimations()) {
      try {
        anim.finish();
      } catch {
        anim.cancel();
      }
    }
  }
  return () => {
    doc.getElementById(SKIP_ID)?.remove();
  };
}
