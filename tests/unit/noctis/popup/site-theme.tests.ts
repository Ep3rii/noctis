import {DEFAULT_THEME} from '../../../../src/defaults';
import type {CustomSiteConfig} from '../../../../src/definitions';
import {buildSiteThemeChange, buildSiteThemeReset, hasSiteTheme} from '../../../../src/ui/popup/noctis-panel/model/site-theme';

const TAB_URL = 'https://news.example.com/today';

describe('site theme', () => {
    test('is detected when a custom theme matches the tab', () => {
        const customThemes: CustomSiteConfig[] = [{url: ['news.example.com'], theme: {...DEFAULT_THEME}}];
        expect(hasSiteTheme(customThemes, TAB_URL)).toBe(true);
        expect(hasSiteTheme([], TAB_URL)).toBe(false);
    });

    test('the first adjustment creates the site theme from the default theme', () => {
        const globalTheme = {...DEFAULT_THEME, contrast: 110};
        expect(buildSiteThemeChange({customThemes: [], theme: globalTheme}, TAB_URL, {brightness: 85})).toEqual({
            customThemes: [{url: ['news.example.com'], theme: {...globalTheme, brightness: 85}}],
        });
    });

    test('later adjustments change only that site theme', () => {
        const otherSite: CustomSiteConfig = {url: ['other.example.org'], theme: {...DEFAULT_THEME}};
        const thisSite: CustomSiteConfig = {url: ['news.example.com'], theme: {...DEFAULT_THEME, brightness: 85}};
        expect(buildSiteThemeChange({customThemes: [otherSite, thisSite], theme: DEFAULT_THEME}, TAB_URL, {sepia: 10})).toEqual({
            customThemes: [otherSite, {url: ['news.example.com'], theme: {...DEFAULT_THEME, brightness: 85, sepia: 10}}],
        });
    });

    test('"use default adjustments" removes only this site theme', () => {
        const otherSite: CustomSiteConfig = {url: ['other.example.org'], theme: {...DEFAULT_THEME}};
        const thisSite: CustomSiteConfig = {url: ['news.example.com'], theme: {...DEFAULT_THEME}};
        expect(buildSiteThemeReset([otherSite, thisSite], TAB_URL)).toEqual({customThemes: [otherSite]});
    });
});
