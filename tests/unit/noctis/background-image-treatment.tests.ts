import {decideBackgroundImageTreatment} from '../../../src/inject/dynamic-theme/background-image-treatment';
import type {BackgroundImageTraits} from '../../../src/inject/dynamic-theme/background-image-treatment';

const LIGHT_LARGE_PHOTO: BackgroundImageTraits = {isDark: false, isLight: true, isTransparent: false, isLarge: true, width: 1200, hasSolidColor: false, hasDataURL: false};
const LIGHT_PATTERN: BackgroundImageTraits = {...LIGHT_LARGE_PHOTO, isLarge: false, width: 64, hasDataURL: true};
const LIGHT_SOLID: BackgroundImageTraits = {...LIGHT_PATTERN, hasSolidColor: true};
const DARK_ICON: BackgroundImageTraits = {isDark: true, isLight: false, isTransparent: true, isLarge: false, width: 24, hasSolidColor: false, hasDataURL: true};
const NEUTRAL_IMAGE: BackgroundImageTraits = {...LIGHT_PATTERN, isLight: false};

describe('decideBackgroundImageTreatment', () => {
    test('"smart" keeps the original engine behavior in dark mode', () => {
        expect(decideBackgroundImageTreatment(LIGHT_LARGE_PHOTO, 'smart', 1)).toBe('hide');
        expect(decideBackgroundImageTreatment(DARK_ICON, 'smart', 1)).toBe('invert-dark');
        expect(decideBackgroundImageTreatment(LIGHT_SOLID, 'smart', 1)).toBe('solid-color');
        expect(decideBackgroundImageTreatment(LIGHT_PATTERN, 'smart', 1)).toBe('invert-light');
        expect(decideBackgroundImageTreatment(NEUTRAL_IMAGE, 'smart', 1)).toBe('keep');
    });

    test('"smart" dims light images in light mode, as before', () => {
        expect(decideBackgroundImageTreatment(LIGHT_PATTERN, 'smart', 0)).toBe('dim-light');
    });

    test('"preserve" never touches background images', () => {
        expect(decideBackgroundImageTreatment(LIGHT_LARGE_PHOTO, 'preserve', 1)).toBe('keep');
        expect(decideBackgroundImageTreatment(DARK_ICON, 'preserve', 1)).toBe('keep');
        expect(decideBackgroundImageTreatment(LIGHT_PATTERN, 'preserve', 0)).toBe('keep');
    });

    test('"dim" darkens light images instead of hiding or inverting them', () => {
        expect(decideBackgroundImageTreatment(LIGHT_LARGE_PHOTO, 'dim', 1)).toBe('dim-light');
        expect(decideBackgroundImageTreatment(LIGHT_PATTERN, 'dim', 1)).toBe('dim-light');
        expect(decideBackgroundImageTreatment(LIGHT_SOLID, 'dim', 1)).toBe('dim-light');
    });

    test('"dim" still inverts dark transparent icons, which would vanish on a dark page', () => {
        expect(decideBackgroundImageTreatment(DARK_ICON, 'dim', 1)).toBe('invert-dark');
    });
});
