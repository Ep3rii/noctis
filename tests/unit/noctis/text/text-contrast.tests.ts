import {DEFAULT_THEME} from '../../../../src/defaults';
import type {Theme} from '../../../../src/definitions';
import {modifyForegroundColor} from '../../../../src/inject/dynamic-theme/modify-colors';
import {parse} from '../../../../src/utils/color';
import {getContrastRatio, getMinTextContrast} from '../../../../src/utils/contrast';

const DARK: Theme = {...DEFAULT_THEME, mode: 1};
const LIGHT: Theme = {...DEFAULT_THEME, mode: 0};
const DARK_AAA: Theme = {...DARK, textContrast: 'aaa'};
const LIGHT_AAA: Theme = {...LIGHT, textContrast: 'aaa'};

// Cores comuns de texto em sites claros e escuros, incluindo as difíceis.
const SAMPLE_TEXT_COLORS = [
    '#000000', '#202122', '#555555', '#767676', '#999999', '#aaaaaa', '#cccccc', '#f1f1f1', '#ffffff',
    '#0645ad', '#1a0dab', '#3ea6ff', '#008000', '#00ff00', '#ff0000', '#b00020', '#ff9800', '#ffd700',
    '#800080', '#e91e63', '#4b0082', '#00bcd4', '#795548', '#607d8b',
];

function fg(color: string, theme: Theme): string {
    return modifyForegroundColor(parse(color)!, theme, false);
}

function contrastOnBase(color: string, theme: Theme): number {
    const base = theme.mode === 1 ? theme.darkSchemeBackgroundColor : theme.lightSchemeBackgroundColor;
    return getContrastRatio(parse(color)!, parse(base)!);
}

describe('Contraste mínimo do texto', () => {
    it('AA exige 4,5:1 e AAA exige 7:1; AA é o padrão', () => {
        expect(getMinTextContrast('aa')).toBe(4.5);
        expect(getMinTextContrast('aaa')).toBe(7);
        expect(DEFAULT_THEME.textContrast).toBe('aa');
    });

    [DARK, LIGHT, DARK_AAA, LIGHT_AAA].forEach((theme) => {
        const label = `${theme.mode === 1 ? 'Escuro' : 'Claro'} ${theme.textContrast.toUpperCase()}`;
        it(`${label}: todo texto termina com pelo menos o contraste exigido no fundo base`, () => {
            // Margem de 0,05 para o arredondamento da cor em 8 bits.
            const minRatio = getMinTextContrast(theme.textContrast) - 0.05;
            const failures = SAMPLE_TEXT_COLORS
                .map((color) => ({color, result: fg(color, theme), ratio: contrastOnBase(fg(color, theme), theme)}))
                .filter(({ratio}) => ratio < minRatio);
            expect(failures).toEqual([]);
        });
    });

    it('em AAA, texto entre 4,5:1 e 7:1 deixa de ficar como está e é recolorido', () => {
        // #808080 sobre #121212 ≈ 4,7:1: passa em AA, não em AAA.
        expect(fg('#808080', DARK)).toBe('#808080');
        expect(fg('#808080', DARK_AAA)).not.toBe('#808080');
    });

    it('a cor recolorida mantém o tom (vermelho continua vermelho)', () => {
        const {r, g, b} = parse(fg('#b00020', DARK_AAA))!;
        expect(r).toBeGreaterThan(g);
        expect(r).toBeGreaterThan(b);
    });
});
