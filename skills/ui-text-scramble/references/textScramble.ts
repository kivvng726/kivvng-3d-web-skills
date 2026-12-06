const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&/<>[]';

export function textScramble(element: HTMLElement, finalText = element.dataset.text ?? element.textContent ?? '', duration = 380) {
  const previous = Number(element.dataset.raf ?? 0);
  if (previous) cancelAnimationFrame(previous);
  element.dataset.text = finalText;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    element.textContent = finalText;
    return;
  }
  const started = performance.now();
  const frame = (now: number) => {
    const progress = Math.min(1, (now - started) / duration);
    const resolved = Math.floor(progress * finalText.length);
    element.textContent = [...finalText].map((char, index) => {
      if (/\s/.test(char) || index < resolved) return char;
      return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
    }).join('');
    if (progress < 1) element.dataset.raf = String(requestAnimationFrame(frame));
    else element.textContent = finalText;
  };
  element.dataset.raf = String(requestAnimationFrame(frame));
}

export function bindTextScramble(element: HTMLElement, duration = 360) {
  element.dataset.text = element.textContent ?? '';
  const run = () => textScramble(element, element.dataset.text, duration);
  element.addEventListener('pointerenter', run);
  element.addEventListener('focus', run);
}
