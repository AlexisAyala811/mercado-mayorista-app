// Spec 035: what can be measured of a screen in the browser: text contrast,
// touch areas, content that leaves the screen, cut text and unnamed controls.
import type { Page } from '@playwright/test';

export type Finding = { text: string; detail: string };
export type Measure = {
  contrast: Finding[];
  small: Finding[];
  overflow: Finding[];
  cut: Finding[];
  unnamed: Finding[];
  tiny: Finding[];
  pageWidth: number;
};

export function measureScreen(page: Page): Promise<Measure> {
  return page.evaluate(() => {
    type Rgba = [number, number, number, number];
    const parse = (value: string): Rgba | null => {
      const parts = value.match(/[\d.]+/g)?.map(Number);
      return parts && parts.length >= 3 ? [parts[0]!, parts[1]!, parts[2]!, parts[3] ?? 1] : null;
    };
    const blend = (top: Rgba, base: Rgba): Rgba => [0, 1, 2].map((i) => top[i]! * top[3] + base[i]! * (1 - top[3])).concat(1) as Rgba;
    const luminance = (color: Rgba) => {
      const [r, g, b] = color.slice(0, 3).map((channel) => {
        const value = channel! / 255;
        return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const ratio = (a: Rgba, b: Rgba) => {
      const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
      return (high! + 0.05) / (low! + 0.05);
    };
    const background = (element: Element) => {
      const layers: Rgba[] = [];
      for (let node: Element | null = element; node; node = node.parentElement) {
        const color = parse(getComputedStyle(node).backgroundColor);
        if (!color || color[3] === 0) continue;
        layers.push(color);
        if (color[3] === 1) break;
      }
      return layers.reverse().reduce((base, layer) => blend(layer, base), [255, 255, 255, 1] as Rgba);
    };
    const hidden = (element: Element) => {
      if (element.closest('[aria-hidden="true"], [inert]')) return true;
      for (let node: Element | null = element; node; node = node.parentElement) {
        const style = getComputedStyle(node);
        if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return true;
      }
      const box = element.getBoundingClientRect();
      if (box.width <= 1 || box.height <= 1) return true;
      // A screen kept mounted under the current one is covered: skip it.
      const x = Math.min(Math.max(box.left + box.width / 2, 0), innerWidth - 1);
      const y = box.top + box.height / 2;
      if (y < 0 || y > innerHeight) return false;
      const top = document.elementFromPoint(x, y);
      return Boolean(top && !element.contains(top) && !top.contains(element) && getComputedStyle(top).pointerEvents !== 'none' && !top.closest('[role="toolbar"], [role="tablist"], [data-testid="bottom-nav"]') && background(top).join() !== background(element).join());
    };
    const disabled = (element: Element) => Boolean(element.closest('[aria-disabled="true"], :disabled'));
    const label = (element: Element) => (element.getAttribute('aria-label') ?? element.textContent ?? element.getAttribute('placeholder') ?? '').trim().replace(/\s+/g, ' ').slice(0, 50);
    const out = { contrast: [] as { text: string; detail: string }[], small: [] as { text: string; detail: string }[], overflow: [] as { text: string; detail: string }[], cut: [] as { text: string; detail: string }[], unnamed: [] as { text: string; detail: string }[], tiny: [] as { text: string; detail: string }[], pageWidth: document.documentElement.scrollWidth };
    const scrollsSideways = (element: Element) => {
      for (let node = element.parentElement; node; node = node.parentElement) {
        const style = getComputedStyle(node);
        if (/(auto|scroll)/.test(style.overflowX) && node.scrollWidth > node.clientWidth + 1) return true;
      }
      return false;
    };
    // Icon fonts draw private-use characters; they are not text to read.
    const readable = (value: string) => /[\p{L}\p{N}]/u.test(value);
    for (const element of Array.from(document.body.querySelectorAll<HTMLElement>('*'))) {
      const own = Array.from(element.childNodes).filter((node) => node.nodeType === 3).map((node) => node.textContent ?? '').join('').trim();
      const isInput = element.matches('input, textarea');
      if ((!own || !readable(own)) && !isInput) continue;
      if (hidden(element)) continue;
      const style = getComputedStyle(element);
      const size = parseFloat(style.fontSize);
      const text = (own || (element as HTMLInputElement).value || '').slice(0, 50);
      const box = element.getBoundingClientRect();
      if (own && size < 12) out.tiny.push({ text, detail: `${size}px` });
      if (own && !disabled(element)) {
        const color = parse(style.color);
        if (color) {
          const base = background(element);
          const value = ratio(blend(color, base), base);
          const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
          if (value < (large ? 3 : 4.5)) out.contrast.push({ text, detail: `${value.toFixed(2)}:1 ${style.color} sobre rgb(${base.slice(0, 3).map(Math.round)}) ${size}px` });
        }
      }
      if ((box.right > innerWidth + 2 || box.left < -2) && !scrollsSideways(element)) out.overflow.push({ text, detail: `${Math.round(box.left)}–${Math.round(box.right)} de ${innerWidth}` });
      if (own && element.scrollWidth > element.clientWidth + 1 && element.clientWidth > 0 && style.overflow !== 'visible') out.cut.push({ text, detail: `${element.clientWidth} de ${element.scrollWidth}px` });
    }
    const controls = '[role="button"], [role="radio"], [role="tab"], [role="checkbox"], [role="switch"], button, input, textarea, a[href]';
    for (const element of Array.from(document.querySelectorAll<HTMLElement>(controls))) {
      if (hidden(element)) continue;
      const box = element.getBoundingClientRect();
      const name = label(element);
      if (box.width < 48 || box.height < 48) out.small.push({ text: name, detail: `${Math.round(box.width)}×${Math.round(box.height)}` });
      const named = element.getAttribute('aria-label') || element.getAttribute('aria-labelledby') || (element.textContent ?? '').match(/[\p{L}\p{N}+×]/u) || (element as HTMLInputElement).labels?.length;
      if (!named) out.unnamed.push({ text: element.getAttribute('placeholder') ?? element.outerHTML.slice(0, 80), detail: element.getAttribute('role') ?? element.tagName });
    }
    return out;
  });
}
