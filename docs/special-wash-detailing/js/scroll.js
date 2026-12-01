import Lenis from "../vendor/lenis/lenis.js";

// Сглаживаем колесо мыши. Сенсорную прокрутку обрабатывает сам браузер.
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(pointer: fine)");
let smoothScroll = null;

function updateScrollMode() {
  const enabled = finePointer.matches && !motionPreference.matches;
  if (!enabled) {
    smoothScroll?.destroy();
    smoothScroll = null;
    return;
  }
  if (smoothScroll) return;

  smoothScroll = new Lenis({
    autoRaf: true,
    smoothWheel: true,
    syncTouch: false,
    lerp: 0.12,
    wheelMultiplier: 1,
    anchors: true,
    respectReducedMotion: true,
    prevent: (node) =>
      node.matches(
        "dialog, .select-popup, input, textarea, select, [data-native-scroll]",
      ),
  });
}

motionPreference.addEventListener("change", updateScrollMode);
finePointer.addEventListener("change", updateScrollMode);
updateScrollMode();
