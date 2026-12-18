import '../support/polyfills';
import {DEFAULT_THEME} from '../../../src/defaults';
import {createOrUpdateDynamicTheme, removeDynamicTheme} from '../../../src/inject/dynamic-theme';

// 1x1 PNG branco: suficiente para o <img> existir na página.
const WHITE_PIXEL_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=';

describe('NOCTIS PHOTO DIMMING', () => {
    // Dentro do describe: beforeEach de nível superior valeria para todas as suítes.
    beforeEach(() => {
        document.body.innerHTML = `<img class="photo" src="${WHITE_PIXEL_PNG}"><img class="icon" src="icon.svg">`;
    });

    afterEach(() => {
        removeDynamicTheme();
        document.body.innerHTML = '';
    });

    it('should leave photos untouched by default', () => {
        createOrUpdateDynamicTheme(DEFAULT_THEME, null, false);
        expect(getComputedStyle(document.querySelector('.photo')!).filter).toBe('none');
    });

    it('should dim photos by the chosen amount in dark mode', () => {
        createOrUpdateDynamicTheme({...DEFAULT_THEME, photoDimming: 20}, null, false);
        expect(getComputedStyle(document.querySelector('.photo')!).filter).toBe('brightness(0.8)');
    });

    it('should not dim SVG images, which are usually icons', () => {
        createOrUpdateDynamicTheme({...DEFAULT_THEME, photoDimming: 20}, null, false);
        expect(getComputedStyle(document.querySelector('.icon')!).filter).toBe('none');
    });

    it('should not dim photos in light mode', () => {
        createOrUpdateDynamicTheme({...DEFAULT_THEME, mode: 0, photoDimming: 20}, null, false);
        expect(getComputedStyle(document.querySelector('.photo')!).filter).toBe('none');
    });
});
