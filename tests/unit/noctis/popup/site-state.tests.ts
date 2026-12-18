import {DEFAULT_SETTINGS} from '../../../../src/defaults';
import type {TabInfo} from '../../../../src/definitions';
import {buildSiteState, getSiteMoonAction} from '../../../../src/ui/popup/noctis-panel/model/site-state';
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

function buildInput(overrides: Partial<SiteStateInput> = {}, tabOverrides: Partial<TabInfo> = {}): SiteStateInput {
    return {
        isEnabled: true,
        settings: structuredClone(DEFAULT_SETTINGS),
        activeTab: buildTab(tabOverrides),
        isAllowedFileSchemeAccess: true,
        ...overrides,
    };
}

describe('buildSiteState', () => {
    test('a regular site is dark, toggleable and shown without "www."', () => {
        expect(buildSiteState(buildInput())).toEqual({hostLabel: 'example.com', isPDF: false, isSiteDark: true, canToggle: true, status: 'dark'});
    });

    test('a site excluded by the user is not dark but can be toggled back', () => {
        const settings = {...structuredClone(DEFAULT_SETTINGS), disabledFor: ['example.com']};
        const siteState = buildSiteState(buildInput({settings}));
        expect(siteState).toMatchObject({isSiteDark: false, canToggle: true, status: 'not-dark'});
    });

    test('when Noctis is off everywhere the site switch is disabled ("all-off")', () => {
        expect(buildSiteState(buildInput({isEnabled: false}))).toMatchObject({isSiteDark: false, canToggle: false, status: 'all-off'});
    });

    test('a protected browser page cannot be toggled', () => {
        const siteState = buildSiteState(buildInput({}, {url: 'chrome://settings', isProtected: true, isInjected: false}));
        expect(siteState).toMatchObject({hostLabel: 'settings', isSiteDark: false, canToggle: false, status: 'protected'});
    });

    test('a site with its own dark theme is reported as detected', () => {
        const settings = {...structuredClone(DEFAULT_SETTINGS), detectDarkTheme: true};
        const siteState = buildSiteState(buildInput({settings}, {isDarkThemeDetected: true}));
        expect(siteState).toMatchObject({isSiteDark: false, status: 'dark-theme-detected'});
    });

    test('a site from the built-in dark list is reported as already dark', () => {
        expect(buildSiteState(buildInput({}, {isInDarkList: true}))).toMatchObject({isSiteDark: false, status: 'in-dark-list'});
    });

    test('local files without file access permission cannot be toggled', () => {
        const siteState = buildSiteState(buildInput({isAllowedFileSchemeAccess: false}, {url: 'file:///C:/notes.html'}));
        expect(siteState).toMatchObject({canToggle: false, status: 'local-files-forbidden'});
    });

    test('a page opened before Noctis was (re)loaded needs a reload, and the switch reloads it', () => {
        const siteState = buildSiteState(buildInput({}, {isInjected: false}));
        expect(siteState).toMatchObject({isSiteDark: false, canToggle: true, status: 'needs-reload'});
        expect(getSiteMoonAction(siteState)).toBe('reload-tab');
    });

    test('the switch toggles the site list for regular pages and enableForPDF for PDFs', () => {
        expect(getSiteMoonAction(buildSiteState(buildInput()))).toBe('toggle-site');
        expect(getSiteMoonAction(buildSiteState(buildInput({}, {url: 'https://example.com/report.pdf'})))).toBe('toggle-pdf');
    });

    test('a PDF is labelled "PDF"', () => {
        expect(buildSiteState(buildInput({}, {url: 'https://example.com/report.pdf'}))).toMatchObject({hostLabel: 'PDF', isPDF: true});
    });
});
