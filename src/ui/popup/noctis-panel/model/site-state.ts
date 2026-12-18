import type {ExtensionData} from '../../../../definitions';
import {isSiteDarkNow} from '../../../../utils/site-darkness';
import type {ResolvedSiteMode} from '../../../../utils/site-mode';
import {getDefaultSiteMode, resolveSiteMode} from '../../../../utils/site-mode';
import {getURLHostOrProtocol, isLocalFile, isPDF} from '../../../../utils/url';

export type SiteStatus =
    | 'dark'
    | 'not-dark'
    | 'site-off'
    | 'auto-light'
    | 'dark-theme-detected'
    | 'protected'
    | 'in-dark-list'
    | 'local-files-forbidden'
    | 'needs-reload';

export interface SiteState {
    hostLabel: string;
    isPDF: boolean;
    isSiteDark: boolean;
    siteMode: ResolvedSiteMode;
    status: SiteStatus;
}

export type SiteStateInput = Pick<ExtensionData, 'settings' | 'activeTab' | 'isAllowedFileSchemeAccess' | 'siteAutoIsDark'>;

function buildHostLabel(tabUrl: string, isTabPDF: boolean): string {
    if (isTabPDF) {
        return 'PDF';
    }
    const host = getURLHostOrProtocol(tabUrl);
    return host.startsWith('www.') ? host.substring(4) : host;
}

function findSiteStatus(input: SiteStateInput, siteMode: ResolvedSiteMode, isSiteDark: boolean): SiteStatus {
    const {activeTab, isAllowedFileSchemeAccess, siteAutoIsDark} = input;
    if (isLocalFile(activeTab.url) && !isAllowedFileSchemeAccess) {
        return 'local-files-forbidden';
    }
    if (siteMode.mode === 'off') {
        return 'site-off';
    }
    if (siteMode.mode === 'auto' && !siteAutoIsDark) {
        return 'auto-light';
    }
    if (isSiteDark) {
        return 'dark';
    }
    if (activeTab.isProtected) {
        return 'protected';
    }
    // isInjected === false: a aba foi aberta antes de o Noctis ser (re)carregado
    // e não tem o script; nada muda na página até ela ser recarregada.
    if (activeTab.isInjected === false && !isPDF(activeTab.url)) {
        return 'needs-reload';
    }
    if (activeTab.isInDarkList) {
        return 'in-dark-list';
    }
    if (activeTab.isDarkThemeDetected) {
        return 'dark-theme-detected';
    }
    return 'not-dark';
}

// Mesma decisão do background (isSiteDarkNow), para o painel mostrar o que a
// página recebe. Uma página só conta como escura se o script já está nela.
export function buildSiteState(input: SiteStateInput): SiteState {
    const {activeTab, settings, isAllowedFileSchemeAccess, siteAutoIsDark} = input;
    const isTabPDF = isPDF(activeTab.url);
    const siteMode = resolveSiteMode(settings.siteModes, activeTab.url, getDefaultSiteMode(settings));
    const isSiteDark = Boolean(activeTab.isInjected) && isSiteDarkNow({
        url: activeTab.url,
        siteMode,
        isAutoDark: siteAutoIsDark,
        isProtected: activeTab.isProtected,
        isInDarkList: activeTab.isInDarkList,
        isDarkThemeDetected: activeTab.isDarkThemeDetected,
        detectDarkTheme: settings.detectDarkTheme,
        enableForPDF: settings.enableForPDF,
        enableForProtectedPages: settings.enableForProtectedPages,
        isAllowedFileSchemeAccess,
    });
    return {
        hostLabel: buildHostLabel(activeTab.url, isTabPDF),
        isPDF: isTabPDF,
        isSiteDark,
        siteMode,
        status: findSiteStatus(input, siteMode, isSiteDark),
    };
}
