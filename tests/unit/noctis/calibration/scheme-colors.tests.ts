import {DEFAULT_COLORS, DEFAULT_THEME} from '../../../../src/defaults';
import type {Theme} from '../../../../src/definitions';
import {modifyBackgroundColor, modifyBorderColor, modifyForegroundColor} from '../../../../src/inject/dynamic-theme/modify-colors';
import type {RGBA} from '../../../../src/utils/color';
import {parse, rgbToHSL} from '../../../../src/utils/color';
import {getContrastRatio} from '../../../../src/utils/contrast';

const DARK: Theme = {...DEFAULT_THEME, mode: 1};
const LIGHT: Theme = {...DEFAULT_THEME, mode: 0};

function hex(color: string): RGBA {
    return parse(color)!;
}

// Sem registrar variáveis de paleta: só o cálculo da cor.
function bg(color: string, theme: Theme): string {
    return modifyBackgroundColor(hex(color), theme, false);
}

function fg(color: string, theme: Theme): string {
    return modifyForegroundColor(hex(color), theme, false);
}

function border(color: string, theme: Theme): string {
    return modifyBorderColor(hex(color), theme, false);
}

function lightness(color: string): number {
    return rgbToHSL(hex(color)).l;
}

function isGray(color: string): boolean {
    const {r, g, b} = hex(color);
    return r === g && g === b;
}

describe('Calibração das cores padrão', () => {
    it('modo Escuro: fundo #121212 e texto #e6e6e6', () => {
        expect(DEFAULT_COLORS.darkScheme).toEqual({background: '#121212', text: '#e6e6e6'});
        expect(DEFAULT_THEME.darkSchemeBackgroundColor).toBe('#121212');
        expect(DEFAULT_THEME.darkSchemeTextColor).toBe('#e6e6e6');
    });

    it('modo Claro: fundo branco #ffffff e texto #1f1f1f, sem tom de sépia', () => {
        expect(DEFAULT_COLORS.lightScheme).toEqual({background: '#ffffff', text: '#1f1f1f'});
        expect(DEFAULT_THEME.lightSchemeBackgroundColor).toBe('#ffffff');
        expect(DEFAULT_THEME.lightSchemeTextColor).toBe('#1f1f1f');
    });

    it('o par do modo Escuro tem contraste de pelo menos 15:1', () => {
        expect(getContrastRatio(hex('#121212'), hex('#e6e6e6'))).toBeGreaterThanOrEqual(15);
    });

    it('o par do modo Claro tem contraste de pelo menos 16:1', () => {
        expect(getContrastRatio(hex('#ffffff'), hex('#1f1f1f'))).toBeGreaterThanOrEqual(16);
    });
});

describe('Modo Escuro calibrado', () => {
    it('fundo branco de site claro vira #121212', () => {
        expect(bg('#ffffff', DARK)).toBe('#121212');
    });

    it('degradês sutis de site claro continuam degradês', () => {
        expect(bg('#f6f6f6', DARK)).not.toBe(bg('#ffffff', DARK));
    });

    it('fundo preto ou quase preto de site escuro também vira #121212', () => {
        expect(bg('#000000', DARK)).toBe('#121212');
        expect(bg('#0f0f0f', DARK)).toBe('#121212');
    });

    it('superfícies elevadas de site escuro continuam mais claras que a base, em ordem', () => {
        const base = lightness(bg('#0f0f0f', DARK));
        const raised = lightness(bg('#272727', DARK));
        const higher = lightness(bg('#3f3f3f', DARK));
        expect(raised).toBeGreaterThan(base);
        expect(higher).toBeGreaterThan(raised);
    });

    it('texto preto de site claro e texto branco de site escuro viram #e6e6e6', () => {
        expect(fg('#000000', DARK)).toBe('#e6e6e6');
        expect(fg('#ffffff', DARK)).toBe('#e6e6e6');
        expect(fg('#f1f1f1', DARK)).toBe('#e6e6e6');
    });

    it('texto secundário continua distinguível do principal', () => {
        expect(lightness(fg('#aaaaaa', DARK))).toBeLessThan(lightness(fg('#f1f1f1', DARK)));
    });
});

describe('Modo Claro de verdade', () => {
    it('fundo preto ou quase preto de site escuro vira branco', () => {
        expect(bg('#000000', LIGHT)).toBe('#ffffff');
        expect(bg('#0f0f0f', LIGHT)).toBe('#ffffff');
    });

    it('fundo branco de site claro continua branco, e os quase brancos mantêm a nuance', () => {
        expect(bg('#ffffff', LIGHT)).toBe('#ffffff');
        expect(lightness(bg('#f6f6f6', LIGHT))).toBeGreaterThanOrEqual(0.97);
        expect(bg('#f6f6f6', LIGHT)).not.toBe('#ffffff');
    });

    it('fundos neutros saem cinza puro, sem amarelado', () => {
        ['#000000', '#272727', '#808080', '#dddddd', '#ffffff'].forEach((color) => {
            expect(isGray(bg(color, LIGHT))).toBe(true);
        });
    });

    it('superfícies elevadas de site escuro viram cinzas claros distintos, sem virar escuros', () => {
        const base = lightness(bg('#0f0f0f', LIGHT));
        const raised = lightness(bg('#272727', LIGHT));
        const higher = lightness(bg('#3f3f3f', LIGHT));
        expect(raised).toBeLessThan(base);
        expect(higher).toBeLessThan(raised);
        expect(higher).toBeGreaterThanOrEqual(0.6);
    });

    it('nenhum fundo fica escuro no modo Claro', () => {
        ['#000000', '#1a1a2e', '#3f3f3f', '#5a1010', '#808080'].forEach((color) => {
            expect(lightness(bg(color, LIGHT))).toBeGreaterThanOrEqual(0.6);
        });
    });

    it('fundo colorido escuro vira a versão clara da mesma cor', () => {
        const darkRed = rgbToHSL(hex('#5a1010'));
        const result = rgbToHSL(hex(bg('#5a1010', LIGHT)));
        expect(result.h).toBeCloseTo(darkRed.h, 0);
        expect(result.l).toBeGreaterThan(0.6);
    });

    it('texto branco de site escuro e texto preto de site claro viram #1f1f1f', () => {
        expect(fg('#ffffff', LIGHT)).toBe('#1f1f1f');
        expect(fg('#f1f1f1', LIGHT)).toBe('#1f1f1f');
        expect(fg('#000000', LIGHT)).toBe('#1f1f1f');
    });

    it('texto secundário de site escuro fica mais claro que o principal, mas legível (AA)', () => {
        const secondary = fg('#aaaaaa', LIGHT);
        expect(lightness(secondary)).toBeGreaterThan(lightness(fg('#f1f1f1', LIGHT)));
        expect(getContrastRatio(hex(secondary), hex('#ffffff'))).toBeGreaterThanOrEqual(4.5);
    });

    it('link azul claro de site escuro vira azul escuro legível sobre branco (AA)', () => {
        const link = fg('#3ea6ff', LIGHT);
        const hue = rgbToHSL(hex(link)).h;
        expect(hue).toBeGreaterThan(190);
        expect(hue).toBeLessThan(230);
        expect(getContrastRatio(hex(link), hex('#ffffff'))).toBeGreaterThanOrEqual(4.5);
    });

    it('bordas de site claro e de site escuro ficam visíveis e discretas sobre o branco', () => {
        ['#dddddd', '#303030', '#ffffff', '#000000'].forEach((color) => {
            const l = lightness(border(color, LIGHT));
            expect(l).toBeGreaterThanOrEqual(0.5);
            expect(l).toBeLessThanOrEqual(0.9);
        });
    });
});
