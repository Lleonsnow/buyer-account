import { useLayoutEffect, useRef, type RefObject } from 'react';

const TIMING: KeyframeAnimationOptions = { duration: 220, easing: 'ease-out' };

// Экран уже обновлён, анимация только сглаживает его: блоки доезжают до новых мест, новый текст проявляется.
export function useSmoothChange(container: RefObject<HTMLElement | null>, value: string) {
  const previous = useRef<{ value: string; tops: number[] } | null>(null);

  useLayoutEffect(() => {
    const root = container.current;
    if (!root) return;

    const blocks = Array.from(root.children) as HTMLElement[];
    const tops = blocks.map((block) => block.offsetTop);
    const before = previous.current;
    previous.current = { value, tops };

    if (!before || before.value === value) return;
    if (typeof root.animate !== 'function') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    blocks.forEach((block, index) => {
      const shift = (before.tops[index] ?? 0) - (tops[index] ?? 0);
      if (shift !== 0) {
        block.animate([{ transform: `translateY(${shift}px)` }, { transform: 'none' }], TIMING);
      }
    });
    root.querySelectorAll('[data-fade]').forEach((element) => {
      element.animate([{ opacity: 0.2 }, { opacity: 1 }], TIMING);
    });
  }, [container, value]);
}
