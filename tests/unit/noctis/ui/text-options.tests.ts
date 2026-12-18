import {DEFAULT_THEME} from '../../../../src/defaults';
import {
    MIN_FONT_SIZE_OPTIONS,
    buildReadingTextChange,
    buildSharpTextChange,
    buildStrictContrastChange,
    isReadingText,
    isSharpText,
    isStrictContrast,
} from '../../../../src/ui/text-options';

describe('Opções de texto do painel', () => {
    it('nada ligado no tema padrão', () => {
        expect(isSharpText(DEFAULT_THEME)).toBe(false);
        expect(isReadingText(DEFAULT_THEME)).toBe(false);
        expect(isStrictContrast(DEFAULT_THEME)).toBe(false);
    });

    it('"Nítido" liga um contorno leve e desliga zerando', () => {
        expect(buildSharpTextChange(true)).toEqual({textStroke: 0.3});
        expect(buildSharpTextChange(false)).toEqual({textStroke: 0});
        expect(isSharpText({...DEFAULT_THEME, textStroke: 0.3})).toBe(true);
    });

    it('"Leitura" liga a fonte das Configurações e o espaçamento 1,6', () => {
        expect(buildReadingTextChange(true)).toEqual({useFont: true, lineHeight: 1.6});
        expect(buildReadingTextChange(false)).toEqual({useFont: false, lineHeight: 0});
        expect(isReadingText({...DEFAULT_THEME, useFont: true, lineHeight: 1.6})).toBe(true);
        expect(isReadingText({...DEFAULT_THEME, useFont: true, lineHeight: 0})).toBe(false);
    });

    it('"AAA" troca o contraste mínimo', () => {
        expect(buildStrictContrastChange(true)).toEqual({textContrast: 'aaa'});
        expect(buildStrictContrastChange(false)).toEqual({textContrast: 'aa'});
    });

    it('tamanhos mínimos oferecidos: desligado, 12, 14 e 16 px', () => {
        expect(MIN_FONT_SIZE_OPTIONS).toEqual([0, 12, 14, 16]);
    });
});
