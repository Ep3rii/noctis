import type {Theme} from '../definitions';

import type {RGBA} from './color';

// Fórmulas da WCAG 2.x: base dos limites de legibilidade (AA = 4,5:1).
// https://www.w3.org/TR/WCAG21/#dfn-relative-luminance

// Contraste mínimo para texto comum: AA (padrão) e AAA, o nível mais exigente.
export const MIN_LEGIBLE_CONTRAST = 4.5;
const MIN_STRICT_CONTRAST = 7;

export function getMinTextContrast(level: Theme['textContrast']): number {
    return level === 'aaa' ? MIN_STRICT_CONTRAST : MIN_LEGIBLE_CONTRAST;
}

function linearizeChannel(channel255: number): number {
    const channel = channel255 / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

export function getRelativeLuminance({r, g, b}: RGBA): number {
    return 0.2126 * linearizeChannel(r) + 0.7152 * linearizeChannel(g) + 0.0722 * linearizeChannel(b);
}

export function getContrastRatio(first: RGBA, second: RGBA): number {
    const firstLuminance = getRelativeLuminance(first);
    const secondLuminance = getRelativeLuminance(second);
    const lighter = Math.max(firstLuminance, secondLuminance);
    const darker = Math.min(firstLuminance, secondLuminance);
    return (lighter + 0.05) / (darker + 0.05);
}

export function isLegibleOn(foreground: RGBA, background: RGBA, minRatio: number = MIN_LEGIBLE_CONTRAST): boolean {
    return getContrastRatio(foreground, background) >= minRatio;
}
