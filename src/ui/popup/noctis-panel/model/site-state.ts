import type {ExtensionData} from '../../../../definitions';
import {getURLHostOrProtocol, isLocalFile, isPDF, isURLEnabled} from '../../../../utils/url';

export type SiteStatus =
    | 'dark'
    | 'not-dark'
    | 'all-off'
    | 'dark-theme-detected'
    | 'protected'
    | 'in-dark-list'
    | 'local-files-forbidden';

export interface SiteState {
    hostLabel: string;
    isPDF: boolean;
    isSiteDark: boolean;
    canToggle: boolean;
    status: SiteStatus;
}

export type SiteStateInput = Pick<ExtensionData, 'isEnabled' | 'settings' | 'activeTab' | 'isAllowedFileSchemeAccess'>;

function buildHostLabel(tabUrl: string, isTabPDF: boolean): string {
    if (isTabPDF) {
        return 'PDF';
    }
    const host = getURLHostOrProtocol(tabUrl);
    return host.startsWith('www.') ? host.substring(4) : host;
}

function findSiteStatus(input: SiteStateInput, isSiteDark: boolean, isFileForbidden: boolean): SiteStatus {
    const {activeTab, isEnabled} = input;
    if (isFileForbidden) {
        return 'local-files-forbidden';
    }
    if (!isEnabled) {
        return 'all-off';
    }
    if (isSiteDark) {
        return 'dark';
    }
    if (activeTab.isProtected) {
        return 'protected';
    }
    if (activeTab.isInDarkList) {
        return 'in-dark-list';
    }
    if (activeTab.isDarkThemeDetected) {
        return 'dark-theme-detected';
    }
    return 'not-dark';
}

// Mesmas regras do popup herdado: a página só conta como escura se o script
// já foi injetado nela, e PDFs são ligados pela opção enableForPDF.
export function buildSiteState(input: SiteStateInput): SiteState {
    const {activeTab, settings, isAllowedFileSchemeAccess} = input;
    const isTabPDF = isPDF(activeTab.url);
    // Noctis roda só no Chrome, onde arquivos locais exigem permissão explícita.
    const isFileForbidden = isLocalFile(activeTab.url) && !isAllowedFileSchemeAccess;
    const isSiteDark = input.isEnabled &&
        isURLEnabled(activeTab.url, settings, activeTab, isAllowedFileSchemeAccess) &&
        Boolean(activeTab.isInjected);
    const canToggle = !isFileForbidden && (
        settings.enableForProtectedPages ||
        (!activeTab.isProtected && !isTabPDF) ||
        Boolean(activeTab.isInjected)
    );
    return {
        hostLabel: buildHostLabel(activeTab.url, isTabPDF),
        isPDF: isTabPDF,
        isSiteDark,
        canToggle,
        status: findSiteStatus(input, isSiteDark, isFileForbidden),
    };
}
