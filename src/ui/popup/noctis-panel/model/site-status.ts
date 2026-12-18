import {ThemeEngine} from '../../../../generators/theme-engines';

import type {SiteState, SiteStatus} from './site-state';

const SITE_STATUS_MESSAGE_KEYS: Readonly<Record<SiteStatus, string>> = {
    'dark': 'site_status_dark',
    'light': 'site_status_light',
    'not-dark': 'site_status_not_dark',
    'site-off': 'site_status_site_off',
    'auto-light': 'site_status_auto_light',
    'dark-theme-detected': 'dark_theme_detected',
    'protected': 'page_protected',
    'in-dark-list': 'page_in_dark_list',
    'local-files-forbidden': 'local_files_forbidden',
    'needs-reload': 'site_status_needs_reload',
};

// Estados que a lua não resolve: o usuário precisa agir fora do painel.
const WARNING_SITE_STATUSES: ReadonlySet<SiteStatus> = new Set<SiteStatus>(['protected', 'local-files-forbidden', 'needs-reload']);

export function getSiteStatusMessageKey(status: SiteStatus): string {
    return SITE_STATUS_MESSAGE_KEYS[status];
}

export function isWarningSiteStatus(status: SiteStatus): boolean {
    return WARNING_SITE_STATUSES.has(status);
}

// Brilho, contraste e os demais ajustes só aparecem numa página escurecida.
export function areAdjustmentsActiveOnPage(siteState: SiteState): boolean {
    return siteState.isSiteDark;
}

// Nos demais estados o texto sob a lua já explica; aqui o usuário desligou o
// site e os controles parecem não responder.
export function shouldExplainInactiveAdjustments(siteState: SiteState): boolean {
    return siteState.status === 'not-dark';
}

// O CSS só pode ser exportado quando o motor dinâmico está gerando o tema da página.
export function canExportSiteCSS(siteState: SiteState, themeEngine: string): boolean {
    return siteState.isSiteDark && themeEngine === ThemeEngine.dynamicTheme;
}
