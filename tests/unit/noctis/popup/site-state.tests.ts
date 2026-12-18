import {DEFAULT_SETTINGS} from '../../../../src/defaults';
import type {TabInfo, UserSettings} from '../../../../src/definitions';
import {buildSiteState} from '../../../../src/ui/popup/noctis-panel/model/site-state';
import type {SiteStateInput} from '../../../../src/ui/popup/noctis-panel/model/site-state';

function buildTab(overrides: Partial<TabInfo>): TabInfo {
    return {
        url: 'https://www.example.com/page',
        id: 7,
        documentId: 'document-7',
        isProtected: false,
        isInjected: true,
        isInDarkList: false,
        isDarkThemeDetected: false,
        ...overrides,
    };
}

function buildInput(settingsOverrides: Partial<UserSettings> = {}, tabOverrides: Partial<TabInfo> = {}, otherOverrides: Partial<SiteStateInput> = {}): SiteStateInput {
    return {
        settings: {...structuredClone(DEFAULT_SETTINGS), ...settingsOverrides},
        activeTab: buildTab(tabOverrides),
        isAllowedFileSchemeAccess: true,
        siteAutoIsDark: false,
        ...otherOverrides,
    };
}

describe('buildSiteState', () => {
    test('a regular site following the default "on" is dark and shown without "www."', () => {
        expect(buildSiteState(buildInput())).toEqual({
            hostLabel: 'example.com',
            isPDF: false,
            isSiteDark: true,
            siteMode: {mode: 'on', isExplicit: false},
            status: 'dark',
        });
    });

    test('no modo Claro, o site tratado aparece como "light", mesmo se já for escuro', () => {
        expect(buildSiteState(buildInput(), 0)).toMatchObject({isSiteDark: true, status: 'light'});
        expect(buildSiteState(buildInput({}, {isInDarkList: true}), 0)).toMatchObject({isSiteDark: true, status: 'light'});
        expect(buildSiteState(buildInput({}, {isDarkThemeDetected: true}), 0)).toMatchObject({isSiteDark: true, status: 'light'});
    });

    test('a site turned off reports "site-off"', () => {
        const siteModes = [{url: 'www.example.com', mode: 'off' as const}];
        expect(buildSiteState(buildInput({siteModes}))).toMatchObject({isSiteDark: false, siteMode: {mode: 'off', isExplicit: true}, status: 'site-off'});
    });

    test('a site in "auto" follows the automation', () => {
        const siteModes = [{url: 'www.example.com', mode: 'auto' as const}];
        expect(buildSiteState(buildInput({siteModes}, {}, {siteAutoIsDark: false}))).toMatchObject({isSiteDark: false, status: 'auto-light'});
        expect(buildSiteState(buildInput({siteModes}, {}, {siteAutoIsDark: true}))).toMatchObject({isSiteDark: true, status: 'dark'});
    });

    test('a protected browser page cannot be darkened', () => {
        expect(buildSiteState(buildInput({}, {url: 'chrome://settings', isProtected: true, isInjected: false}))).toMatchObject({
            hostLabel: 'settings', isSiteDark: false, status: 'protected',
        });
    });

    test('a site with its own dark theme is respected while it follows the default', () => {
        expect(buildSiteState(buildInput({detectDarkTheme: true}, {isDarkThemeDetected: true}))).toMatchObject({isSiteDark: false, status: 'dark-theme-detected'});
    });

    test('a site from the built-in dark list is reported as already dark', () => {
        expect(buildSiteState(buildInput({}, {isInDarkList: true}))).toMatchObject({isSiteDark: false, status: 'in-dark-list'});
    });

    test('choosing "on" for a site that is already dark darkens it anyway', () => {
        const siteModes = [{url: 'www.example.com', mode: 'on' as const}];
        expect(buildSiteState(buildInput({siteModes, enabled: false}, {isInDarkList: true}))).toMatchObject({isSiteDark: true, status: 'dark'});
    });

    test('local files without file access permission report it', () => {
        expect(buildSiteState(buildInput({}, {url: 'file:///C:/notes.html'}, {isAllowedFileSchemeAccess: false}))).toMatchObject({status: 'local-files-forbidden'});
    });

    test('a page opened before Noctis was (re)loaded needs a reload', () => {
        expect(buildSiteState(buildInput({}, {isInjected: false}))).toMatchObject({isSiteDark: false, status: 'needs-reload'});
    });

    test('a PDF is labelled "PDF"', () => {
        expect(buildSiteState(buildInput({}, {url: 'https://example.com/report.pdf'}))).toMatchObject({hostLabel: 'PDF', isPDF: true});
    });
});
