import {isSiteDarkNow} from '../../../../src/utils/site-darkness';
import type {SiteDarknessInput} from '../../../../src/utils/site-darkness';

function buildInput(overrides: Partial<SiteDarknessInput> = {}): SiteDarknessInput {
    return {
        url: 'https://example.com/',
        siteMode: {mode: 'on', isExplicit: false},
        isAutoDark: false,
        isProtected: false,
        isInDarkList: false,
        isDarkThemeDetected: false,
        detectDarkTheme: true,
        enableForPDF: true,
        enableForProtectedPages: false,
        isAllowedFileSchemeAccess: true,
        isLightTheme: false,
        ...overrides,
    };
}

describe('isSiteDarkNow', () => {
    test('"on" darkens, "off" does not', () => {
        expect(isSiteDarkNow(buildInput())).toBe(true);
        expect(isSiteDarkNow(buildInput({siteMode: {mode: 'off', isExplicit: true}}))).toBe(false);
    });

    test('"auto" follows the automation (system, time or location)', () => {
        expect(isSiteDarkNow(buildInput({siteMode: {mode: 'auto', isExplicit: true}, isAutoDark: true}))).toBe(true);
        expect(isSiteDarkNow(buildInput({siteMode: {mode: 'auto', isExplicit: true}, isAutoDark: false}))).toBe(false);
    });

    test('a site that is already dark is respected when it only follows the default', () => {
        expect(isSiteDarkNow(buildInput({isDarkThemeDetected: true}))).toBe(false);
        expect(isSiteDarkNow(buildInput({isInDarkList: true}))).toBe(false);
    });

    test('no modo Claro, um site que já é escuro também é tratado, para ficar claro', () => {
        expect(isSiteDarkNow(buildInput({isLightTheme: true, isDarkThemeDetected: true}))).toBe(true);
        expect(isSiteDarkNow(buildInput({isLightTheme: true, isInDarkList: true}))).toBe(true);
    });

    test('choosing "on" for the site darkens it anyway', () => {
        expect(isSiteDarkNow(buildInput({siteMode: {mode: 'on', isExplicit: true}, isDarkThemeDetected: true}))).toBe(true);
        expect(isSiteDarkNow(buildInput({siteMode: {mode: 'on', isExplicit: true}, isInDarkList: true}))).toBe(true);
    });

    test('browser restrictions still apply', () => {
        expect(isSiteDarkNow(buildInput({siteMode: {mode: 'on', isExplicit: true}, isProtected: true}))).toBe(false);
        expect(isSiteDarkNow(buildInput({url: 'file:///C:/a.html', isAllowedFileSchemeAccess: false}))).toBe(false);
        expect(isSiteDarkNow(buildInput({url: 'https://example.com/a.pdf', enableForPDF: false}))).toBe(false);
    });
});
