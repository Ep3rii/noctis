import '../support/polyfills';
import {DEFAULT_THEME} from '../../../src/defaults';
import type {DynamicThemeFix} from '../../../src/definitions';
import {createOrUpdateDynamicTheme, removeDynamicTheme} from '../../../src/inject/dynamic-theme';
import {multiline} from '../support/test-utils';

function buildFixes(invert: string[]): DynamicThemeFix[] {
    return [{
        url: ['*'],
        invert,
        css: '',
        ignoreInlineStyle: [],
        ignoreImageAnalysis: [],
        ignoreCSSUrl: [],
        disableStyleSheetsProxy: false,
        disableCustomElementRegistryProxy: false,
    }];
}

describe('NOCTIS: imagens preservadas nas correções embutidas', () => {
    afterEach(() => {
        removeDynamicTheme();
        document.body.innerHTML = '';
    });

    it('inverte o logo, mas não o mapa nem a foto', () => {
        document.body.innerHTML = multiline(
            '<div class="site-logo">Logo</div>',
            '<div class="map-container">Mapa</div>',
            '<img class="hero-image" alt="">',
        );
        createOrUpdateDynamicTheme(DEFAULT_THEME, buildFixes(['.site-logo', '.map-container', '.hero-image']), false);
        expect(getComputedStyle(document.querySelector('.site-logo')!).filter).toContain('invert(1)');
        expect(getComputedStyle(document.querySelector('.map-container')!).filter).toBe('none');
        expect(getComputedStyle(document.querySelector('.hero-image')!).filter).toBe('none');
    });
});
