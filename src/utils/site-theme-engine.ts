import type {ThemeEngine} from '../generators/theme-engines';

import {getURLHostOrProtocol, isURLInList} from './url';

// Exceção de modo de geração para um site. Sem exceção, o site usa o modo
// global ("Automático" no painel).
export interface SiteEngineOverride {
    url: string;
    engine: ThemeEngine;
}

export type SiteEngineChoice = ThemeEngine | 'auto';

export function findSiteEngineOverride(siteEngines: readonly SiteEngineOverride[], tabURL: string): SiteEngineOverride | null {
    return siteEngines.find(({url}) => isURLInList(tabURL, [url])) ?? null;
}

export function resolveSiteThemeEngine(siteEngines: readonly SiteEngineOverride[], tabURL: string, globalEngine: ThemeEngine): ThemeEngine {
    return findSiteEngineOverride(siteEngines, tabURL)?.engine ?? globalEngine;
}

export function buildSiteEngineChange(siteEngines: readonly SiteEngineOverride[], tabURL: string, choice: SiteEngineChoice): SiteEngineOverride[] {
    const otherSites = siteEngines.filter(({url}) => !isURLInList(tabURL, [url]));
    if (choice === 'auto') {
        return otherSites;
    }
    return [...otherSites, {url: getURLHostOrProtocol(tabURL), engine: choice}];
}
