import {ThemeEngine} from '../../../src/generators/theme-engines';
import {buildSiteEngineChange, findSiteEngineOverride, resolveSiteThemeEngine} from '../../../src/utils/site-theme-engine';
import type {SiteEngineOverride} from '../../../src/utils/site-theme-engine';

const TAB_URL = 'https://www.youtube.com/watch?v=1';
const YOUTUBE_FILTER: SiteEngineOverride = {url: 'www.youtube.com', engine: ThemeEngine.cssFilter};
const OTHER_STATIC: SiteEngineOverride = {url: 'example.org', engine: ThemeEngine.staticTheme};

describe('site theme engine', () => {
    test('without an override the site uses the global engine ("Automático")', () => {
        expect(resolveSiteThemeEngine([OTHER_STATIC], TAB_URL, ThemeEngine.dynamicTheme)).toBe(ThemeEngine.dynamicTheme);
        expect(findSiteEngineOverride([OTHER_STATIC], TAB_URL)).toBeNull();
    });

    test('an override for the site wins over the global engine', () => {
        expect(resolveSiteThemeEngine([OTHER_STATIC, YOUTUBE_FILTER], TAB_URL, ThemeEngine.dynamicTheme)).toBe(ThemeEngine.cssFilter);
    });

    test('choosing an engine for a site replaces its previous override', () => {
        expect(buildSiteEngineChange([OTHER_STATIC, YOUTUBE_FILTER], TAB_URL, ThemeEngine.svgFilter)).toEqual([
            OTHER_STATIC,
            {url: 'www.youtube.com', engine: ThemeEngine.svgFilter},
        ]);
    });

    test('choosing "auto" removes the override of the site only', () => {
        expect(buildSiteEngineChange([OTHER_STATIC, YOUTUBE_FILTER], TAB_URL, 'auto')).toEqual([OTHER_STATIC]);
    });
});
