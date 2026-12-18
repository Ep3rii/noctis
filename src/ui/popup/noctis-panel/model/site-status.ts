import {ThemeEngine} from '../../../../generators/theme-engines';

import type {SiteState, SiteStatus} from './site-state';

const SITE_STATUS_MESSAGE_KEYS: Readonly<Record<SiteStatus, string>> = {
    'dark': 'site_status_dark',
    'not-dark': 'site_status_not_dark',
    'all-off': 'site_status_all_off',
    'dark-theme-detected': 'dark_theme_detected',
    'protected': 'page_protected',
    'in-dark-list': 'page_in_dark_list',
    'local-files-forbidden': 'local_files_forbidden',
};

// Estados que a lua não resolve: o usuário precisa agir fora do painel.
const WARNING_SITE_STATUSES: ReadonlySet<SiteStatus> = new Set<SiteStatus>(['protected', 'local-files-forbidden']);

export function getSiteStatusMessageKey(status: SiteStatus): string {
    return SITE_STATUS_MESSAGE_KEYS[status];
}

export function isWarningSiteStatus(status: SiteStatus): boolean {
    return WARNING_SITE_STATUSES.has(status);
}

// O CSS só pode ser exportado quando o motor dinâmico está gerando o tema da página.
export function canExportSiteCSS(siteState: SiteState, themeEngine: string): boolean {
    return siteState.isSiteDark && themeEngine === ThemeEngine.dynamicTheme;
}
