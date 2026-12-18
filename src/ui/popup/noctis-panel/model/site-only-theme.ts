import type {CustomSiteConfig, UserSettings} from '../../../../definitions';
import {getURLHostOrProtocol, isURLInList} from '../../../../utils/url';

export function hasSiteOnlyTheme(customThemes: readonly CustomSiteConfig[], tabUrl: string): boolean {
    return customThemes.some(({url}) => isURLInList(tabUrl, url));
}

// Ligar copia o tema global atual como ponto de partida do tema do site;
// desligar remove todos os temas que casam com a aba.
export function buildSiteOnlyThemeToggle(settings: Pick<UserSettings, 'customThemes' | 'theme'>, tabUrl: string): Partial<UserSettings> {
    if (hasSiteOnlyTheme(settings.customThemes, tabUrl)) {
        return {customThemes: settings.customThemes.filter(({url}) => !isURLInList(tabUrl, url))};
    }
    const siteTheme: CustomSiteConfig = {url: [getURLHostOrProtocol(tabUrl)], theme: {...settings.theme}};
    return {customThemes: [...settings.customThemes, siteTheme]};
}
