import {formatThemeAdjustmentValue, getThemeAdjustmentFillPercent, THEME_ADJUSTMENT_RANGES} from '../../../../src/ui/popup/noctis-panel/model/theme-adjustment';

describe('formatThemeAdjustmentValue', () => {
    test('brightness and contrast are shown relative to the neutral 100, with a sign', () => {
        expect(formatThemeAdjustmentValue('brightness', 85)).toBe('-15');
        expect(formatThemeAdjustmentValue('contrast', 125)).toBe('+25');
        expect(formatThemeAdjustmentValue('brightness', 100)).toBe('0');
    });

    test('sepia and grayscale are shown as plain amounts', () => {
        expect(formatThemeAdjustmentValue('sepia', 20)).toBe('20');
        expect(formatThemeAdjustmentValue('grayscale', 0)).toBe('0');
    });
});

describe('THEME_ADJUSTMENT_RANGES', () => {
    test('keep the limits used by the theme engine', () => {
        expect(THEME_ADJUSTMENT_RANGES.brightness).toEqual({min: 50, max: 150, step: 5, neutral: 100});
        expect(THEME_ADJUSTMENT_RANGES.sepia).toEqual({min: 0, max: 100, step: 5, neutral: 0});
    });
});

describe('getThemeAdjustmentFillPercent', () => {
    test('maps the value to its position on the slider track', () => {
        expect(getThemeAdjustmentFillPercent('brightness', 50)).toBe(0);
        expect(getThemeAdjustmentFillPercent('brightness', 100)).toBe(50);
        expect(getThemeAdjustmentFillPercent('sepia', 20)).toBe(20);
    });
});
