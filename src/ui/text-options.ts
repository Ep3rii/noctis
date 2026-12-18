import type {Theme} from '../definitions';

// Contorno leve: deixa a letra mais encorpada sem borrar.
const SHARP_TEXT_STROKE_PX = 0.3;
// Espaçamento entre linhas recomendado para leitura contínua (WCAG 1.4.12 pede ao menos 1,5).
const READING_LINE_HEIGHT = 1.6;

export const MIN_FONT_SIZE_OPTIONS: readonly number[] = [0, 12, 14, 16];

export function isSharpText(theme: Theme): boolean {
    return theme.textStroke > 0;
}

export function buildSharpTextChange(isOn: boolean): Partial<Theme> {
    return {textStroke: isOn ? SHARP_TEXT_STROKE_PX : 0};
}

// "Leitura" = fonte escolhida nas Configurações + espaçamento entre linhas.
export function isReadingText(theme: Theme): boolean {
    return theme.useFont && theme.lineHeight > 0;
}

export function buildReadingTextChange(isOn: boolean): Partial<Theme> {
    return {useFont: isOn, lineHeight: isOn ? READING_LINE_HEIGHT : 0};
}

export function isStrictContrast(theme: Theme): boolean {
    return theme.textContrast === 'aaa';
}

export function buildStrictContrastChange(isOn: boolean): Partial<Theme> {
    return {textContrast: isOn ? 'aaa' : 'aa'};
}
