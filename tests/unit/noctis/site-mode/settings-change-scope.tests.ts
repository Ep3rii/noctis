import {DEFAULT_SETTINGS, DEFAULT_THEME} from '../../../../src/defaults';
import {ThemeEngine} from '../../../../src/generators/theme-engines';
import {collectChangedSitePatterns} from '../../../../src/background/settings-change-scope';

describe('collectChangedSitePatterns', () => {
    test('a change to a site mode affects only that site', () => {
        const next = {siteModes: [{url: 'youtube.com', mode: 'off' as const}]};
        expect(collectChangedSitePatterns(DEFAULT_SETTINGS, next)).toEqual(['youtube.com']);
    });

    test('site themes and site engines report the sites that changed', () => {
        const prev = {...DEFAULT_SETTINGS, customThemes: [{url: ['a.com'], theme: {...DEFAULT_THEME}}]};
        const next = {
            customThemes: [{url: ['a.com'], theme: {...DEFAULT_THEME, brightness: 80}}, {url: ['b.com'], theme: {...DEFAULT_THEME}}],
            siteEngines: [{url: 'c.com', engine: ThemeEngine.cssFilter}],
        };
        expect(collectChangedSitePatterns(prev, next)?.sort()).toEqual(['a.com', 'b.com', 'c.com']);
    });

    test('a removed site entry also counts as changed', () => {
        const prev = {...DEFAULT_SETTINGS, siteModes: [{url: 'a.com', mode: 'off' as const}]};
        expect(collectChangedSitePatterns(prev, {siteModes: []})).toEqual(['a.com']);
    });

    test('any other setting affects every site (null)', () => {
        expect(collectChangedSitePatterns(DEFAULT_SETTINGS, {enabled: false})).toBeNull();
        expect(collectChangedSitePatterns(DEFAULT_SETTINGS, {siteModes: [], theme: DEFAULT_THEME})).toBeNull();
    });
});
