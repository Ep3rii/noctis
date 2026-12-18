export type ThemeAdjustmentKind = 'brightness' | 'contrast' | 'sepia' | 'grayscale';

export interface ThemeAdjustmentRange {
    min: number;
    max: number;
    step: number;
    neutral: number;
}

// Limites do motor de tema (iguais aos controles herdados).
export const THEME_ADJUSTMENT_RANGES: Readonly<Record<ThemeAdjustmentKind, ThemeAdjustmentRange>> = {
    brightness: {min: 50, max: 150, step: 5, neutral: 100},
    contrast: {min: 50, max: 150, step: 5, neutral: 100},
    sepia: {min: 0, max: 100, step: 5, neutral: 0},
    grayscale: {min: 0, max: 100, step: 5, neutral: 0},
};

// Brilho e contraste são mostrados como desvio do neutro (100), com sinal,
// porque "-15" diz mais ao usuário do que "85".
export function formatThemeAdjustmentValue(kind: ThemeAdjustmentKind, value: number): string {
    const {neutral} = THEME_ADJUSTMENT_RANGES[kind];
    if (neutral === 0) {
        return String(value);
    }
    const deviation = value - neutral;
    return deviation > 0 ? `+${deviation}` : String(deviation);
}

// Posição do valor na trilha (0 a 100), usada para pintar a parte já percorrida.
export function getThemeAdjustmentFillPercent(kind: ThemeAdjustmentKind, value: number): number {
    const {min, max} = THEME_ADJUSTMENT_RANGES[kind];
    return Math.round(((value - min) / (max - min)) * 100);
}
