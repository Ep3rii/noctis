import {DEFAULT_THEME} from '../../../../src/defaults';
import type {CustomSiteConfig} from '../../../../src/definitions';
import {buildSiteOnlyThemeToggle, hasSiteOnlyTheme} from '../../../../src/ui/popup/noctis-panel/model/site-only-theme';

const TAB_URL = 'https://news.example.com/today';

describe('site-only theme', () => {
    test('is detected when a custom theme matches the tab', () => {
        const customThemes: CustomSiteConfig[] = [{url: ['news.example.com'], theme: {...DEFAULT_THEME}}];
        expect(hasSiteOnlyTheme(customThemes, TAB_URL)).toBe(true);
        expect(hasSiteOnlyTheme([], TAB_URL)).toBe(false);
    });

    test('turning it on copies the current global theme for this host', () => {
        const globalTheme = {...DEFAULT_THEME, brightness: 85};
        expect(buildSiteOnlyThemeToggle({customThemes: [], theme: globalTheme}, TAB_URL)).toEqual({
            customThemes: [{url: ['news.example.com'], theme: globalTheme}],
        });
    });

    test('turning it off removes only the themes that match the tab', () => {
        const otherSite: CustomSiteConfig = {url: ['other.example.org'], theme: {...DEFAULT_THEME}};
        const thisSite: CustomSiteConfig = {url: ['news.example.com'], theme: {...DEFAULT_THEME}};
        expect(buildSiteOnlyThemeToggle({customThemes: [otherSite, thisSite], theme: DEFAULT_THEME}, TAB_URL)).toEqual({
            customThemes: [otherSite],
        });
    });
});
