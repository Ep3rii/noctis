import type {HSLA} from '../../utils/color';
import {scale, scaleClamped} from '../../utils/math';

// Num cinza, luminosidade até este valor conta como preto (e a partir de 1
// menos ele, como branco): o fundo #0f0f0f do YouTube e o texto #f1f1f1 caem
// exatamente na cor calibrada, em vez de num cinza quase igual a ela. Cores
// vivas não passam por isso, para manter o tom original, nem fundos quase
// brancos, onde sites claros usam degradês sutis.
const EXTREME_LIGHTNESS = 0.06;

export function scaleGrayFromBlack(l: number, outBlack: number, outMiddle: number): number {
    return scaleClamped(l, EXTREME_LIGHTNESS, 0.5, outBlack, outMiddle);
}

export function scaleGrayFromWhite(l: number, outMiddle: number, outWhite: number): number {
    return scaleClamped(l, 0.5, 1 - EXTREME_LIGHTNESS, outMiddle, outWhite);
}

// Modo Claro: espelho do modo Escuro. O que é escuro vira claro e o que já é
// claro continua claro, de modo que um site escuro também fica claro e nada
// fica misturado. Fundos nunca ficam abaixo deste valor; textos, nunca acima
// do outro, para o texto mais claro ainda passar do contraste AA no branco.
const MIN_LIGHT_BG_LIGHTNESS = 0.6;
const MAX_LIGHT_FG_LIGHTNESS = 0.45;

function isBlueHue(h: number): boolean {
    return h > 200 && h < 280;
}

function withPoleTint({l, a}: HSLA, pole: HSLA): HSLA {
    return {h: pole.h, s: pole.s, l, a};
}

export function modifyLightBgHSL(hsl: HSLA, pole: HSLA): HSLA {
    const {h, s, l, a} = hsl;
    const isDark = l < 0.5;
    // Azul-marinho muito escuro (comum em temas escuros) conta como neutro.
    const isNeutral = s < 0.12 || (isDark && l < 0.2 && isBlueHue(h)) || (!isDark && l > 0.8 && isBlueHue(h));
    if (isNeutral) {
        const lx = isDark ?
            scaleGrayFromBlack(l, pole.l, MIN_LIGHT_BG_LIGHTNESS) :
            scale(l, 0.5, 1, MIN_LIGHT_BG_LIGHTNESS, pole.l);
        return withPoleTint({h, s, l: lx, a}, pole);
    }
    const lx = isDark ?
        scale(l, 0, 0.5, pole.l, MIN_LIGHT_BG_LIGHTNESS) :
        scale(l, 0.5, 1, MIN_LIGHT_BG_LIGHTNESS, pole.l);
    return {h, s, l: lx, a};
}

export function modifyLightFgHSL(hsl: HSLA, pole: HSLA): HSLA {
    const {h, s, l, a} = hsl;
    const isDark = l < 0.5;
    const isNeutral = l > 0.8 || s < 0.24;
    if (isNeutral) {
        const lx = isDark ?
            scaleGrayFromBlack(l, pole.l, MAX_LIGHT_FG_LIGHTNESS) :
            scaleGrayFromWhite(l, MAX_LIGHT_FG_LIGHTNESS, pole.l);
        return withPoleTint({h, s, l: lx, a}, pole);
    }
    const lx = isDark ?
        scale(l, 0, 0.5, pole.l, MAX_LIGHT_FG_LIGHTNESS) :
        scale(l, 0.5, 1, MAX_LIGHT_FG_LIGHTNESS, pole.l);
    return {h, s, l: lx, a};
}

// Bordas quase pretas ou quase brancas são as discretas de cada tipo de site
// (cinza claro num site claro, cinza escuro num escuro): ficam claras e suaves
// sobre o branco. As de tom médio ficam mais marcadas.
export function modifyLightBorderHSL(hsl: HSLA, pole: HSLA): HSLA {
    const {h, s, l, a} = hsl;
    const isNeutral = l < 0.2 || l > 0.8 || s < 0.24;
    const distanceFromMiddle = Math.abs(2 * l - 1);
    const lx = scale(distanceFromMiddle, 0, 1, 0.5, 0.85);
    return isNeutral ? withPoleTint({h, s, l: lx, a}, pole) : {h, s, l: lx, a};
}
