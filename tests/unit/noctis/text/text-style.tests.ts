import {DEFAULT_THEME} from '../../../../src/defaults';
import {createTextStyle, hasTextStyle} from '../../../../src/generators/text-style';

describe('Estilo de texto', () => {
    it('sem opções de texto ligadas não há estilo', () => {
        expect(hasTextStyle(DEFAULT_THEME)).toBe(false);
    });

    it('espaçamento de leitura vale só para blocos de texto', () => {
        const theme = {...DEFAULT_THEME, lineHeight: 1.6};
        expect(hasTextStyle(theme)).toBe(true);
        const css = createTextStyle(theme);
        expect(css).toContain('line-height: 1.6 !important;');
        expect(css).toMatch(/p, li, dd, dt, blockquote, figcaption, td, th[^{]*\{\s*line-height/);
        expect(css).not.toMatch(/\*:not\([^{]*\{[^}]*line-height/);
    });

    it('fonte e contorno continuam como antes', () => {
        const css = createTextStyle({...DEFAULT_THEME, useFont: true, fontFamily: 'Georgia', textStroke: 0.3});
        expect(css).toContain('font-family: Georgia !important;');
        expect(css).toContain('-webkit-text-stroke: 0.3px !important;');
        expect(css).not.toContain('line-height');
    });
});
