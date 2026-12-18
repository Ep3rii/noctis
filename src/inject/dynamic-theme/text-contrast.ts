import type {HSLA} from '../../utils/color';
import {hslToRGB} from '../../utils/color';
import {getContrastRatio} from '../../utils/contrast';

type ForegroundHSLModifier = (hsl: HSLA, fgPole: HSLA) => HSLA;
type ContrastedHSLModifier = (hsl: HSLA, fgPole: HSLA, bgPole: HSLA) => HSLA;

// Passos da busca binária: 12 bastam para a precisão de uma cor em 8 bits.
const SEARCH_STEPS = 12;

// Aproxima a luminosidade do texto da luminosidade do polo do texto até o
// contraste mínimo com o fundo base, com a menor mudança possível e o mesmo
// tom. Se nem assim chegar lá, usa a própria cor do polo.
export function raiseContrast(hsl: HSLA, fgPole: HSLA, bgPole: HSLA, minRatio: number): HSLA {
    const background = hslToRGB(bgPole);
    const ratioAt = (l: number) => getContrastRatio(hslToRGB({...hsl, l}), background);
    if (ratioAt(hsl.l) >= minRatio) {
        return hsl;
    }
    if (ratioAt(fgPole.l) < minRatio) {
        return {h: fgPole.h, s: fgPole.s, l: fgPole.l, a: hsl.a};
    }
    let failing = hsl.l;
    let passing = fgPole.l;
    for (let step = 0; step < SEARCH_STEPS; step++) {
        const middle = (failing + passing) / 2;
        if (ratioAt(middle) >= minRatio) {
            passing = middle;
        } else {
            failing = middle;
        }
    }
    return {...hsl, l: passing};
}

// Uma função estável por (modificador, nível): o cache de cores do motor usa
// a identidade da função como chave.
const contrastedModifiers = new Map<ForegroundHSLModifier, Map<number, ContrastedHSLModifier>>();

export function withMinContrast(modify: ForegroundHSLModifier, minRatio: number): ContrastedHSLModifier {
    let byRatio = contrastedModifiers.get(modify);
    if (!byRatio) {
        byRatio = new Map();
        contrastedModifiers.set(modify, byRatio);
    }
    let contrasted = byRatio.get(minRatio);
    if (!contrasted) {
        contrasted = (hsl, fgPole, bgPole) => raiseContrast(modify(hsl, fgPole), fgPole, bgPole, minRatio);
        byRatio.set(minRatio, contrasted);
    }
    return contrasted;
}
