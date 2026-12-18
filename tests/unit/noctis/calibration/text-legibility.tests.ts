import {DEFAULT_THEME} from '../../../../src/defaults';
import type {Theme} from '../../../../src/definitions';
import {modifyForegroundColor} from '../../../../src/inject/dynamic-theme/modify-colors';
import {parse} from '../../../../src/utils/color';
import {getContrastRatio, MIN_LEGIBLE_CONTRAST} from '../../../../src/utils/contrast';

const DARK: Theme = {...DEFAULT_THEME, mode: 1};
const LIGHT: Theme = {...DEFAULT_THEME, mode: 0};

function fg(color: string, theme: Theme): string {
    return modifyForegroundColor(parse(color)!, theme, false);
}

describe('Texto só muda se ficaria ilegível', () => {
    it('o limite é o contraste AA da WCAG (4,5:1)', () => {
        expect(MIN_LEGIBLE_CONTRAST).toBe(4.5);
    });

    it('no modo Escuro, texto que já é legível no fundo #121212 fica com a cor original', () => {
        expect(fg('#ffffff', DARK)).toBe('#ffffff');
        expect(fg('#f1f1f1', DARK)).toBe('#f1f1f1');
        expect(fg('#ff0000', DARK)).toBe('#ff0000');
        expect(fg('#ffd700', DARK)).toBe('#ffd700');
    });

    it('no modo Claro, texto que já é legível no branco fica com a cor original', () => {
        expect(fg('#000000', LIGHT)).toBe('#000000');
        expect(fg('#202122', LIGHT)).toBe('#202122');
        expect(fg('#0645ad', LIGHT)).toBe('#0645ad');
    });

    it('texto ilegível é recolorido e passa a ser legível no fundo base', () => {
        const darkBase = parse(DARK.darkSchemeBackgroundColor)!;
        ['#000000', '#0645ad', '#555555', '#008000'].forEach((color) => {
            const result = fg(color, DARK);
            expect(result).not.toBe(color);
            expect(getContrastRatio(parse(result)!, darkBase)).toBeGreaterThanOrEqual(MIN_LEGIBLE_CONTRAST);
        });
    });

    it('ajustes do usuário (brilho) continuam valendo para o texto mantido', () => {
        const dimmer = {...DARK, brightness: 50};
        expect(fg('#ffffff', dimmer)).not.toBe('#ffffff');
    });
});
