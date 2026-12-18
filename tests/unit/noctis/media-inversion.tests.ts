import {isLegibilityInversion} from '../../../src/inject/dynamic-theme/media-inversion';

// Seletores reais das correções embutidas (src/config/dynamic-theme-fixes.config).
describe('isLegibilityInversion', () => {
    test('logos, ícones e fórmulas continuam sendo invertidos', () => {
        [
            '.mw-logo-wordmark',
            'img[src*="Wiktionary-logo"]',
            '.mwe-math-fallback-image-inline',
            '.toc-title-icon',
            '.mapboxgl-ctrl-logo',
            '.icon-thumbs-up',
            'img.logo_img',
            '.bookend',
        ].forEach((selector) => expect(isLegibilityInversion(selector)).toBe(true));
    });

    test('mapas, canvas, vídeos e fotos não são invertidos', () => {
        [
            '.mw-kartographer-map',
            '#map',
            '.mapboxgl-canvas',
            'div.HotelStaticMap-agodaExperience',
            '.leaflet-tile-pane',
            'canvas',
            'video',
            '.video-player',
            'iframe[src*="maps"]',
            '.tie-appear.post-thumbnail',
            'img.hero-image',
            '#banner-image',
            'picture.txt-preview',
            '.avatar',
            '.gallery img',
        ].forEach((selector) => expect(isLegibilityInversion(selector)).toBe(false));
    });

    test('palavras que só contêm o termo no meio não contam (sitemap, discover)', () => {
        expect(isLegibilityInversion('.sitemap-link')).toBe(true);
        expect(isLegibilityInversion('.discover-arrow')).toBe(true);
    });
});
