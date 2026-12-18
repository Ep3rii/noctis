import {decideBackgroundImageTreatment} from '../../../src/inject/dynamic-theme/background-image-treatment';
import type {BackgroundImageTraits} from '../../../src/inject/dynamic-theme/background-image-treatment';

const LIGHT_LARGE_PHOTO: BackgroundImageTraits = {isDark: false, isLight: true, isTransparent: false, width: 1200};
const LIGHT_PATTERN: BackgroundImageTraits = {...LIGHT_LARGE_PHOTO, width: 64};
const LIGHT_SOLID: BackgroundImageTraits = {...LIGHT_PATTERN, width: 8};
const DARK_PHOTO: BackgroundImageTraits = {...LIGHT_LARGE_PHOTO, isDark: true, isLight: false};
const DARK_ICON: BackgroundImageTraits = {isDark: true, isLight: false, isTransparent: true, width: 24};
const LIGHT_ICON: BackgroundImageTraits = {...DARK_ICON, isDark: false, isLight: true};
const NEUTRAL_IMAGE: BackgroundImageTraits = {...LIGHT_PATTERN, isLight: false};

const DARK_MODE = 1;
const LIGHT_MODE = 0;

describe('decideBackgroundImageTreatment', () => {
    test('"smart" (padrão) nunca esconde, inverte nem recolore fotos, padrões ou imagens opacas', () => {
        [LIGHT_LARGE_PHOTO, LIGHT_PATTERN, LIGHT_SOLID, DARK_PHOTO, NEUTRAL_IMAGE].forEach((traits) => {
            expect(decideBackgroundImageTreatment(traits, 'smart', DARK_MODE)).toBe('keep');
            expect(decideBackgroundImageTreatment(traits, 'smart', LIGHT_MODE)).toBe('keep');
        });
    });

    test('"smart" inverte só o ícone transparente que sumiria no fundo do modo', () => {
        expect(decideBackgroundImageTreatment(DARK_ICON, 'smart', DARK_MODE)).toBe('invert-icon');
        expect(decideBackgroundImageTreatment(LIGHT_ICON, 'smart', LIGHT_MODE)).toBe('invert-icon');
        expect(decideBackgroundImageTreatment(LIGHT_ICON, 'smart', DARK_MODE)).toBe('keep');
        expect(decideBackgroundImageTreatment(DARK_ICON, 'smart', LIGHT_MODE)).toBe('keep');
    });

    test('ícones de 1 ou 2 px (linhas, espaçadores) não contam como ícone', () => {
        expect(decideBackgroundImageTreatment({...DARK_ICON, width: 2}, 'smart', DARK_MODE)).toBe('keep');
    });

    test('"preserve" nunca mexe em imagem de fundo, nem em ícone', () => {
        [LIGHT_LARGE_PHOTO, DARK_ICON, LIGHT_ICON, LIGHT_PATTERN].forEach((traits) => {
            expect(decideBackgroundImageTreatment(traits, 'preserve', DARK_MODE)).toBe('keep');
            expect(decideBackgroundImageTreatment(traits, 'preserve', LIGHT_MODE)).toBe('keep');
        });
    });

    test('"dim" escurece imagens claras opacas no modo Escuro, por escolha do usuário', () => {
        expect(decideBackgroundImageTreatment(LIGHT_LARGE_PHOTO, 'dim', DARK_MODE)).toBe('dim-light');
        expect(decideBackgroundImageTreatment(LIGHT_PATTERN, 'dim', DARK_MODE)).toBe('dim-light');
        expect(decideBackgroundImageTreatment(DARK_ICON, 'dim', DARK_MODE)).toBe('invert-icon');
    });

    test('"dim" no modo Claro age como "smart"', () => {
        expect(decideBackgroundImageTreatment(LIGHT_PATTERN, 'dim', LIGHT_MODE)).toBe('keep');
        expect(decideBackgroundImageTreatment(LIGHT_ICON, 'dim', LIGHT_MODE)).toBe('invert-icon');
    });
});
