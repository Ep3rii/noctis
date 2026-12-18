import type {Automation, UserSettings} from '../definitions';

import {AutomationMode} from './automation';

import {getURLHostOrProtocol, isURLInList} from './url';

// Modo do Noctis para um site: Ligado, Automático (segue a automação: sistema,
// horário ou localização) ou Desligado. Sem escolha própria, o site usa o
// modo padrão das Configurações.
export type SiteMode = 'on' | 'auto' | 'off';

export interface SiteModeOverride {
    url: string;
    mode: SiteMode;
}

export interface ResolvedSiteMode {
    mode: SiteMode;
    // true quando o usuário escolheu o modo para este site (não é o padrão).
    isExplicit: boolean;
}

export function getDefaultSiteMode(settings: {enabled: boolean; automation: Automation}): SiteMode {
    if (settings.automation.enabled) {
        return 'auto';
    }
    return settings.enabled ? 'on' : 'off';
}

export function resolveSiteMode(siteModes: readonly SiteModeOverride[], tabURL: string, defaultMode: SiteMode): ResolvedSiteMode {
    const override = siteModes.find(({url}) => isURLInList(tabURL, [url]));
    return override ? {mode: override.mode, isExplicit: true} : {mode: defaultMode, isExplicit: false};
}

// Escolher o próprio padrão remove a escolha do site, que passa a seguir
// mudanças futuras do padrão.
export function buildSiteModeChange(siteModes: readonly SiteModeOverride[], tabURL: string, mode: SiteMode, defaultMode: SiteMode): SiteModeOverride[] {
    const otherSites = siteModes.filter(({url}) => !isURLInList(tabURL, [url]));
    if (mode === defaultMode) {
        return otherSites;
    }
    return [...otherSites, {url: getURLHostOrProtocol(tabURL), mode}];
}

// Modo padrão (Configurações → Geral): "Automático" sem agenda configurada
// segue o modo escuro do sistema, que não pede horário nem localização.
export function buildDefaultSiteModeChange(mode: SiteMode, automation: Automation): Partial<UserSettings> {
    if (mode === 'auto') {
        const automationMode = automation.mode === AutomationMode.NONE ? AutomationMode.SYSTEM : automation.mode;
        return {automation: {...automation, enabled: true, mode: automationMode}};
    }
    return {enabled: mode === 'on', automation: {...automation, enabled: false}};
}

// Lista de sites das Configurações: adiciona o site ou troca o modo dele,
// mantendo a posição de quem já estava na lista.
export function upsertSiteModeEntry(siteModes: readonly SiteModeOverride[], siteText: string, mode: SiteMode): SiteModeOverride[] {
    const url = siteText.trim();
    if (!url) {
        throw new Error(`Não é possível adicionar um site vazio; recebido ${JSON.stringify(siteText)}, esperado um domínio como "exemplo.com".`);
    }
    if (siteModes.some((entry) => entry.url === url)) {
        return siteModes.map((entry) => (entry.url === url ? {url, mode} : entry));
    }
    return [...siteModes, {url, mode}];
}
