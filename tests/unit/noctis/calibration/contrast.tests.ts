import {getContrastRatio, getRelativeLuminance} from '../../../../src/utils/contrast';

describe('Contraste (WCAG 2.x)', () => {
    it('branco tem luminância 1 e preto 0', () => {
        expect(getRelativeLuminance({r: 255, g: 255, b: 255, a: 1})).toBeCloseTo(1, 5);
        expect(getRelativeLuminance({r: 0, g: 0, b: 0, a: 1})).toBeCloseTo(0, 5);
    });

    it('preto sobre branco tem contraste 21:1, em qualquer ordem', () => {
        const black = {r: 0, g: 0, b: 0, a: 1};
        const white = {r: 255, g: 255, b: 255, a: 1};
        expect(getContrastRatio(black, white)).toBeCloseTo(21, 5);
        expect(getContrastRatio(white, black)).toBeCloseTo(21, 5);
    });

    it('cinza #777777 sobre branco fica perto de 4,48:1', () => {
        expect(getContrastRatio({r: 0x77, g: 0x77, b: 0x77, a: 1}, {r: 255, g: 255, b: 255, a: 1})).toBeCloseTo(4.48, 2);
    });
});
