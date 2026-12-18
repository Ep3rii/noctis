import {applyMinFontSize} from '../../../../src/inject/dynamic-theme/min-font-size';

describe('applyMinFontSize', () => {
    it('desligado (0) não reescreve nada', () => {
        expect(applyMinFontSize('11px', 0)).toBe('');
    });

    it('garante o mínimo mantendo o valor original quando ele já é maior', () => {
        expect(applyMinFontSize('11px', 14)).toBe('max(14px, 11px)');
        expect(applyMinFontSize('0.75em', 14)).toBe('max(14px, 0.75em)');
        expect(applyMinFontSize('80%', 14)).toBe('max(14px, 80%)');
        expect(applyMinFontSize('clamp(10px, 2vw, 18px)', 14)).toBe('max(14px, clamp(10px, 2vw, 18px))');
    });

    it('palavras-chave absolutas viram o tamanho correspondente em px', () => {
        expect(applyMinFontSize('x-small', 14)).toBe('max(14px, 10px)');
        expect(applyMinFontSize('small', 14)).toBe('max(14px, 13px)');
    });

    it('smaller e larger viram a proporção do Chrome (1,2) em relação ao pai', () => {
        expect(applyMinFontSize('smaller', 14)).toBe('max(14px, 0.833em)');
        expect(applyMinFontSize('larger', 14)).toBe('max(14px, 1.2em)');
    });

    it('palavras-chave globais ficam como estão', () => {
        ['inherit', 'initial', 'unset', 'revert'].forEach((value) => {
            expect(applyMinFontSize(value, 14)).toBe('');
        });
    });

    it('zero (texto escondido de propósito) fica como está', () => {
        expect(applyMinFontSize('0', 14)).toBe('');
        expect(applyMinFontSize('0px', 14)).toBe('');
    });
});
